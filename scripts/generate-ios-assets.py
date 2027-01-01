#!/usr/bin/env python3
"""Build iOS app icon, splash, and launch logo from the existing game mark."""
from __future__ import annotations

import struct
import zlib
from pathlib import Path

ROOT = Path(__file__).resolve().parents[1]
GREEN = (20, 70, 45)
GOLD = (212, 175, 55)
WHITE = (255, 255, 255)


def read_png(path: Path):
    data = path.read_bytes()
    if data[:8] != b"\x89PNG\r\n\x1a\n":
        raise SystemExit(f"Not a PNG: {path}")
    i = 8
    width = height = color = None
    idat = b""
    while i < len(data):
        n = int.from_bytes(data[i : i + 4], "big")
        i += 4
        typ = data[i : i + 4]
        i += 4
        chunk = data[i : i + n]
        i += n + 4
        if typ == b"IHDR":
            width, height = struct.unpack(">II", chunk[:8])
            color = chunk[9]
        elif typ == b"IDAT":
            idat += chunk
        elif typ == b"IEND":
            break
    raw = zlib.decompress(idat)
    bpp = {2: 3, 6: 4}[color]
    stride = width * bpp
    rows = []
    offset = 0
    prev = bytearray(stride)

    def paeth(a, b, c):
        p = a + b - c
        pa, pb, pc = abs(p - a), abs(p - b), abs(p - c)
        return a if pa <= pb and pa <= pc else (b if pb <= pc else c)

    for _ in range(height):
        filt = raw[offset]
        offset += 1
        row = bytearray(raw[offset : offset + stride])
        offset += stride
        if filt == 1:
            for x in range(stride):
                left = row[x - bpp] if x >= bpp else 0
                row[x] = (row[x] + left) & 255
        elif filt == 2:
            for x in range(stride):
                row[x] = (row[x] + prev[x]) & 255
        elif filt == 3:
            for x in range(stride):
                left = row[x - bpp] if x >= bpp else 0
                row[x] = (row[x] + ((left + prev[x]) // 2)) & 255
        elif filt == 4:
            for x in range(stride):
                a = row[x - bpp] if x >= bpp else 0
                b = prev[x]
                c = prev[x - bpp] if x >= bpp else 0
                row[x] = (row[x] + paeth(a, b, c)) & 255
        elif filt != 0:
            raise SystemExit(f"Unsupported PNG filter {filt} in {path}")
        rows.append(row)
        prev = row
    return width, height, bpp, rows


def write_png(path: Path, width: int, height: int, rgba_rows: list[bytearray], alpha: bool):
    bpp = 4 if alpha else 3
    raw = bytearray()
    for row in rgba_rows:
        raw.append(0)
        if alpha:
            raw.extend(row)
        else:
            for x in range(width):
                raw.extend(row[x * 4 : x * 4 + 3])
    ihdr = struct.pack(">IIBBBBB", width, height, 8, 6 if alpha else 2, 0, 0, 0)
    def chunk(tag: bytes, payload: bytes) -> bytes:
        return struct.pack(">I", len(payload)) + tag + payload + struct.pack(">I", zlib.crc32(tag + payload) & 0xFFFFFFFF)

    path.parent.mkdir(parents=True, exist_ok=True)
    path.write_bytes(
        b"\x89PNG\r\n\x1a\n"
        + chunk(b"IHDR", ihdr)
        + chunk(b"IDAT", zlib.compress(bytes(raw), 9))
        + chunk(b"IEND", b"")
    )


def sample_logo(src_w, src_h, bpp, rows, x, y, size):
    sx = min(src_w - 1, x * src_w // size)
    sy = min(src_h - 1, y * src_h // size)
    px = rows[sy][sx * bpp : sx * bpp + 3]
    brightness = (px[0] + px[1] + px[2]) / 3
    return brightness <= 210


def raster_mark(src, size, fill, alpha=True):
    src_w, src_h, bpp, rows = src
    out = []
    for y in range(size):
        row = bytearray(size * 4)
        for x in range(size):
            i = x * 4
            if sample_logo(src_w, src_h, bpp, rows, x, y, size):
                row[i : i + 3] = bytes(fill)
                row[i + 3] = 255
            else:
                row[i + 3] = 0 if alpha else 255
        out.append(row)
    return out


def compose(size, background, mark_rows, mark_scale):
    mark_size = int(round(size * mark_scale))
    origin = (size - mark_size) // 2
    src_size = len(mark_rows)
    out = []
    for y in range(size):
        row = bytearray(size * 4)
        for x in range(size):
            i = x * 4
            row[i : i + 3] = bytes(background)
            row[i + 3] = 255
            mx = x - origin
            my = y - origin
            if 0 <= mx < mark_size and 0 <= my < mark_size:
                sx = min(src_size - 1, mx * src_size // mark_size)
                sy = min(src_size - 1, my * src_size // mark_size)
                mp = mark_rows[sy][sx * 4 : sx * 4 + 4]
                if mp[3] > 40:
                    row[i : i + 3] = mp[:3]
        out.append(row)
    return out


def copy_if_dir(src: Path, dest: Path):
    if dest.parent.exists():
        dest.parent.mkdir(parents=True, exist_ok=True)
        dest.write_bytes(src.read_bytes())


def main():
    src = read_png(ROOT / "icon-512.png")
    generated = ROOT / "native" / "generated"
    white_mark = raster_mark(src, 1024, WHITE)
    gold_mark = raster_mark(src, 1024, GOLD)
    icon = compose(1024, GREEN, white_mark, 0.62)
    splash = compose(2732, GREEN, gold_mark, 0.28)
    launch = raster_mark(src, 512, GOLD)

    icon_path = generated / "AppIcon-1024.png"
    splash_path = generated / "Splash-2732.png"
    launch_path = generated / "LaunchLogo-512.png"
    write_png(icon_path, 1024, 1024, icon, alpha=False)
    write_png(splash_path, 2732, 2732, splash, alpha=False)
    write_png(launch_path, 512, 512, launch, alpha=True)

    copy_if_dir(icon_path, ROOT / "ios/App/App/Assets.xcassets/AppIcon.appiconset/AppIcon-1024.png")
    splash_set = ROOT / "ios/App/App/Assets.xcassets/Splash.imageset"
    if splash_set.exists():
        for name in ("splash-2732x2732.png", "splash-2732x2732-1.png", "splash-2732x2732-2.png"):
            (splash_set / name).write_bytes(splash_path.read_bytes())
    copy_if_dir(launch_path, ROOT / "ios/App/App/Assets.xcassets/LaunchLogo.imageset/LaunchLogo-512.png")
    print("Wrote app icon, splash, and launch logo assets")


if __name__ == "__main__":
    main()
