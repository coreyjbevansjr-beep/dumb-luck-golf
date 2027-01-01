#!/usr/bin/env swift
import AppKit
import CoreGraphics
import Foundation
import ImageIO
import UniformTypeIdentifiers

let root = URL(fileURLWithPath: FileManager.default.currentDirectoryPath)
let sourceIcon = root.appendingPathComponent("icon-512.png")
let iconSet = root.appendingPathComponent("ios/App/App/Assets.xcassets/AppIcon.appiconset")
let splashSet = root.appendingPathComponent("ios/App/App/Assets.xcassets/Splash.imageset")
let logoSet = root.appendingPathComponent("ios/App/App/Assets.xcassets/SplashLogo.imageset")

let green = (r: CGFloat(20) / 255, g: CGFloat(70) / 255, b: CGFloat(45) / 255)
let gold = (r: CGFloat(212) / 255, g: CGFloat(175) / 255, b: CGFloat(55) / 255)

guard let source = CGImageSourceCreateWithURL(sourceIcon as CFURL, nil),
      let logo = CGImageSourceCreateImageAtIndex(source, 0, nil) else {
    fputs("Missing icon-512.png\n", stderr)
    exit(1)
}

func makeContext(width: Int, height: Int) -> CGContext {
    let colorSpace = CGColorSpaceCreateDeviceRGB()
    guard let ctx = CGContext(
        data: nil,
        width: width,
        height: height,
        bitsPerComponent: 8,
        bytesPerRow: width * 4,
        space: colorSpace,
        bitmapInfo: CGImageAlphaInfo.noneSkipLast.rawValue
    ) else {
        fputs("Could not create bitmap context\n", stderr)
        exit(1)
    }
    ctx.interpolationQuality = .high
    return ctx
}

func writePNG(_ image: CGImage, to url: URL) {
    try! FileManager.default.createDirectory(at: url.deletingLastPathComponent(), withIntermediateDirectories: true)
    guard let dest = CGImageDestinationCreateWithURL(url as CFURL, UTType.png.identifier as CFString, 1, nil) else {
        fputs("Could not write \(url.path)\n", stderr)
        exit(1)
    }
    CGImageDestinationAddImage(dest, image, nil)
    CGImageDestinationFinalize(dest)
}

func recolorLogo(size: Int) -> CGImage {
    let ctx = makeContext(width: size, height: size)
    ctx.setFillColor(red: green.r, green: green.g, blue: green.b, alpha: 1)
    ctx.fill(CGRect(x: 0, y: 0, width: size, height: size))
    ctx.draw(logo, in: CGRect(x: 0, y: 0, width: size, height: size))
    guard let data = ctx.data else { return ctx.makeImage()! }
    let pixels = data.bindMemory(to: UInt8.self, capacity: size * size * 4)
    for i in 0..<(size * size) {
        let o = i * 4
        let r = CGFloat(pixels[o]) / 255
        let g = CGFloat(pixels[o + 1]) / 255
        let b = CGFloat(pixels[o + 2]) / 255
        let luminance = (r + g + b) / 3
        if luminance > 0.82 {
            pixels[o] = UInt8(green.r * 255)
            pixels[o + 1] = UInt8(green.g * 255)
            pixels[o + 2] = UInt8(green.b * 255)
        } else {
            let t = max(0, min(1, (0.82 - luminance) / 0.82))
            pixels[o] = UInt8((gold.r * t + green.r * (1 - t)) * 255)
            pixels[o + 1] = UInt8((gold.g * t + green.g * (1 - t)) * 255)
            pixels[o + 2] = UInt8((gold.b * t + green.b * (1 - t)) * 255)
        }
        pixels[o + 3] = 255
    }
    return ctx.makeImage()!
}

func compose(width: Int, height: Int, mark: CGImage, markScale: CGFloat) -> CGImage {
    let ctx = makeContext(width: width, height: height)
    ctx.setFillColor(red: green.r, green: green.g, blue: green.b, alpha: 1)
    ctx.fill(CGRect(x: 0, y: 0, width: width, height: height))
    let markSize = CGFloat(min(width, height)) * markScale
    let rect = CGRect(
        x: (CGFloat(width) - markSize) / 2,
        y: (CGFloat(height) - markSize) / 2,
        width: markSize,
        height: markSize
    )
    ctx.draw(mark, in: rect)
    return ctx.makeImage()!
}

let mark = recolorLogo(size: 1024)
writePNG(compose(width: 1024, height: 1024, mark: mark, markScale: 0.72), to: iconSet.appendingPathComponent("AppIcon-1024.png"))
writePNG(mark, to: logoSet.appendingPathComponent("splash-logo.png"))

let splash = compose(width: 2732, height: 2732, mark: mark, markScale: 0.28)
writePNG(splash, to: splashSet.appendingPathComponent("splash-2732x2732.png"))
writePNG(splash, to: splashSet.appendingPathComponent("splash-2732x2732-1.png"))
writePNG(splash, to: splashSet.appendingPathComponent("splash-2732x2732-2.png"))

print("Wrote iOS icon and splash assets")
