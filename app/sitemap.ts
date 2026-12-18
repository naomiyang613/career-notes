import type {MetadataRoute} from 'next';
import {getProfiles} from '@/lib/content';
import {siteUrl,basePath} from '@/lib/site';
export const dynamic='force-static';
export default function sitemap():MetadataRoute.Sitemap {return [{url:`${siteUrl}${basePath}/`},{url:`${siteUrl}${basePath}/about/`},...getProfiles().map(p=>({url:`${siteUrl}${basePath}/people/${p.slug}/`,lastModified:p.lastUpdated}))]}
