function script(g,word,x,y,scale){
g.save()
g.translate(x,y);g.scale(scale,scale)
g.lineCap="round";g.lineJoin="round";g.lineWidth=1.04;g.fillStyle=g.strokeStyle=project.accent
function stroke(d,w=1.04){g.lineWidth=w;g.stroke(new Path2D(d))}
function shape(d){let p=new Path2D(d);g.fill(p);g.lineWidth=.35;g.stroke(p)}
function dot(x,y,r){g.beginPath();g.arc(x,y,r,0,Math.PI*2);g.fill()}
function a(){
 shape('M19 -18 C20.5 -26 12 -23 5 -16 C-2 -9 -4 1 1 1 C5.8 1 13 -8 16 -13 C11 -5 9 1 14.5 1 C18 1 22 -3 27 -9 L26.3 -9.6 C22 -5 18 0 15 0 C12.8 0 14 -2 16.5 -6 L27 -22 L22 -21.6 Z M18.4 -18 C17 -13.6 12 -8 8.8 -4.5 C2.5 2 -1 2.1 2.5 -5 C6 -12 13.4 -21.7 17.2 -21.7 Q19.5 -21.7 18.4 -18Z')
 g.translate(25,0)
}
function n(){
 stroke('M1 -9 C6 -15 10 -22 13 -22 C16 -22 11 -12 5 -3 C12 -12 22 -22 27 -22')
 shape('M12 -22 C15 -22 10 -14 0 0 L5.4 0 C15 -15 19 -23 12 -22Z')
 shape('M24 -21 C33 -25 32 -19 24 -9 C20 -4 17 2 23 -.5 Q27 -2.4 32 -9.4 L32.8 -8.8 C26 -1 23 1 20.6 1 C10.6 1 25 -16.2 27 -20 Q28 -23 24 -21Z')
 g.translate(31,0)
}
function why(){
 stroke('M1 -9 Q10 -22 13 -22')
 shape('M12 -22 C19 -23 14 -15 9 -9 C2 0 4.5 4 14 -5 L14.5 -4.3 C7 3 -4.5 4 6 -10 Q16 -23 12 -22')
 stroke('M12 -2.8 Q20 -10 28 -22')
 shape('M26 -22 L31 -22 Q21 -7 15 2 C4 18 -7 24 -15 20 Q-2 25 11 2Z')
 stroke('M-14 20.3 C-22 16 -9 9 5 5 C19 1.5 24 -3 30 -10')
 dot(-15.5,17.9,1.4);g.translate(28,0)
}
if(word==='Jai'){
 g.translate(-55,0)
 stroke('M-1 -22 C-17 -18 -3 -48 31 -51 C50 -53 62 -41 72 -54 C74 -58 67 -56 58 -50 C44 -41 28 -12 9 0 C-8 12 -29 8 -21 -5 C-16 -13 8 -17 36 -19 C56 -21 64 -35 55 -40')
 shape('M-1 -22 C-14 -23 2 -51 34 -51 C6 -52 -2 -31 -2 -27 Q-2 -23 2 -24Z')
 shape('M66 -54 C53 -52 40 -29 32 -17 C23 -4 13 5 -4 6.8 C16 6.5 30 -4 39 -18 C50 -36 54 -47 66 -54Z')
 dot(-21,-4,1.9);dot(0,-22.8,1.55)
 g.translate(48,0);a()
 stroke('M1 -9 Q11 -22 14 -22')
 shape('M12 -21.8 L17 -21.8 L6 -5 C1 3 8 0 11 -2.3 Q15 -5 19 -10 L19.6 -9.2 C11.2 1 5 3 2 0 C-1 -3 5 -10 12 -21.8Z')
 shape('M18 -27 C14 -27 18 -34 21 -33 C24 -32 20 -27 18 -27')
} else {
 g.translate(-113,0)
 stroke('M14 -9 C-6 -1 2 -39 24 -39 C36 -39 36 -23 23 -14 C10 -4 -8 1 -12 -8 C-15 -16 0 -23 27 -21 C56 -18 59 -27 61 -30')
 shape('M13 -9 C-1 -10 12 -38 25 -39 C7 -41 -6 -10 10 -8 Q15 -8 17 -13Z')
 stroke('M-6 -1 C26 12 49 -55 86 -57 C72 -57 43 2 33 1 C28 .5 34 -8 48 -5 C61 -2 68 5 77 -8')
 shape('M83 -56 C64 -47 51 -1 33 1 C50 2 56 -15 66 -32 Q76 -51 83 -56Z')
 dot(-11,-6.5,1.75);dot(16,-12,1.6)
 g.translate(72,0);n();a();n();why();a()
}
g.restore()
}
