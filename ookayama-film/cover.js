// Cover uses an original scene render, not a frame grab of the encoded movie.
window.drawCover=async(k)=>{
 const n=Number(k.slice(1))
 const img=await createImageBitmap(await (await fetch('/'+k)).blob())
 const scene=gradeShot([img],n/30,0,0)
 c.save()
 c.fillStyle=white;c.fillRect(0,0,1920,1080)
 c.save()
 c.translate(-450,110);c.scale(1.24,1.24);c.globalAlpha=.58;drawAtlas(c,2.11)
 c.restore()
 const fade=c.createLinearGradient(380,0,1120,0)
 fade.addColorStop(0,white);fade.addColorStop(.76,'#fafaf72a');fade.addColorStop(1,'#fafaf700')
 c.fillStyle=fade;c.fillRect(0,0,1920,1080)
 const x=1610,y=567,r=705
 circle(x,y,r+27,null,ember,9);circle(x,y,r+11,white)
 c.save()
 c.beginPath();c.arc(x,y,r,0,Math.PI*2);c.clip()
 const z=1.18
 c.drawImage(scene,1446-960*z,535-540*z,1920*z,1080*z);c.restore()
 const p=-2.87
 circle(x+(r+27)*Math.cos(p),y+(r+27)*Math.sin(p),32,ember,white,6)
 circle(x+(r+27)*Math.cos(p),y+(r+27)*Math.sin(p),9,white)
 stamp(142,138,68,blue)
 txt('ScienceTokyo App',202,155,47,ink,650,-.7,'en')
 txt('歩ける',96,482,161,ink,880,-8)
 txt('3Dマップ',95,702,177,blue,900,-8)
 line(111,822,192,822,ember,8)
 txt('東京科学大学',109,912,41,ink,670,0)
 line(391,875,391,916,'#9cabc5',2.5)
 txt('大岡山キャンパス',426,912,41,ink,670,0)
 c.restore();img.close()
 return c.canvas.toDataURL('image/jpeg',.975).split(',')[1]
}
