import type {ComponentProps} from 'react';
import {basePath} from '@/lib/site';
export function SiteLink({href='',...props}:ComponentProps<'a'>){return <a {...props} href={href.startsWith('/')&&!href.startsWith('//')?`${basePath}${href}`:href}/>}
