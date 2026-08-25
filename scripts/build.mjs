import {rm,mkdir,cp} from 'node:fs/promises';
await rm('docs',{recursive:true,force:true}); await mkdir('docs',{recursive:true}); await cp('src','docs',{recursive:true}); console.log('built docs/');
