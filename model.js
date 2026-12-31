/* مدار كُن · نموذج تكلفة الفعالية الافتراضية · كل المبالغ بالدولار داخلياً ثم تحوّل للريال */
var KONCOST=(function(){
var FX=3.75;
var P={ // أسعار ديسمبر 2026 · v = متحقق من الموقع الرسمي · e = تقدير يحتاج عرض سعر
 cfStreamMin:0.001,      // v Cloudflare Stream لكل دقيقة مشاهدة
 bunnyME:0.06,           // v bunny.net الشرق الأوسط لكل GB
 vercelGB:0.15,          // v Vercel لكل GB بعد الحصة
 wReq:0.30, wCpu:0.02,   // v Workers لكل مليون طلب ولكل مليون CPU-ms
 kvRead:0.50, qOp:0.40,  // v KV قراءة لكل مليون وQueues لكل مليون عملية
 doReq:0.15, doGBs:12.5, // v Durable Objects
 hIn:0.10, hCache:0.01, hOut:0.50, // v/e Haiku 5.5 لكل مليون توكن (القراءة من الكاش تقدير 10%)
 managedFnPerM:2.0,      // e دوال مُدارة شاملة لكل مليون طلب
 managedRtPerM:1.0,      // e خدمة realtime مُدارة لكل مليون رسالة
 encoderHr:30,           // e مشفّر بث احتياطي مزدوج لكل ساعة
 sttStageHr:2            // e تفريغ صوتي وترجمة لكل مسرح لكل ساعة
};
var S={
 s1:{n:'البداية الواقعية',V:10000,ent:250,rev:60000},
 s2:{n:'نجاح كبير',V:100000,ent:250,rev:180000},
 s3:{n:'المليون في الساعة',V:1000000,ent:5000,rev:600000},
 s4:{n:'ذروة الافتتاح: مليون متزامن',V:3333000,ent:5000,rev:600000,burst:0.25}
};
var D={sess:18,watch:0.7,br:1.5,own:0.10,p2p:0.4,mb:12,req:30,ai:0.10,turns:3,cacheHit:0.4,
 vgb:0.06,reg:0.05,meet:0.02,stages:2,days:3,hpd:6,avg:0.35,crewDay:4500,prodDay:12000,build:150000,events:8,cx:1,dem:1};
function hour(V,i,stack){
 var C=V*i.sess/60, vh=C*i.watch, gb=vh*i.br*0.45, L={};
 if(stack==='hybrid') L.video=gb*i.own*(1-i.p2p)*i.vgb+P.encoderHr;
 else if(stack==='own') L.video=gb*(1-i.p2p)*i.vgb+P.encoderHr;
 else L.video=vh*60*P.cfStreamMin;
 var sgb=V*i.mb/1000;
 L.static=stack==='managed'?sgb*P.vercelGB:0;
 var rq=V*i.req/1e6;
 L.api=stack==='managed'?rq*P.managedFnPerM:rq*P.wReq+rq*4*P.wCpu+V*3/1e6*P.kvRead+V*2/1e6*P.qOp;
 if(stack==='managed') L.rt=C*3600/1e6*P.managedRtPerM;
 else L.rt=(C*120/20+V)/1e6*P.doReq+(C/1000)*3600*0.128/1e6*P.doGBs;
 var turn=(500*P.hIn+1500*P.hCache+250*P.hOut)/1e6;
 L.ai=V*i.ai*i.turns*turn*(1-i.cacheHit)+(C*3/40)*(2500*P.hIn+300*P.hOut)/1e6+i.stages*P.sttStageHr+V*i.reg*0.0005;
 L.obs=V*i.req*0.01/1e6*0.5+5;
 var t=0;for(var k in L)t+=L[k];L.total=t;L.C=C;L.vh=vh;L.gb=gb;L.sgb=sgb;L.rps=V*i.req/3600*5;
 return L;
}
function event(sc,i,stack){
 var s=S[sc],V=s.V,h=hour(V,i,stack),hrs=i.days*i.hpd;
 var varUSD=s.burst? h.total*s.burst + hour(1000000,i,stack).total*(hrs*i.avg) : h.total*hrs*i.avg;
 var test=h.total*0.3*0.5*2+500;
 var ent=(stack==='managed'?Math.max(s.ent,2000):s.ent);
 var techUSD=(varUSD+test+ent)*i.cx;
 var people=(i.crewDay*i.days)*i.cx, prod=i.prodDay*i.days*i.cx;
 var amort=i.build/24*12/i.events;
 var techSAR=techUSD*FX, total=techSAR+people+prod+amort;
 var visits=(s.burst?1000000:V)*hrs*i.avg+(s.burst?V*s.burst:0);
 var reg=visits*i.reg, meet=reg*i.meet, rev=s.rev*i.dem;
 return {s:s,h:h,hrs:hrs,varSAR:varUSD*i.cx*FX,testSAR:test*i.cx*FX,entSAR:ent*i.cx*FX,techSAR:techSAR,people:people,prod:prod,amort:amort,total:total,
  visits:visits,reg:reg,meet:meet,rev:rev,profit:rev-total,
  perK:total/visits*1000,techPerK:techSAR/visits*1000,perReg:total/reg,perMeet:total/meet};
}
return {P:P,S:S,D:D,hour:hour,event:event,FX:FX};
})();
