'use client';
import {useEffect,useState} from 'react';
import {sections} from '@/lib/site';
export function ProfileNav(){const [active,setActive]=useState('career');useEffect(()=>{const observer=new IntersectionObserver(entries=>{for(const entry of entries)if(entry.isIntersecting)setActive(entry.target.id)},{rootMargin:'-15% 0px -65% 0px'});sections.forEach(([id])=>{const el=document.getElementById(id);if(el)observer.observe(el)});return()=>observer.disconnect()},[]);return <nav className="profile-toc" aria-label="On this page"><p className="eyebrow">IN THIS PROFILE</p>{sections.map(([id,label])=><a key={id} href={`#${id}`} aria-current={active===id?'location':undefined}>{label}</a>)}<a className="toc-top" href="#top">Back to top</a></nav>}
