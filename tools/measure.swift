import Foundation
import CoreText
let data = try! Data(contentsOf: URL(fileURLWithPath: CommandLine.arguments[1]))
let lines = try! JSONSerialization.jsonObject(with: data) as! [String]
let font = CTFontCreateWithName("Charter-Roman" as CFString, 11.5, nil)
FileHandle.standardError.write((CTFontCopyFullName(font) as String + "\n").data(using: .utf8)!)
var out: [String: [Double]] = [:]
for s in lines {
  let attr = NSAttributedString(string: s, attributes: [kCTFontAttributeName as NSAttributedString.Key: font])
  let line = CTLineCreateWithAttributedString(attr)
  let ns = s as NSString
  var xs: [Double] = []
  // offsets per UTF-16 index; map to unicode scalars
  var i = 0
  while i <= ns.length {
    xs.append(Double(CTLineGetOffsetForStringIndex(line, i, nil)))
    if i == ns.length { break }
    let r = ns.rangeOfComposedCharacterSequence(at: i); i = r.location + r.length
  }
  out[s] = xs
}
let o = try! JSONSerialization.data(withJSONObject: out)
try! o.write(to: URL(fileURLWithPath: CommandLine.arguments[2]))
