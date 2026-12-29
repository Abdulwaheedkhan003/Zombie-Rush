const fs=require('node:fs'),cp=require('node:child_process');
const bin=process.env.ESBUILD||'esbuild';
let js=cp.execFileSync(bin,['game.js','--bundle','--minify','--legal-comments=none'],{maxBuffer:8e6,encoding:'utf8'});
fs.writeFileSync('Zombie-Rush.html',fs.readFileSync('shell.html','utf8').replace('<!--game-->',()=>'<script>/*\n'+fs.readFileSync('vendor/THREE-LICENSE.txt','utf8')+'\n*/\n'+js.replace(/<\/script/gi,'<\\/script')+'</script>'));

