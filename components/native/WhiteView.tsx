"use client";
import { flushSync } from 'react-dom';
import { useEffect, useRef, useState } from 'react';
import { PrimaryAction, ToolFrame } from '../Layout';
import type { UiStrings } from '../../lib/ui-strings';

type Mode = 'opening' | 'fullscreen' | 'visible-page';

export function WhiteView({t}:{t:UiStrings}) {
  const [mode, setMode] = useState<Mode|null>(null);
  const device = useRef<HTMLButtonElement>(null);
  const launch = useRef<(button: HTMLButtonElement) => void>(()=>{});
  const close = useRef(()=>{});
  const reveal = useRef(()=>{});
  useEffect(()=>{
    const surface = device.current!;
    const root = document.documentElement;
    let active:Mode|null = null;
    let source:HTMLButtonElement;
    let x=0, y=0, overflow='', timeout=0, hide=0;
    function hint(){
      if (!active) return;
      clearTimeout(hide);
      surface.classList.add('show-note');
      hide=window.setTimeout(()=>surface.classList.remove('show-note'), 2600);
    }
    function restore(){
      if(!active) return;
      clearTimeout(timeout); clearTimeout(hide);
      root.style.overflow=overflow;
      active=null; setMode(null);
      surface.hidden=true;
      source.focus({preventScroll:true});
      const reset=()=>{if(!active) window.scrollTo({left:x,top:y,behavior:'instant'})};
      reset(); requestAnimationFrame(reset);
    }
    function leave(){
      if(document.fullscreenElement===surface) {
        document.exitFullscreen().then(restore,()=>{if(document.fullscreenElement!==surface) restore();else hint()});
      } else restore();
    }
    function changed(){
      if(document.fullscreenElement===surface){
        if(!active){ void document.exitFullscreen().catch(()=>{}); return; }
        clearTimeout(timeout);
        active='fullscreen'; setMode(active);
        surface.classList.remove('show-note');
        surface.focus({preventScroll:true});
      } else if(active==='fullscreen') restore();
    }
    function key(e:KeyboardEvent){
      if(!active) return;
      if(e.key==='Escape'){ e.preventDefault(); leave(); }
      else if(e.key==='Tab'){ e.preventDefault(); surface.focus({preventScroll:true}); hint(); }
      else if(e.key==='?') hint();
    }
    let generation=0;
    launch.current=button=>{
      if(active) return;
      const current=++generation;
      source=button; x=scrollX; y=scrollY; overflow=root.style.overflow;
      root.style.overflow='hidden';
      active='opening'; flushSync(()=>setMode('opening'));
      surface.hidden=false; surface.focus({preventScroll:true});
      const fallback=()=>{
        if(current!==generation || active!=='opening') return;
        if(document.fullscreenElement===surface){changed(); return;}
        active='visible-page'; setMode(active); hint();
      };
      timeout=window.setTimeout(fallback,1000);
      try {
        if(typeof surface.requestFullscreen!=='function') fallback();
        else void surface.requestFullscreen().then(()=>{
          if(document.fullscreenElement===surface) changed(); else fallback();
        },fallback);
      } catch { fallback(); }
    };
    close.current=leave; reveal.current=hint;
    document.addEventListener('fullscreenchange',changed);
    document.addEventListener('keydown',key,true);
    window.addEventListener('pagehide',leave);
    return ()=>{
      document.removeEventListener('fullscreenchange',changed);
      document.removeEventListener('keydown',key,true);
      window.removeEventListener('pagehide',leave);
      if(active) restore();
    };
  },[]);
  const status=mode==='visible-page'?t.limited:mode==='fullscreen'?t.full:t.opening;
  return <ToolFrame id="tool" state={mode===null?'idle':mode==='opening'?'working':'result'}>
    <div className="ss-tool-part" data-capability="white-view" data-operation="white-view" data-state={mode===null?"idle":mode==="opening"?"working":"result"}>
    <PrimaryAction data-jtbd-action="white-view" data-tool-primary="white-view" onClick={e=>launch.current(e.currentTarget)}>
      <svg aria-hidden="true" width="20" height="20" viewBox="0 0 24 24"><path stroke="currentColor" strokeWidth="3" fill="none" d="M9 3H3V9M15 3H21V9M3 15V21H9M15 21H21V15"/></svg>{mode==='opening'?t.opening:t.toolStart}</PrimaryAction>
    <p className="ss-hint">{t.exitHint}</p>
    <button ref={device} className="white-view" type="button" hidden={!mode} data-white={mode?'':undefined} data-mode={mode??undefined} data-tool-output={mode && mode!=='opening'?'white-view':undefined} aria-label={`${status} ${t.exitHint}`} onPointerMove={()=>{if(mode==='visible-page')reveal.current()}} onClick={()=>close.current()}>
      <span aria-live="polite">{status} {t.exitHint}</span>
    </button>
    </div>
  </ToolFrame>;
}
