import { SiteLink as Link } from '@/components/SiteLink';

export function Citations({ ids, slug }: {ids:number[];slug?:string}) {
  return <sup className="citations">{ids.map(id => slug
    ? <Link key={id} href={`/people/${slug}/#source-${id}`} aria-label={`Source ${id}`}>[{id}]</Link>
    : <a key={id} href={`#source-${id}`} aria-label={`Source ${id}`}>[{id}]</a>
  )}</sup>;
}
