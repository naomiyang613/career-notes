'use client';
import Link from 'next/link';
import Fuse from 'fuse.js';
import { useMemo, useState } from 'react';
import type { Profile } from '@/lib/schema';
import { Avatar } from './Avatar';
import { Citations } from './Citations';
export function ProfileSearch({profiles}:{profiles:Profile[]}) {
 const [query,setQuery]=useState(''); const [filter,setFilter]=useState('All profiles');
 const categories=['All profiles',...new Set(profiles.flatMap(p=>p.industries))];
 const fuse=useMemo(()=>new Fuse(profiles,{keys:['name','currentTitle','currentOrg','career.org','career.title'],threshold:0.35,ignoreLocation:true}),[profiles]);
 const found=(query.trim()?fuse.search(query.trim()).map(r=>r.item):profiles).filter(p=>filter==='All profiles'||p.industries.includes(filter));
 return <section id="profiles" className="directory">
   <div className="directory-heading"><div><p className="eyebrow">THE DIRECTORY</p><h2>Careers worth studying.</h2></div><p className="muted">Start with a person. Follow the sources.</p></div>
   <div className="search-row"><label className="search-box"><svg width="20" height="20" viewBox="0 0 24 24" fill="none" aria-hidden="true"><circle cx="10.5" cy="10.5" r="6.5" stroke="currentColor" strokeWidth="1.7"/><path d="m16 16 5 5" stroke="currentColor" strokeWidth="1.7"/></svg><span className="sr-only">Search names, companies, or roles</span><input type="search" value={query} onChange={e=>setQuery(e.target.value)} placeholder="Search names, companies, or roles"/></label><div className="filters" aria-label="Filter profiles by industry">{categories.map(c=><button key={c} aria-pressed={filter===c} onClick={()=>setFilter(c)}>{c}</button>)}</div></div>
   <p className="result-count" aria-live="polite">{found.length} {found.length===1?'profile':'profiles'}{query?` matching “${query}”`:''}</p>
   <div className="profile-grid">{found.map(p=><article className="profile-card" key={p.slug}><Avatar profile={p} compact/><div className="profile-card-body"><p className="eyebrow">{p.industries.join(' / ')}</p><h3><Link prefetch={false} href={`/people/${p.slug}/`}>{p.name}</Link></h3><p className="card-role">{p.currentTitle}<br/>{p.currentOrg} <Citations ids={p.currentRoleSourceIds} slug={p.slug}/></p><p>{p.summary} <Citations ids={p.summarySourceIds} slug={p.slug}/></p><Link prefetch={false} className="text-link" href={`/people/${p.slug}/`}>Read the profile</Link></div></article>)}</div>
   {found.length===0&&<div className="empty-search"><h3>No profiles found.</h3><p>Try a different name, company, or role.</p><button className="button" onClick={()=>{setQuery('');setFilter('All profiles')}}>Reset search</button></div>}
 </section>;
}
