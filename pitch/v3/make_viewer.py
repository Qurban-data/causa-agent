import sys,json
out,n=sys.argv[1],int(sys.argv[2])
html='''<!DOCTYPE html><html lang="az"><head><meta charset="utf-8"><meta name="viewport" content="width=device-width,initial-scale=1">
<title>CAUSA — Pitch</title><style>
*{box-sizing:border-box}html,body{margin:0;height:100%;background:#0E0E0E;font-family:Arial,sans-serif;color:#fff;overflow:hidden}
#st{position:absolute;inset:0 0 44px 0;display:grid;place-items:center}
#fr{position:relative;width:min(100vw,calc((100vh - 60px)*16/9));aspect-ratio:16/9;background:#fff;box-shadow:0 20px 60px rgba(0,0,0,.5)}
#fr img{position:absolute;inset:0;width:100%;height:100%;opacity:0;transition:opacity .35s}#fr img.on{opacity:1}
#vid{position:absolute;left:4.5%;top:23.33%;width:57%;height:57%;background:#000;display:none;border-radius:6px;object-fit:contain}
#bar{position:fixed;left:0;right:0;bottom:0;height:44px;display:flex;align-items:center;justify-content:center;gap:14px;font-size:14px;color:#aaa}
#bar button{background:#222;color:#fff;border:0;border-radius:8px;padding:7px 14px;font-size:14px;cursor:pointer}#bar a{color:#F97316;text-decoration:none}
#prog{position:fixed;left:0;top:0;height:3px;background:#EA580C;transition:width .3s}
</style></head><body><div id="prog"></div><div id="st"><div id="fr">
'''+''.join(f'<img src="slides/{i}.jpg" alt="Slayd {i}" {"class=on" if i==1 else ""}>' for i in range(1,n+1))+'''
<video id="vid" src="demo.mp4" poster="poster.jpg" controls muted playsinline preload="metadata"></video></div></div>
<div id="bar"><button id="pv">←</button><span id="ct">1 / N</span><button id="nx">→</button><button id="fs">⛶ Tam ekran</button><a href="../">Canlı demo →</a></div>
<script>
const im=[...document.querySelectorAll("#fr img")],N=im.length,v=document.getElementById("vid");let i=+(location.hash.slice(1)||1)-1;
function go(k){i=Math.max(0,Math.min(N-1,k));im.forEach((e,j)=>e.classList.toggle("on",j===i));document.getElementById("ct").textContent=(i+1)+" / "+N;
document.getElementById("prog").style.width=((i+1)/N*100)+"%";history.replaceState(null,"","#"+(i+1));
if(i===5){v.style.display="block";v.currentTime=0;v.play().catch(()=>{})}else{v.pause();v.style.display="none"}}
pv.onclick=()=>go(i-1);nx.onclick=()=>go(i+1);fs.onclick=()=>document.fullscreenElement?document.exitFullscreen():document.documentElement.requestFullscreen();
addEventListener("keydown",e=>{if(["ArrowRight","PageDown"," "].includes(e.key)){e.preventDefault();go(i+1)}if(["ArrowLeft","PageUp"].includes(e.key))go(i-1);if(e.key==="f"||e.key==="F")fs.onclick();});
let sx=0;addEventListener("touchstart",e=>sx=e.touches[0].clientX);addEventListener("touchend",e=>{const d=e.changedTouches[0].clientX-sx;if(Math.abs(d)>50)go(i+(d<0?1:-1))});
go(i);
</script></body></html>'''
open(out+'/index.html','w',encoding='utf-8').write(html);print('pitch/index.html',n,'slayd')
