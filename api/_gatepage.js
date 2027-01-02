// The code screen the playbook shows to a device that has not entered the team code yet. Same look as the other KON team links.
export const GATE_PAGE = `<!DOCTYPE html><html lang="ar" dir="rtl"><head><meta charset="utf-8"><meta name="viewport" content="width=device-width,initial-scale=1,viewport-fit=cover"><meta name="robots" content="noindex,nofollow"><meta name="theme-color" content="#03191c"><meta name="apple-mobile-web-app-capable" content="yes"><meta name="apple-mobile-web-app-status-bar-style" content="black-translucent"><meta name="apple-mobile-web-app-title" content="دليل كُن"><link rel="manifest" href="/manifest.webmanifest"><link rel="apple-touch-icon" href="/icons/apple-180.png"><title>دليل كُن</title>
<link rel="preconnect" href="https://fonts.googleapis.com"><link rel="preconnect" href="https://fonts.gstatic.com" crossorigin>
<link href="https://fonts.googleapis.com/css2?family=IBM+Plex+Sans+Arabic:wght@400;500;600&family=Noto+Naskh+Arabic:wght@600;700&family=Instrument+Serif:ital@1&display=swap" rel="stylesheet">
<style>
*{box-sizing:border-box}html,body{height:100%;margin:0}
body{background:#03191c;color:#f2ecdd;font:17px/1.7 "IBM Plex Sans Arabic",-apple-system,system-ui,sans-serif;-webkit-font-smoothing:antialiased;display:grid;place-items:center;min-height:100svh;overflow:hidden;
background-image:radial-gradient(70rem 48rem at 85% -20%,rgba(14,122,112,.32),transparent 62%),radial-gradient(56rem 44rem at -10% 110%,rgba(8,78,76,.42),transparent 60%),radial-gradient(40rem 30rem at 50% 115%,rgba(198,167,105,.08),transparent 60%)}
main{width:min(360px,86vw);text-align:center;animation:in .9s cubic-bezier(.2,.7,.15,1) both}
@keyframes in{from{opacity:0;transform:translateY(14px)}}
@media (prefers-reduced-motion:reduce){main{animation:none}}
.mark{font:700 64px/1 "Noto Naskh Arabic",serif;margin:0 0 6px;background:linear-gradient(180deg,#f1e3bb,#c6a769 60%,#9c8150);-webkit-background-clip:text;background-clip:text;-webkit-text-fill-color:transparent}
.rule{width:64px;height:1px;margin:18px auto 22px;background:linear-gradient(90deg,transparent,#c6a769,transparent)}
h1{font:600 26px/1.5 "Noto Naskh Arabic",serif;margin:0}
p{margin:6px 0 0;color:#a9bdb5;font-size:16px}
form{display:grid;gap:12px}
input,button{font:inherit;min-height:56px;border-radius:14px;text-align:center;width:100%}
input{font-size:24px;letter-spacing:12px;border:1px solid rgba(198,167,105,.36);background:rgba(1,12,14,.55);color:#f2ecdd;outline:none;transition:border-color .2s,box-shadow .2s;direction:ltr}
input:focus{border-color:#c6a769;box-shadow:0 0 0 4px rgba(198,167,105,.14)}
button{font-size:17px;font-weight:600;border:0;cursor:pointer;color:#03191c;background:linear-gradient(180deg,#e6d09c,#c6a769);transition:transform .15s,opacity .2s}
button:active{transform:scale(.985)}button[disabled]{opacity:.6}
#e{color:#e0b878;min-height:1.7em;font-size:15px;margin-top:2px}
footer{position:fixed;bottom:max(18px,env(safe-area-inset-bottom));inset-inline:0;text-align:center;font:italic 15px/1 "Instrument Serif",Georgia,serif;letter-spacing:.06em;color:#7d9b94}
</style></head>
<body><main><div class="mark">كُن</div><h1>دليل كُن</h1><p>للفريق فقط. اكتب رمز الفريق مرة واحدة على هذا الجهاز</p><div class="rule"></div>
<form id="f"><label for="c" style="position:absolute;width:1px;height:1px;overflow:hidden;clip:rect(0 0 0 0)">رمز الفريق</label><input id="c" name="code" inputmode="numeric" pattern="[0-9]*" autocomplete="off" maxlength="12" placeholder="••••" autofocus required><button id="b">ادخل</button><div id="e" role="alert"></div></form></main>
<footer>Any challenge · Any way · Anywhere</footer>
<script>{
const f=document.getElementById("f"),c=document.getElementById("c"),b=document.getElementById("b"),e=document.getElementById("e");
c.addEventListener("input",()=>{e.textContent=""});
f.addEventListener("submit",async ev=>{ev.preventDefault();const code=c.value.trim();if(!code)return;b.disabled=true;b.textContent="لحظة";
try{const r=await fetch("/api/gate",{method:"POST",headers:{"Content-Type":"application/json"},body:JSON.stringify({code})});
if(r.ok){location.replace(location.href);return}
e.textContent=r.status===429?"محاولات كثيرة. جرّب بعد عشر دقايق":r.status===401?"الرمز غير صحيح. جرّب مرة ثانية":"صار خطأ من عندنا. جرّب بعد شوية";c.select()}
catch(x){e.textContent="ما فيه شبكة. تأكد من الاتصال وجرّب مرة ثانية"}
b.disabled=false;b.textContent="ادخل"});
}</script></body></html>`
