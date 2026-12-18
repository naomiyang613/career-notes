import {build} from 'esbuild';
await build({entryPoints:['client/browser.ts'],outfile:'public/site.js',bundle:true,minify:true,format:'iife',target:'es2020',platform:'browser'});
