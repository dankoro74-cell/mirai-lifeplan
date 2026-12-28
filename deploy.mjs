// Only deploy runtime assets. Never publish tests, SQL, README or configuration.
import {mkdir, copyFile, rm, readdir} from 'node:fs/promises';
const files=['index.html','app.mjs','cloud.mjs','model.mjs','styles.css'];
await rm('dist',{recursive:true,force:true});
await mkdir('dist',{recursive:true});
for(const file of files)await copyFile(file,'dist/'+file);
console.log('Staging assets:',(await readdir('dist')).join(', '));
