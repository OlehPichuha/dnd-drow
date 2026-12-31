// Напис без Python: SVG із вшитим шрифтом, а PNG знімає Edge або Chrome. Працює для будь-якого шрифту TTF.
const fs=require('fs'),path=require('path'),os=require('os'),{spawnSync}=require('child_process');
function meter(ttf){ // ширина рядка за таблицями шрифту
  const b=fs.readFileSync(ttf),T={};for(let i=0;i<b.readUInt16BE(4);i++){const p=12+i*16;T[b.toString('latin1',p,p+4)]=b.readUInt32BE(p+8)}
  const em=b.readUInt16BE(T.head+18),nh=b.readUInt16BE(T.hhea+34),map=new Map(),c=T.cmap;
  for(let i=0;i<b.readUInt16BE(c+2);i++){const s=c+b.readUInt32BE(c+4+i*8+4);if(b.readUInt16BE(s)!==4)continue;
    const n=b.readUInt16BE(s+6)/2,E=s+14,S=E+n*2+2,D=S+n*2,R=D+n*2;
    for(let k=0;k<n;k++){const e=b.readUInt16BE(E+k*2),st=b.readUInt16BE(S+k*2),d=b.readUInt16BE(D+k*2),r=b.readUInt16BE(R+k*2);
      for(let u=st;u<=e&&u<0xffff;u++){let g=r?b.readUInt16BE(R+k*2+r+(u-st)*2):u;if(g||!r)g=(g+d)&0xffff;if(g)map.set(u,g)}}}
  return t=>({w:[...t].reduce((a,x)=>{const g=map.get(x.codePointAt(0));return a+(g===undefined?0:b.readUInt16BE(T.hmtx+Math.min(g,nh-1)*4)/em)},0),miss:[...new Set([...t].filter(x=>!map.has(x.codePointAt(0))))]});
}
const BROWSERS=['C:/Program Files (x86)/Microsoft/Edge/Application/msedge.exe','C:/Program Files/Microsoft/Edge/Application/msedge.exe','C:/Program Files/Google/Chrome/Application/chrome.exe','/Applications/Google Chrome.app/Contents/MacOS/Google Chrome','/usr/bin/google-chrome','/usr/bin/chromium'];
function png(svg,f,w,h){const x=BROWSERS.find(p=>fs.existsSync(p));if(!x)return false;
  const tmp=fs.mkdtempSync(path.join(os.tmpdir(),'dnd-'));fs.writeFileSync(tmp+'/a.html','<!DOCTYPE html><meta charset="utf-8"><style>body{margin:0}svg{display:block}</style>'+svg);if(fs.existsSync(f))fs.unlinkSync(f);
  spawnSync(x,['--headless=new','--disable-gpu','--hide-scrollbars','--default-background-color=00000000','--user-data-dir='+tmp+'/p',`--window-size=${Math.max(w,500)},${Math.max(h,300)}`,'--virtual-time-budget=2000','--screenshot='+f,require('url').pathToFileURL(tmp+'/a.html').href],{timeout:40000});
  return fs.existsSync(f)}
function draw({text,ttf,family,file,color,bg,size}){
  const L=text.split('\n'),m=meter(ttf),W=L.map(l=>m(l)),miss=[...new Set(W.flatMap(x=>x.miss))];if(miss.length)throw Error('Немає знаків: '+miss.join(' '));
  const w=Math.ceil(Math.max(...W.map(x=>x.w))*size*1.04+size*.8),h=Math.ceil(size*(.5+1.35*L.length));
  const svg=`<svg xmlns="http://www.w3.org/2000/svg" viewBox="0 0 ${w} ${h}" width="${w}" height="${h}"><style>@font-face{font-family:"${family}";src:url(data:font/ttf;base64,${fs.readFileSync(ttf).toString('base64')})}</style>${bg?`<rect width="${w}" height="${h}" fill="${bg}"/>`:''}${L.map((l,i)=>`<text x="${w/2}" y="${size*(1.2+1.35*i)}" text-anchor="middle" font-family="${family}" font-size="${size}" fill="${color}">${l.replace(/&/g,'&amp;').replace(/</g,'&lt;')}</text>`).join('')}</svg>`;
  fs.writeFileSync(file+'.svg',svg);return [file+'.svg',png(svg,file+'.png',w,h)?file+'.png':'PNG не вийшов: потрібен Edge або Chrome. SVG готовий'];
}
module.exports={meter,png,draw};
