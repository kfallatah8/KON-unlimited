window.SITE={key:'kor',brand:'KOR The House',lang:'en',ref:'KOR',maps:'KOR The House Jeddah',
 loc:'KOR The House\\, Abdulmaqsoud Khojah St\\, Ar Rawdah\\, Jeddah',
 pass:['KOR house pass','بطاقة بيت KOR'],bye:['The door is open. Arrive ten minutes early.','الباب مفتوح · احضري قبل الموعد بعشر دقائق'],
 room:[['Mirrors','المرايا'],['Garden side','جهة الحديقة']],unit:{m:['Mat','المكان'],r:['Reformer','الجهاز']},
 times:['08:00','09:30','11:00','17:00','18:30','20:00'],
 rot:['mat','reformer','mat','workshop','reformer','mat','ritual','reformer','mat'],
 classes:[
  {id:'mat',n:['Mat Pilates','مات بيلاتس'],d:['',''],lv:['All levels','كل المستويات'],min:50,cap:10,cols:5,price:120,kind:'m'},
  {id:'reformer',n:['Reformer','ريفورمر'],d:['',''],lv:['All levels','كل المستويات'],min:50,cap:6,cols:3,price:160,kind:'r'},
  {id:'workshop',n:['Community workshop','ورشة المجتمع'],d:['',''],lv:['Open to all','للجميع'],min:90,cap:12,cols:4,price:180,kind:'m'},
  {id:'ritual',n:['Evening ritual','طقس المساء'],d:['',''],lv:['Breath and stretch','تنفس وإطالة'],min:60,cap:10,cols:5,price:140,kind:'m'}],
 packs:[
  {id:'trial',n:['Trial week','أسبوع التجربة'],price:249,per:['3 classes in 7 days','3 حصص في 7 أيام'],f:[['For new members','للعضوات الجدد'],['Any Pilates class','أي حصة بيلاتس']]},
  {id:'ten',n:['Ten classes','عشر حصص'],price:1100,per:['Valid 8 weeks','صالحة 8 أسابيع'],feat:1,f:[['110 SAR per class','110 ريال للحصة'],['Choose your place every time','اختاري مكانك في كل مرة'],['One ritual evening included','أمسية طقوس واحدة مشمولة']]},
  {id:'house',n:['House membership','عضوية البيت'],price:1490,per:['Every month','كل شهر'],f:[['Unlimited Pilates','بيلاتس بلا حدود'],['Workshops at member price','الورش بسعر العضوات'],['Bring a friend once a month','دعوة صديقة مرة في الشهر']]}],
 ready(api){
  document.querySelectorAll('.doors [data-c]').forEach(b=>b.addEventListener('click',()=>api.open({c:b.dataset.c})));
  this.api=api;this.paint()},
 paint(){const api=this.api;if(!api)return;const ar=api.L()==='ar',el=document.getElementById('nextc');let s=null,di=0;
  for(;di<7&&!s;di++){s=api.find(di)[0];if(s)break}
  if(!s){el.textContent='';return}
  const day=di===0?(ar?'اليوم':'Today'):di===1?(ar?'غدا':'Tomorrow'):api.days[di].toLocaleDateString(ar?'ar-SA-u-ca-gregory-nu-latn':'en-GB',{weekday:'long'});
  el.innerHTML=`<b>${s.c.n[ar?1:0]}</b><span>${day} · ${api.t12(s.t)} · ${ar?'باقي '+s.left+' أماكن':s.left+' places left'}</span><button class="btn olive sm">${ar?'احجزي هذه الحصة':'Take a place'}</button>`;
  el.querySelector('button').onclick=()=>api.open({c:s.c.id,di,t:s.t,step:2})}};
