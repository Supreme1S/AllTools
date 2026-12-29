"use client";
import {useEffect, useRef} from "react";
import {usePathname} from "next/navigation";

// Remap only the last 40 CSS pixels. The sampling slope approaches zero
// at the bottom, stretching the source into vertical streaks.
function lens(speed: number) {
  const canvas = document.createElement("canvas");
  canvas.width = 256;
  canvas.height = 80;
  const ctx = canvas.getContext("2d")!;
  const pixels = ctx.createImageData(256,80);
  for(let y=0;y<80;y++) for(let x=0;x<256;x++){
    const t=y/79, i=(y*256+x)*4;
    pixels.data[i]=128+Math.round((Math.sin(x*.31)*3 + (128-x)*.12)*t**3*(1+speed));
    pixels.data[i+1]=128-Math.round(255*40/64*(t**2*.47+speed*t**3*.04));
    pixels.data[i+3]=255;
  }
  ctx.putImageData(pixels,0,0);
  return canvas.toDataURL();
}

export function Edge(){
 const path=usePathname();
 const edge=useRef<HTMLDivElement>(null), map=useRef<SVGFEImageElement>(null);
 const top=useRef<HTMLButtonElement>(null);
 useEffect(()=>{
   const root=document.documentElement;
   const node=edge.current!, button=top.current!;
   const motion=matchMedia("(prefers-reduced-motion: reduce)");
   const maps=[lens(0),lens(1)];
   let frame=0,timer=0, fast=false,last=scrollY,stamp=performance.now();
   const setSpeed=(v:boolean)=>{
     fast=v;
     map.current?.setAttribute("href", maps[Number(v)]);
   };
   setSpeed(false);
   function draw(){
     frame=0;
     const max=root.scrollHeight-innerHeight;
     const now=performance.now();
     const velocity=Math.abs(scrollY-last)/Math.max(8,now-stamp);
     last=scrollY;stamp=now;
     if(!motion.matches && velocity>1.45){
       if(!fast) setSpeed(true);
       clearTimeout(timer);
       timer=window.setTimeout(()=>setSpeed(false),160);
     }
     node.style.opacity=String(Math.min(1,Math.max(0,(max-scrollY)/80)));
     button.hidden=scrollY<innerHeight*.8;
     root.style.setProperty("--read",Math.min(1,Math.max(0,scrollY/Math.max(1,max))).toString());
     root.toggleAttribute("data-scrolled",scrollY>8);
   }
   function schedule(){if(!frame) frame=requestAnimationFrame(draw)}
   const resize=new ResizeObserver(schedule);
   resize.observe(document.body);
   addEventListener("scroll",schedule,{passive:true});
   addEventListener("resize",schedule);
   draw();
   return ()=>{resize.disconnect();removeEventListener("scroll",schedule);removeEventListener("resize",schedule);cancelAnimationFrame(frame);clearTimeout(timer)};
 },[]);
 return <>
 <svg width="0" height="0" aria-hidden="true" style={{position:"fixed"}}>
   <defs><filter id="at-gravity" x="0%" y="0%" width="100%" height="100%" colorInterpolationFilters="sRGB">
     <feImage ref={map} width="100%" height="100%" preserveAspectRatio="none" result="lens"/>
     <feDisplacementMap in="SourceGraphic" in2="lens" scale="64" xChannelSelector="R" yChannelSelector="G"/>
     <feGaussianBlur stdDeviation="0.35 1.3"/>
   </filter></defs>
 </svg>
 <div ref={edge} className="at-edge" aria-hidden="true"/>
 {path.startsWith("/guides/") && <div className="at-read" aria-hidden="true"/>}
 <button hidden ref={top} type="button" className="at-top" aria-label="Наверх" onClick={()=>window.scrollTo({top:0,behavior:matchMedia("(prefers-reduced-motion: reduce)").matches?"instant":"smooth"})}>↑</button>
 </>;
}
