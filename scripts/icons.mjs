// Original vector icon rasterized by simple procedural geometry, no external assets.
import {writeFile} from 'node:fs/promises';
import {deflateSync} from 'node:zlib';
const crc=(data)=>{let c=0xffffffff;for(const b of data){c^=b;for(let j=0;j<8;j++)c=(c>>>1)^((c&1)?0xedb88320:0);}return (c^0xffffffff)>>>0;};
const chunk=(type,data)=>{const k=Buffer.from(type),len=Buffer.alloc(4),sum=Buffer.alloc(4);len.writeUInt32BE(data.length);sum.writeUInt32BE(crc(Buffer.concat([k,data])));return Buffer.concat([len,k,data,sum]);};
const inside=(x,y,p)=>{let yes=false;for(let i=0,j=p.length-1;i<p.length;j=i++){const a=p[i],b=p[j];if((a[1]>y)!==(b[1]>y)&&x<(b[0]-a[0])*(y-a[1])/(b[1]-a[1])+a[0])yes=!yes;}return yes;};
const outer=[[256,66],[378,137],[428,256],[378,375],[256,446],[134,375],[84,256],[134,137]];
const inner=outer.map(([x,y])=>[(x-256)*.88+256,(y-256)*.88+256]);
const bolt=[[282,109],[169,271],[250,271],[222,403],[350,222],[271,222]];
function color(x,y){let c=[16,28,48];if(inside(x,y,outer))c=[142,107,255];if(inside(x,y,inner))c=[32,40,71];if(inside(x,y,bolt))c=[211,185,255];return c;}
export async function icons(){for(const n of [192,512]){const data=Buffer.alloc(n*(n*4+1));for(let y=0;y<n;y++){for(let x=0;x<n;x++){const c=[0,0,0];for(const dy of [.25,.75])for(const dx of [.25,.75]){const v=color((x+dx)*512/n,(y+dy)*512/n);for(let i=0;i<3;i++)c[i]+=v[i]/4;}const idx=y*(n*4+1)+1+x*4;for(let i=0;i<3;i++)data[idx+i]=Math.round(c[i]);data[idx+3]=255;}}const h=Buffer.alloc(13);h.writeUInt32BE(n,0);h.writeUInt32BE(n,4);h[8]=8;h[9]=6;await writeFile('dist/icon-'+n+'.png',Buffer.concat([Buffer.from([137,80,78,71,13,10,26,10]),chunk('IHDR',h),chunk('IDAT',deflateSync(data)),chunk('IEND',Buffer.alloc(0))]));}}
