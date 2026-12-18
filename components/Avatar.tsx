'use client';
import { useState } from 'react';
import type { Profile } from '@/lib/schema';
import { asset } from '@/lib/site';
import { Citations } from './Citations';
export function Avatar({profile, compact=false}:{profile:Profile;compact?:boolean}) {
  const [pinned,setPinned]=useState(false);
  const [hovered,setHovered]=useState(false);
  const flipped=pinned || hovered;
  const initials=profile.name.split(' ').map(n=>n[0]).join('');
  const {front,back}=profile.avatar;
  return <div className={`avatar-wrap ${compact?'compact':''}`}>
    <button className={`avatar ${flipped?'is-flipped':''}`} type="button" aria-label={`Flip ${profile.name}'s profile card`} aria-pressed={flipped}
      onPointerEnter={e=>{if(e.pointerType==='mouse')setHovered(true)}} onPointerLeave={()=>setHovered(false)}
      onClick={()=>{setHovered(false);setPinned(!pinned)}}>
      <span className="avatar-inner">
        <span className="avatar-face avatar-front" aria-hidden={flipped}>
          {front.src?<img src={asset(front.src)} alt={front.alt} width="380" height="420"/>:<><span className="avatar-top">CAREER NOTES</span><span className="monogram">{initials}</span><span className="avatar-bottom">A public career, in focus.</span></>}
        </span>
        <span className="avatar-face avatar-back" aria-hidden={!flipped}>
          {back.src?<img src={asset(back.src)} alt={back.alt} width="380" height="420"/>:<><span className="avatar-top">BEHIND THE PROFILE</span><span className="back-name">{profile.name}</span><span className="back-detail">The decisions.<br/>The pivots.<br/>The sources.</span></>}
          {(front.src||back.src)&&<span className="image-credit">{back.credit || front.credit} · {back.license || front.license}</span>}
        </span>
      </span>
    </button>
    {!compact&&back.caption&&<p className="avatar-caption">{back.caption} <Citations ids={back.sourceIds}/></p>}
    {!compact&&<p className="avatar-instruction">Hover or tap to turn the card <span aria-hidden="true">↻</span></p>}
    {!compact&&!front.src&&<p className="image-note">Initials shown while a licensed portrait is unavailable.</p>}
    {!compact&&front.src&&<p className="image-note"><a href={front.sourceUrl}>{front.credit} · {front.license}</a>{back.sourceUrl&&<> / <a href={back.sourceUrl}>{back.credit} · {back.license}</a></>}</p>}
  </div>;
}
