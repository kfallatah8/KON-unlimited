/* keyframes for every move (side view, y up from floor) */
(function(){
const S={hx:10,hy:8.5,t:180,n:180,a1:[1,0],l1:{t:[40,4],b:'up'}};
const TT={...S,l1:[90,0],f1:20};
const H={hx:10,hy:8.5,t:163,n:140,a1:[-4,-4],l1:[90,0],f1:20};
const Q={hx:25,hy:38,t:172,n:205,flip:1,a1:{t:[-24,1],b:'right'},l1:[-90,0],f1:0};
const P={hx:10,hy:7,t:180,n:180,flip:1,a1:{t:[-28,1],b:'up'},l1:[0,0],f1:-10};
const SL={hx:0,hy:8,t:90,n:90,a1:[0,0],l1:[0,0],f1:90};
const X={hx:0,hy:8,t:90,n:90,a1:{t:[24,16],b:'down'},l1:[12,190],f1:200};
const ST={hx:0,hy:70,t:90,n:90,a1:[-93,-88],l1:[-90,-90],f1:0};
const SD={hx:10,hy:9,t:180,n:172,a2:[178,72],a1:[-6,-3],l1:[0,0],f1:90};
const CL={...SD,l1:[-4,186],l2:[-4,186],f1:180,f2:180};
const KP={hx:-4,hy:14,t:160.7,n:165,flip:1,a1:{t:[-30,3],b:'down'},l1:[-19.3,2],f1:0};
const FP={hx:4,hy:14.6,t:169,n:172,flip:1,a1:{t:[-24,2],b:'down'},l1:[-10.8,-10.8],f1:-80};
const WP=(a)=>{const R=Math.PI/180,ax=22,ay=1;const hip=[ax+71*Math.cos(a*R),ay+71*Math.sin(a*R)];return {hx:hip[0],hy:hip[1],t:a,n:a+6,flip:1,a1:{t:[-37,104],b:'down'},l1:[a+180,a+180],f1:-10}};
window.LeenPoses={
breath:{k:[{...S},{...S,br:1}],tempo:4},
pelvicTilt:{k:[{...S,c:0},{...S,c:-4,hx:11,glow:.35}],tempo:2.6},
bridge:{k:[{...S},{...S,hx:6,hy:34,t:212}],tempo:2.4},
singleLegBridge:{k:[{...S,l1:[42,42]},{...S,hx:6,hy:34,t:212,l1:[32,32]}],tempo:2.2},
toeTaps:{k:[{...TT},{...TT,l1:{t:[40,4],b:'up'},f1:null}],tempo:1.8},
deadBug:{k:[{...TT,a1:[90,90]},{...TT,a1:[90,90],a2:[168,168],l1:[14,14],f1:95},{...TT,a1:[90,90]},{...TT,a1:[168,168],a2:[90,90],l2:[14,14],f2:95}],tempo:1.8},
heelSlide:{k:[{...S},{...S,l1:{t:[74,4],b:'up'},f1:95}],tempo:2.2},
hundred:{k:[{...H},{...H,a1:[5,5]}],tempo:.5},
rollUp:{k:[{...S,l1:[0,0],a1:[178,178],f1:90},{...S,t:128,c:8,n:105,l1:[0,0],a1:[28,28],f1:90},{...SL,t:42,c:10,n:18,a1:[-4,-4]},{...S,t:128,c:8,n:105,l1:[0,0],a1:[28,28],f1:90}],tempo:2},
singleLegStretch:{k:[{...H,l1:[26,26],f1:20,l2:[125,12],a1:{t:[-2,36],b:'down'}},{...H,l2:[26,26],f2:20,l1:[125,12],f1:110,a1:{t:[-2,36],b:'down'}}],tempo:1.1},
legCircles:{k:[{...S,l2:[0,0],f2:90,l1:[84,84]},{...S,l2:[0,0],f2:90,l1:[72,74]},{...S,l2:[0,0],f2:90,l1:[60,60]},{...S,l2:[0,0],f2:90,l1:[72,70]}],tempo:1.1},
hamstring:{k:[{...S,l2:[0,0],f2:90,l1:[76,76],a1:{t:[-4,38],b:'down'}},{...S,l2:[0,0],f2:90,l1:[87,87],a1:{t:[-8,40],b:'down'}}],tempo:3,towel:1},
figure4:{k:[{...S,l1:[72,-30],f1:40},{...S,hx:10,l1:[78,-20],f1:50,l2:{t:[30,30],b:'up'}}],tempo:3},
supineTwist:{k:[{...S,a1:[178,182]},{...S,n:196,a1:[178,182],l1:[26,-40],l2:[30,-38]}],tempo:3},
catCow:{k:[{...Q,c:6,n:168},{...Q,c:-10,n:238}],tempo:2.6},
birdDog:{k:[{...Q},{...Q,a1:[178,178],l2:[0,0],f2:-80},{...Q},{...Q,a2:[178,178],l1:[0,0],f1:-80}],tempo:1.9},
childPose:{k:[{hx:32,hy:16,t:188,n:205,flip:1,c:-6,a1:[180,180],l1:[200,-2],f1:-5},{hx:33,hy:17,t:188,n:205,flip:1,c:-8,br:1,a1:[180,180],l1:[200,-2],f1:-5}],tempo:4},
swanPrep:{k:[{...P},{...P,t:161,n:146,a1:{t:[-26,1],b:'right'}}],tempo:2.4},
swimming:{k:[{...P,t:174,n:166,a1:[168,168],a2:[181,181],l2:[5,5],f2:-10},{...P,t:174,n:166,a2:[168,168],a1:[181,181],l1:[5,5],l2:[0,0]}],tempo:.8},
spineStretch:{k:[{...SL},{...SL,t:42,c:10,n:16,a1:[-6,-6]}],tempo:3},
saw:{k:[{...SL,a1:[0,0],a2:[180,180]},{...SL,t:52,c:7,n:24,a1:[-16,-16],a2:[148,148]}],tempo:2.4},
spineTwist:{k:[{...SL,a1:[0,0],a2:[180,180]},{...SL,n:98,a1:[-28,-28],a2:[152,152]}],tempo:2},
mermaid:{k:[{hx:0,hy:9,t:90,n:90,a1:{t:[24,2],b:'right'},a2:[95,95],l1:[-8,180],f1:180},{hx:0,hy:9,t:62,c:8,n:52,a1:{t:[30,2],b:'right'},a2:[50,22],l1:[-8,180],f1:180},{hx:0,hy:9,t:90,n:90,a1:{t:[24,2],b:'right'},a2:[95,95],l1:[-8,180],f1:180},{hx:0,hy:9,t:116,c:-7,n:126,a2:{t:[-30,2],b:'left'},a1:[128,158],l1:[-8,180],f1:180}],tempo:2.6},
chinTuck:{k:[{...X,n:84},{...X,n:97,t:91}],tempo:2.2},
seatedBreath:{k:[{...X},{...X,br:1}],tempo:4},
pelvicFloor:{k:[{...X,glow:.1},{...X,glow:1}],tempo:3},
rollDown:{k:[{hx:-6,hy:69,t:90,n:90,a1:[-92,-88],l1:{t:[14,1],b:'right'},f1:0},{hx:-6,hy:64,t:-28,c:9,n:-62,a1:{t:[40,6],b:'right'},l1:{t:[14,1],b:'right'},f1:0}],tempo:3,wall:-14},
wallSit:{k:[{hx:-24,hy:64,t:90,n:90,a1:[-90,-90],l1:{t:[12,1],b:'right'},f1:0},{hx:-24,hy:37,t:90,n:90,a1:[0,0],l1:{t:[12,1],b:'right'},f1:0}],tempo:3,wall:-34},
wallBridge:{k:[{...S,l1:{t:[57,32],b:'up'},f1:0},{...S,hx:12,hy:32,t:207,l1:{t:[57,32],b:'up'},f1:0}],tempo:2.4,wall:64},
wallPushup:{k:[WP(100),WP(107)],tempo:1.8,wall:-40},
squat:{k:[{...ST,a1:[0,0]},{hx:-12,hy:42,t:64,n:78,a1:[4,2],l1:{t:[12,1],b:'right'},f1:0}],tempo:2},
calfRaise:{k:[{...ST},{...ST,hy:74.5,f1:-34}],tempo:1.6},
standingLegLift:{k:[{...ST,a1:{t:[-8,78],b:'left'}},{...ST,a1:{t:[-8,78],b:'left'},l1:[-58,-58],f1:30}],tempo:1.8},
armRaise:{k:[{...ST},{...ST,a1:[0,2]},{...ST,a1:[86,88]},{...ST,a1:[0,2]}],tempo:1.4},
plank:{k:[{...FP},{...FP,br:1}],tempo:3},
sidePlank:{k:[{...KP,flip:0,a2:{t:[-30,3],b:'down'},a1:[-40,-40]},{...KP,flip:0,a2:{t:[-30,3],b:'down'},a1:[92,92]}],tempo:2.4},
sideLegLift:{k:[{...SD},{...SD,l1:[24,24],f1:110}],tempo:1.5},
clamshell:{k:[{...CL},{...CL,l1:[24,206],f1:200}],tempo:1.7},
openBook:{k:[{...CL,a1:[-12,-12]},{...CL,n:160,a1:[90,90]},{...CL,n:150,a1:[166,166]},{...CL,n:160,a1:[90,90]}],tempo:2.2},
teaser:{k:[{...H,a1:[10,10]},{hx:8,hy:8.5,t:124,n:116,l1:[50,50],f1:130,a1:[48,48]}],tempo:2.6}
};
})();
