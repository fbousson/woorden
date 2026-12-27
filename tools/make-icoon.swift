import AppKit
// Volledig gele achtergrond; alles binnen de veilige cirkel (80%) zodat Android elke vorm kan uitsnijden.
func c(_ h:Int)->NSColor{NSColor(srgbRed:CGFloat(h>>16&255)/255,green:CGFloat(h>>8&255)/255,blue:CGFloat(h&255)/255,alpha:1)}
for n in [192,512]{
 let r=NSBitmapImageRep(bitmapDataPlanes:nil,pixelsWide:n,pixelsHigh:n,bitsPerSample:8,samplesPerPixel:4,hasAlpha:true,isPlanar:false,colorSpaceName:.deviceRGB,bytesPerRow:0,bitsPerPixel:0)!
 NSGraphicsContext.saveGraphicsState();NSGraphicsContext.current=NSGraphicsContext(bitmapImageRep:r)
 let t=NSAffineTransform();t.scale(by:CGFloat(n)/512);t.concat()
 c(0xffd84d).setFill();NSRect(x:0,y:0,width:512,height:512).fill()
 func tegel(_ l:String,_ x:CGFloat,_ y:CGFloat,_ kleur:Int,_ rand:Int){
  let s:CGFloat=178
  c(rand).setFill();NSBezierPath(roundedRect:NSRect(x:x,y:y-14,width:s,height:s),xRadius:44,yRadius:44).fill()
  c(kleur).setFill();NSBezierPath(roundedRect:NSRect(x:x,y:y,width:s,height:s),xRadius:44,yRadius:44).fill()
  let a=NSAttributedString(string:l,attributes:[.font:NSFont(name:"ChalkboardSE-Bold",size:150)!,.foregroundColor:c(0x1d2a5b)])
  let z=a.size();a.draw(at:NSPoint(x:x+(s-z.width)/2,y:y+(s-z.height)/2+10))
 }
 let u=NSAffineTransform();u.translateX(by:256,yBy:256);u.scale(by:0.86);u.translateX(by:-256,yBy:-260);u.concat()
 tegel("a",167,258,0xffdbe4,0xf59ab2)
 tegel("b",72,112,0xd9ebff,0x8ab8ec)
 tegel("k",262,112,0xffffff,0xd9c9a0)
 NSGraphicsContext.restoreGraphicsState()
 try! r.representation(using:.png,properties:[:])!.write(to:URL(fileURLWithPath:"docs/icoon-\(n).png"))
}
