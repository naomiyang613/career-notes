import {sections} from '@/lib/site';
export function ProfileNav(){return <nav className="profile-toc" aria-label="On this page"><p className="eyebrow">IN THIS PROFILE</p>{sections.map(([id,label])=><a key={id} data-section-link={id} href={`#${id}`} aria-current={id==='career'?'location':undefined}>{label}</a>)}<a className="toc-top" href="#top">Back to top</a></nav>}
