window.SITE={key:'luminate',brand:'Luminate Yoga Gallery',lang:'en',ref:'LYG',maps:'Luminate Yoga Gallery Jeddah',
 loc:'Luminate Yoga Gallery\\, Prince Saud Al Faisal St\\, Ar Rawdah\\, Jeddah',
 pass:['Luminate admission','بطاقة دخول لومينيت'],bye:['Slow down. Arrive ten minutes early and leave your shoes at the door.','على مهلك · احضري قبل الموعد بعشر دقائق واتركي حذاءك عند الباب'],
 room:[['Gallery wall','جدار المعرض'],['Window light','ضوء النافذة']],unit:{m:['Mat','المكان'],c:['Seat','المقعد'],r:['Mat','المكان']},
 times:['07:00','09:00','11:00','17:30','19:00','20:30'],
 rot:['flow','yin','art','flow','yin','workshop','flow','art','yin'],
 classes:[
  {id:'flow',n:['Morning Flow','فلو الصباح'],d:['',''],lv:['All levels','كل المستويات'],min:60,cap:12,cols:4,price:90,kind:'m'},
  {id:'yin',n:['Yin and Restore','ين واستعادة'],d:['',''],lv:['Slow and deep','هادئة وعميقة'],min:75,cap:12,cols:4,price:90,kind:'m'},
  {id:'art',n:["Layla's Art Table",'طاولة ليلى للفن'],d:['',''],lv:['Open to all','للجميع'],min:120,cap:8,cols:4,price:120,kind:'c'},
  {id:'workshop',n:['Watercolor workshop','ورشة الألوان المائية'],d:['',''],lv:['Materials included','المواد مشمولة'],min:180,cap:10,cols:5,price:250,kind:'c'}],
 packs:[
  {id:'first',n:['First visit','الزيارة الأولى'],price:150,per:['2 classes','حصتان'],f:[['For new guests','للضيوف الجدد'],['Any yoga class','أي حصة يوغا']]},
  {id:'eight',n:['Eight classes','ثماني حصص'],price:600,per:['Valid 6 weeks','صالحة 6 أسابيع'],feat:1,f:[['75 SAR per class','75 ريال للحصة'],['One seat at the art table','مقعد واحد على طاولة الفن'],['Choose your mat every time','اختاري مكانك في كل مرة']]},
  {id:'glow',n:['Glow membership','عضوية التوهج'],price:890,per:['Every month','كل شهر'],f:[['Unlimited yoga','يوغا بلا حدود'],['Workshops at member price','الورش بسعر الأعضاء'],['Bring a friend once a month','دعوة صديقة مرة في الشهر']]}],
 ready(api){document.querySelectorAll('[data-c]').forEach(b=>b.addEventListener('click',e=>{e.preventDefault();api.open({c:b.dataset.c})}))}};
