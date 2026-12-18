import { SiteLink as Link } from '@/components/SiteLink';
import type { Profile } from '@/lib/schema';
import { Avatar } from './Avatar';
import { Citations } from './Citations';
export function ProfileSearch({profiles}:{profiles:Profile[]}) {
 const categories=['All profiles',...new Set(profiles.flatMap(p=>p.industries))];
 const index=profiles.map(({slug,name,currentTitle,currentOrg,industries,career})=>({slug,name,currentTitle,currentOrg,industries,career:career.map(({org,title})=>({org,title}))}));
 return <section id="profiles" className="directory" data-profile-directory>
   <script id="profile-search-data" type="application/json" dangerouslySetInnerHTML={{__html:JSON.stringify(index).replace(/</g,'\\u003c')}}/>
   <div className="directory-heading"><div><p className="eyebrow">THE DIRECTORY</p><h2>Careers worth studying.</h2></div><p className="muted">Start with a person. Follow the sources.</p></div>
   <div className="search-row"><label className="search-box"><svg width="20" height="20" viewBox="0 0 24 24" fill="none" aria-hidden="true"><circle cx="10.5" cy="10.5" r="6.5" stroke="currentColor" strokeWidth="1.7"/><path d="m16 16 5 5" stroke="currentColor" strokeWidth="1.7"/></svg><span className="sr-only">Search names, companies, or roles</span><input type="search" data-profile-search placeholder="Search names, companies, or roles"/></label><div className="filters" aria-label="Filter profiles by industry">{categories.map(c=><button type="button" key={c} data-profile-filter={c} aria-pressed={c==='All profiles'}>{c}</button>)}</div></div>
   <p className="result-count" data-search-status aria-live="polite">{profiles.length} {profiles.length===1?'profile':'profiles'}</p>
   <div className="profile-grid">{profiles.map(p=><article className="profile-card" data-profile-slug={p.slug} key={p.slug}><Avatar profile={p} compact/><div className="profile-card-body"><p className="eyebrow">{p.industries.join(' / ')}</p><h3><Link href={`/people/${p.slug}/`}>{p.name}</Link></h3><p className="card-role">{p.currentTitle}<br/>{p.currentOrg} <Citations ids={p.currentRoleSourceIds} slug={p.slug}/></p><p>{p.summary} <Citations ids={p.summarySourceIds} slug={p.slug}/></p><Link className="text-link" href={`/people/${p.slug}/`}>Read the profile</Link></div></article>)}</div>
   <div className="empty-search" data-empty-search hidden={profiles.length>0}><h3>No profiles found.</h3><p>Try a different name, company, or role.</p><button type="button" className="button" data-reset-search>Reset search</button></div>
 </section>;
}
