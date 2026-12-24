/* patch51: Reality cards get "View details" (case-study overlay with circle reveal); Contact close becomes a circle.
   Case-study files are fetched at build time from a pinned commit of the public TareqTouhid/mind-images repo (sha256 checked).
   On any failure the site is left exactly as it was. */
const fs=require('fs'),https=require('https'),crypto=require('crypto'),path=require('path');
const COMMIT='b0fbe2573b6c59b1e06c8700435221d754536de2';
const BASE='https://raw.githubusercontent.com/TareqTouhid/mind-images/'+COMMIT+'/cs/';
const FILES=[["finsight/case.css", "c2d911ef75e0cef11ca0ba0d25a83087628205fae070332c5e091223eb416611"], ["finsight/case.html", "86ce43f7c842d76f10492389976d938aeaa8dd4f31a4e8ca95ffef7d35d20754"], ["finsight/case.js", "ee80661b415f2d64780f7f09275b4f50378a884d2740a0452c0bae6945385747"], ["finsight/i1.webp", "7ad40e20da1be044f092223b5bb022abd5095db8607509035ed767e7c7072e60"], ["finsight/i2.webp", "cbd4ad0d0e875bcdf50db5e2c2f123f9a97321bc34c6b97f80217aee65789eb8"], ["finsight/i3.webp", "1b9d7e7b13baff0c3ae8de1305a5ca127c5fd281fc2d5e326a92a3e8f33a18c9"], ["finsight/i4.webp", "f7241524fe8750b5e8a05a91e7f167fee2bc30560d440eefb40ca40efe8f2b25"], ["finsight/i5.webp", "000a93cc830099eaacfcc27a96341715ad00685762cfe7856c7b837b109672d3"], ["finsight/i6.webp", "4dd1e1df0727f8c82e5fe6a984ee86529a034f84a4a7fc6b050b37f654d5be85"], ["open.js", "e635d5f1d80efb70c764a072242b0751c95d67e10c2eaeaef83ffec1b70923c7"], ["pen/case.css", "c2d911ef75e0cef11ca0ba0d25a83087628205fae070332c5e091223eb416611"], ["pen/case.html", "b7941664cfeb3d836667e73e83881fd9a973554bd4abf9a33cfe4aabb81334a4"], ["pen/case.js", "4f96b6f72e126211a9a2eff8945d72a75647e6d5185da0d4d3908d170a4be787"], ["pen/i1.webp", "50316859dc53c2f62cfb44628869fd5d634bc37e88ba28f199687ee5874beabd"], ["pen/i10.webp", "d25c8c4fcbeb1e0f7cbe1ee8ff386defc547d798661ccd3262b61c67612d28b1"], ["pen/i11.webp", "ca584bd4b6ba547ce043707c7aeec780b32b5052d73ced761c997d7d6dabffce"], ["pen/i12.webp", "4b743d9323ae4648c9f8fa198d85c5035730e73cb60338889ad41b2db8f7a72d"], ["pen/i13.webp", "3454be7dec439f6807b46658609d9af0ab250dc73ca1c6144967f4f4997a9d86"], ["pen/i2.webp", "4ff21e9b35ddac74fdc6a2f479da02d326557b363553fa4eb73a1e4f3e06e6da"], ["pen/i3.webp", "3a66c80c5af8b6504d9f15a21ed7cbee4a5274ecf7c2c3125fc0760b67956e66"], ["pen/i4.webp", "010375b0481305f0bded57506e39e48dae93b27284c3fd0b5ea81a8e2952eb75"], ["pen/i5.webp", "78a463e20c6ae3d8cd83348719e5beff2c582817d869b9036a3838226bb2a4fd"], ["pen/i6.webp", "cdad4b982067f43d73d654fd0e94b701c8c24626cf6cc6c65566c9cebba79eb4"], ["pen/i7.webp", "f8ac207100eee62db6172f6bdd2af31b8109387e8d42f0f8c8b1ad3c6b844494"], ["pen/i8.webp", "b94f7a1051c774dedcc82554be9b5072c9e40fbe8b5d9065bca69e77f317c3d8"], ["pen/i9.webp", "a6e9a069fd977f90e89a89b3ca7fc7945b5197add10b3c70a383b5f9b0240448"], ["timecrimes/case.css", "a83a9bfc662b6ec702325a929b489ffff5a23d450460d15907b5be139f28e0a3"], ["timecrimes/case.html", "f279fbcebd4a117c7b5c058fdd55ccccafdaa68fafde18323a404c7ab38a4de4"], ["timecrimes/case.js", "5fce2c8f791b35233e8f30feb861d6065b720491f50fdc77e1b218b7f2af2956"], ["timecrimes/i1.webp", "420e0626aa37587a0d598cd97afba97e01946c72cbe753e422fab639e204abb3"], ["timecrimes/i2.webp", "223e783e8f655ee7aa2c72996c335244ae73601f455e2258247669b309a5952b"], ["timecrimes/i3.webp", "603d3c4851430b6ee6c9092e788eb2bc4f339196e8d1fd1dbb21b44976322cf3"], ["timecrimes/i4.webp", "850744bf0967d3dd1f015cb59e6522a0819ab0ee5b299630161a7208ab6fd27d"], ["timecrimes/i5.webp", "f0acfa835fe236d6c359c9be395cb68c90e9815f5f459abbbcf770bb75eab09e"]];
const CASES={timecrimes:'258871357',finsight:'259383185',pen:'259903747'};
const get=u=>new Promise((res,rej)=>https.get(u,r=>{if(r.statusCode!==200){r.resume();return rej(new Error(u+' '+r.statusCode))}const c=[];r.on('data',d=>c.push(d));r.on('end',()=>res(Buffer.concat(c)))}).on('error',rej));
(async()=>{
 const file=process.argv[2]||'src/index.html',out=process.argv[3]||file;
 if(!fs.existsSync(file)){console.log('patch51: no index');return}
 let s=fs.readFileSync(file,'utf8');
 if(s.includes('data-cs="')){console.log('patch51: already applied');return}
 const dir=path.join(path.dirname(file),'cs');
 const local=process.env.CS_LOCAL;
 const got={};
 try{
  for(const [n,h] of FILES){
   const b=local?fs.readFileSync(path.join(local,n)):await get(BASE+n);
   if(crypto.createHash('sha256').update(b).digest('hex')!==h)throw new Error('hash mismatch '+n);
   got[n]=b;
  }
 }catch(e){console.log('patch51: skipped, site unchanged:',e.message);return}
 /* 1. Reality cards: first link -> View details */
 let n=0;
 for(const [id,gid] of Object.entries(CASES)){
  const re=new RegExp('(<div class="rlinks">)<a href="(https://www\\.behance\\.net/gallery/'+gid+'/[^"]*)" rel="noopener noreferrer" target="_blank">View full case study</a>');
  s=s.replace(re,(m,a,url)=>{n++;return a+'<a href="'+url+'" data-cs="'+id+'" data-behance="'+url+'" aria-haspopup="dialog">View details</a>'});
 }
 if(n!==3){console.log('patch51: skipped, found',n,'of 3 cards; site unchanged');return}
 /* 2. Contact close = icon-only circle */
 const X='<svg width="14" height="14" viewBox="0 0 14 14" fill="none" stroke="currentColor" stroke-width="1.6" stroke-linecap="round" aria-hidden="true" focusable="false"><path d="M2 2l10 10M12 2L2 12"/></svg>';
 const b1='<button class="ct-close" type="button" aria-label="Close contact form">Close <span aria-hidden="true">×</span></button>';
 if(s.includes(b1))s=s.replace(b1,'<button class="ct-close" type="button" aria-label="Close">'+X+'</button>');else console.log('patch51: ct-close markup not found');
 const b2='<span class="button-label label-close" aria-hidden="true">Close ×</span>';
 if(s.includes(b2))s=s.replace(b2,'<span class="button-label label-close" aria-hidden="true">'+X+'</span>');else console.log('patch51: header close label not found');
 const css='<style id="cs-patch51">html body .ct-close{width:44px;height:44px;min-width:44px;min-height:44px;padding:0;border-radius:50%;justify-content:center;gap:0}html body .ct-close svg{display:block;flex:none}html body #portfolioContactButton[data-mode=close] .label-close{display:grid;place-items:center}html body #portfolioContactButton[data-mode=close] .label-close svg{display:block}</style>';
 const stub='<script id="cs-patch51-js">(function(){var s=null,V="'+COMMIT.slice(0,8)+'";function ld(c){if(window.__csOpen)return c();if(s){s.addEventListener("load",c);return}s=document.createElement("script");s.src="/cs/open.js?v="+V;s.onload=c;document.head.appendChild(s)}function a(e){return e.target&&e.target.closest&&e.target.closest("a[data-cs]")}document.addEventListener("click",function(e){var l=a(e);if(!l||e.metaKey||e.ctrlKey||e.shiftKey||e.button)return;e.preventDefault();ld(function(){window.__csOpen?window.__csOpen(l.dataset.cs,l):location.href=l.dataset.behance})},false);function pre(e){var l=a(e);if(l)ld(function(){window.__csPrefetch&&window.__csPrefetch(l.dataset.cs)})}document.addEventListener("pointerover",pre,{passive:true});document.addEventListener("focusin",pre);document.addEventListener("touchstart",pre,{passive:true})})();</script>';
 s=s.replace('</head>',css+'</head>').replace(/<\/body>(?![\s\S]*<\/body>)/,stub+'</body>');
 /* write assets */
 for(const [name,b] of Object.entries(got)){
  const p=path.join(dir,name);fs.mkdirSync(path.dirname(p),{recursive:true});
  fs.writeFileSync(p,name==='open.js'?Buffer.from(b.toString('utf8').replace('__V__',COMMIT.slice(0,8))):b);
 }
 fs.writeFileSync(out,s);
 console.log('patch51 ok',s.length,Object.keys(got).length,'files');
})();
