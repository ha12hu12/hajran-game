import esbuild from 'esbuild';import fs from 'fs';
// الأصوات: إن وُجد مجلد assets/audio يُعاد توليد audio_manifest.js منه؛ وإلا يُستخدم الملف الجاهز في src
const mime={mp3:'audio/mpeg',wav:'audio/wav',ogg:'audio/ogg',m4a:'audio/mp4'};
if(fs.existsSync('assets/audio')){
  const files=fs.readdirSync('assets/audio').filter(f=>/\.(mp3|wav|ogg|m4a)$/i.test(f)).sort();
  if(files.length)fs.writeFileSync('src/audio_manifest.js','export default {'+files.map(f=>{const e=f.split('.').pop().toLowerCase();return JSON.stringify(f.replace(/\.[^.]+$/,''))+':'+JSON.stringify(`data:${mime[e]};base64,`+fs.readFileSync('assets/audio/'+f).toString('base64'));}).join(',')+'}');
}
await esbuild.build({entryPoints:['src/main.js'],bundle:true,minify:true,format:'iife',outfile:'dist/game.js',target:'es2019',logLevel:'error'});
const b64=f=>fs.readFileSync(f).toString('base64');
const face=(n,r,w)=>`@font-face{font-family:'Baloo';font-weight:${w};src:url(data:font/woff2;base64,${b64('node_modules/@fontsource/baloo-bhaijaan-2/files/'+n)}) format('woff2');unicode-range:${r}}`;
const AR='U+0600-06FF,U+0750-077F,U+FB50-FDFF,U+FE70-FEFF,U+200C-200F',LA='U+0000-05FF,U+2000-206F,U+20AC';
const fonts=[700,800].map(w=>face(`baloo-bhaijaan-2-arabic-${w}-normal.woff2`,AR,w)+face(`baloo-bhaijaan-2-latin-${w}-normal.woff2`,LA,w)).join('\n');
// الشعار: assets/logo_small.png إن وُجد، وإلا شعار نصي بديل (ويمكن وضع logo.png بجوار index.html ليحل محله تلقائياً)
let logo,fallback='false';
if(fs.existsSync('assets/logo_small.png'))logo='data:image/png;base64,'+b64('assets/logo_small.png');
else{fallback='true';const svg=`<svg xmlns="http://www.w3.org/2000/svg" width="512" height="300" viewBox="0 0 512 300"><defs><linearGradient id="g" x1="0" y1="0" x2="0" y2="1"><stop offset="0" stop-color="#2a8fe0"/><stop offset="1" stop-color="#14508a"/></linearGradient></defs><rect x="8" y="8" width="496" height="284" rx="48" fill="url(#g)" stroke="#ffd93b" stroke-width="10"/><text x="256" y="150" font-family="Tahoma,Arial" font-size="120" font-weight="800" fill="#ffd93b" text-anchor="middle">مسك</text><text x="256" y="230" font-family="Tahoma,Arial" font-size="46" font-weight="700" fill="#fff" text-anchor="middle">للألعاب التعليمية</text></svg>`;logo='data:image/svg+xml;base64,'+Buffer.from(svg).toString('base64');}
let html=fs.readFileSync('template.html','utf8').replaceAll('__LOGO_FALLBACK__',fallback).replaceAll('__LOGO__',logo).replace('__FONTS__',()=>fonts);
html=html.replace('__SCRIPT__',()=>fs.readFileSync('dist/game.js','utf8').replace(/<\/script/g,'<\\/script'));
fs.mkdirSync('dist',{recursive:true});fs.writeFileSync('dist/index.html',html);console.log('built',(html.length/1e6).toFixed(2)+'MB','logo:',fallback==='true'?'fallback':'file');
