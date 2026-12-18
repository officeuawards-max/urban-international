// Run with Node and sharp 0.35+ to regenerate the six seamless cinemagraphs.
const sharp = require('sharp');
const size = 360, frames = 48, bytes = size * size * 3;
const {sin, cos, exp, PI} = Math;
const tau = PI * 2;
const wrap = n => n - Math.floor(n);
const clamp = x => Math.max(0, Math.min(1, x));
const names = ['cis','arabia','asia','thailand','vietnam','indonesia'];
let seed = 103;
const random = () => (seed = seed * 16807 % 2147483647) / 2147483647;
const particles = Array.from({length: 120}, () => [random(),random(),random(),random()]);

function glow(buf, x, y, rx, ry, light, tint) {
  for(let j=Math.max(0,Math.floor(y-ry));j<=Math.min(size-1,y+ry);j++)
    for(let i=Math.max(0,Math.floor(x-rx));i<=Math.min(size-1,x+rx);i++) {
      const d = ((i-x)/rx)**2 + ((j-y)/ry)**2;
      if(d>=1) continue;
      const offset = (j*size+i)*3;
      for(let c=0;c<3;c++) buf[offset+c] += (tint[c]-buf[offset+c])*light*(1-d)**2;
    }
}

function render(scene, src, dest, t) {
  const phase = tau*t;
  const gold = [255,227,144], white = [255,255,255];
  for(let row=0; row<size; row++){
    const y = row/size;
    for(let col=0; col<size; col++){
      const x = col/size, offset = (row*size+col)*3;
      let water = 0, light = 0;
      if(scene===1) {
        const surface = .786 - .018*x;
        water = clamp((y-surface)*95)*clamp((.823+.045*x-y)*110);
        if(y>.837+.045*x && y<.924+.077*x) water = .7;
        light = .55*exp(-(((x-.39-.055*sin(phase))/.104)**2+((y-.608)/.14)**2))*(.64+.36*sin(phase));
      }
      if(scene===3 && y>.895-.026*x) water = clamp((y-.895+.026*x)*80);
      if(scene===4 && x>.56 && y>.67 && y<.69+x*.14 && (x>.73 || y<.698)) water=1;
      if(water){
        const wave = sin(422*y+3*sin(16*x+30*y)+phase*3)+.55*cos(255*y+29*x-phase*2);
        const yy = Math.min(size-1, row + water*(1.3*wave+.8*sin(750*y+10*x+phase)));
        const idx=(Math.floor(yy)*size+col)*3, f=yy%1;
        const sparkle = water*Math.pow(clamp((wave-.42)/1.13),3)*(.34+.22*cos(26*x-phase));
        for(let c=0;c<3;c++){
          const a = src[idx+c], b=src[idx+3*size+c]??a;
          const val=a+(b-a)*f;
          dest[offset+c]=val+(white[c]-val)*sparkle;
        }
      }
      if(scene===2 || scene===5 || scene===3){
        const u=x+y*.46-.095*sin(phase);
        const rays = (.5+.5*cos(u*34+1.6*sin(u*51)))**3;
        light = (.045+.18*rays)*exp(-(((u-(scene===5?.49:.72))/.32)**2))*(1-y)*(.7+.3*sin(phase));
      }
      if(light>.004) for(let c=0;c<3;c++)dest[offset+c]+=(gold[c]-dest[offset+c])*light;
    }
  }
  if(scene===0) {
    for(const [a,b,z,w] of particles){
      const x=wrap(a+.03*sin(phase+6*b)+.01*cos(phase*2+5*w));
      const y=wrap(b+t*(z>.87?2:1));
      const r=1+z*z*2.7;
      glow(dest,x*size,y*size,r,r*1.35,.45+.54*z,white);
    }
  }
  if(scene===2 || scene===5){
    for(const [a,b,z,w] of particles.slice(0,scene===5?34:20)){
      const x=(a+.045*cos(phase+6*b))*size, y=(.29+b*.62+.056*sin(phase+9*w))*size;
      const pulse=(.5+.5*sin(phase*2+z*13))**2;
      glow(dest,x,y,6+7*w,6+7*w,pulse*.36,gold);
      glow(dest,x,y,2+w,2+w,pulse,[255,249,193]);
    }
  }
  if(scene===4 || scene===3){
    for(let n=0;n<5;n++){
      const x=(1.18-1.42*t+.05*n)*size;
      const y=(.126+.018*n+.026*sin(phase+2*n))*size;
      const wing=sin(phase*(5+n%2)+n*2);
      for(let dx=-6;dx<=6;dx++){
        const d=Math.abs(dx)/6;
        glow(dest,x+dx,y-4*d*wing-1.6*sin(d*PI),1.2,1.8-.6*d,.92,[36,41,43]);
      }
    }
  }
}

(async()=>{
  for(const [scene,name] of names.entries()){
    const src=await sharp('public/media/regions.webp').extract({left:512*(scene%3),top:512*Math.floor(scene/3),width:512,height:512})
      .resize(size,size).removeAlpha().raw().toBuffer();
    const raw=Buffer.alloc(bytes*frames);
    for(let f=0;f<frames;f++){
      const dest=raw.subarray(f*bytes,(f+1)*bytes);
      dest.set(src);
      render(scene,src,dest,f/frames);
    }
    const info=await sharp(raw,{raw:{width:size,height:size*frames,pageHeight:size,channels:3}})
      .gif({delay:80,loop:0,dither:0,effort:4,interFrameMaxError:5,interPaletteMaxError:256})
      .toFile('public/media/living-'+name+'.gif');
    console.log(name,info.size);
  }
})();
