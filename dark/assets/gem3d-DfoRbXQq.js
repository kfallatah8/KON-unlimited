import{h as g,aq as j,ar as B,as as G,ac as U,at as I,W as q,f as X,b as R,P as K,an as y,ae as D,_ as Y,a6 as Z,n as W,R as Q,H as J,k as C,a7 as $,au as S,M as V,av as ee,aw as te,ax as ne,ah as ie,am as se,q as oe,ai as re}from"./three.module-BD-TtOLZ.js";const E=0,ae=1,le=new g,k=new j,z=new B,L=new g,P=new G;class ce{constructor(){this.tolerance=-1,this.faces=[],this.newFaces=[],this.assigned=new N,this.unassigned=new N,this.vertices=[]}setFromPoints(e){if(e.length>=4){this.makeEmpty();for(let t=0,n=e.length;t<n;t++)this.vertices.push(new he(e[t]));this._compute()}return this}setFromObject(e){const t=[];return e.updateMatrixWorld(!0),e.traverse(function(n){const o=n.geometry;if(o!==void 0){const i=o.attributes.position;if(i!==void 0)for(let c=0,s=i.count;c<s;c++){const l=new g;l.fromBufferAttribute(i,c).applyMatrix4(n.matrixWorld),t.push(l)}}}),this.setFromPoints(t)}containsPoint(e){const t=this.faces;for(let n=0,o=t.length;n<o;n++)if(t[n].distanceToPoint(e)>this.tolerance)return!1;return!0}intersectRay(e,t){const n=this.faces;let o=-1/0,i=1/0;for(let c=0,s=n.length;c<s;c++){const l=n[c],a=l.distanceToPoint(e.origin),f=l.normal.dot(e.direction);if(a>0&&f>=0)return null;const p=f!==0?-a/f:0;if(!(p<=0)&&(f>0?i=Math.min(p,i):o=Math.max(p,o),o>i))return null}return o!==-1/0?e.at(o,t):e.at(i,t),t}intersectsRay(e){return this.intersectRay(e,le)!==null}makeEmpty(){return this.faces=[],this.vertices=[],this}_addVertexToFace(e,t){return e.face=t,t.outside===null?this.assigned.append(e):this.assigned.insertBefore(t.outside,e),t.outside=e,this}_removeVertexFromFace(e,t){return e===t.outside&&(e.next!==null&&e.next.face===t?t.outside=e.next:t.outside=null),this.assigned.remove(e),this}_removeAllVerticesFromFace(e){if(e.outside!==null){const t=e.outside;let n=e.outside;for(;n.next!==null&&n.next.face===e;)n=n.next;return this.assigned.removeSubList(t,n),t.prev=n.next=null,e.outside=null,t}}_deleteFaceVertices(e,t){const n=this._removeAllVerticesFromFace(e);if(n!==void 0)if(t===void 0)this.unassigned.appendChain(n);else{let o=n;do{const i=o.next;t.distanceToPoint(o.point)>this.tolerance?this._addVertexToFace(o,t):this.unassigned.append(o),o=i}while(o!==null)}return this}_resolveUnassignedPoints(e){if(this.unassigned.isEmpty()===!1){let t=this.unassigned.first();do{const n=t.next;let o=this.tolerance,i=null;for(let c=0;c<e.length;c++){const s=e[c];if(s.mark===E){const l=s.distanceToPoint(t.point);if(l>o&&(o=l,i=s),o>1e3*this.tolerance)break}}i!==null&&this._addVertexToFace(t,i),t=n}while(t!==null)}return this}_computeExtremes(){const e=new g,t=new g,n=[],o=[];for(let i=0;i<3;i++)n[i]=o[i]=this.vertices[0];e.copy(this.vertices[0].point),t.copy(this.vertices[0].point);for(let i=0,c=this.vertices.length;i<c;i++){const s=this.vertices[i],l=s.point;for(let a=0;a<3;a++)l.getComponent(a)<e.getComponent(a)&&(e.setComponent(a,l.getComponent(a)),n[a]=s);for(let a=0;a<3;a++)l.getComponent(a)>t.getComponent(a)&&(t.setComponent(a,l.getComponent(a)),o[a]=s)}return this.tolerance=3*Number.EPSILON*(Math.max(Math.abs(e.x),Math.abs(t.x))+Math.max(Math.abs(e.y),Math.abs(t.y))+Math.max(Math.abs(e.z),Math.abs(t.z))),{min:n,max:o}}_computeInitialHull(){const e=this.vertices,t=this._computeExtremes(),n=t.min,o=t.max;let i=0,c=0;for(let r=0;r<3;r++){const h=o[r].point.getComponent(r)-n[r].point.getComponent(r);h>i&&(i=h,c=r)}const s=n[c],l=o[c];let a,f;i=0,k.set(s.point,l.point);for(let r=0,h=this.vertices.length;r<h;r++){const u=e[r];if(u!==s&&u!==l){k.closestPointToPoint(u.point,!0,L);const v=L.distanceToSquared(u.point);v>i&&(i=v,a=u)}}i=-1,z.setFromCoplanarPoints(s.point,l.point,a.point);for(let r=0,h=this.vertices.length;r<h;r++){const u=e[r];if(u!==s&&u!==l&&u!==a){const v=Math.abs(z.distanceToPoint(u.point));v>i&&(i=v,f=u)}}const p=[];if(z.distanceToPoint(f.point)<0){p.push(w.create(s,l,a),w.create(f,l,s),w.create(f,a,l),w.create(f,s,a));for(let r=0;r<3;r++){const h=(r+1)%3;p[r+1].getEdge(2).setTwin(p[0].getEdge(h)),p[r+1].getEdge(1).setTwin(p[h+1].getEdge(0))}}else{p.push(w.create(s,a,l),w.create(f,s,l),w.create(f,l,a),w.create(f,a,s));for(let r=0;r<3;r++){const h=(r+1)%3;p[r+1].getEdge(2).setTwin(p[0].getEdge((3-r)%3)),p[r+1].getEdge(0).setTwin(p[h+1].getEdge(1))}}for(let r=0;r<4;r++)this.faces.push(p[r]);for(let r=0,h=e.length;r<h;r++){const u=e[r];if(u!==s&&u!==l&&u!==a&&u!==f){i=this.tolerance;let v=null;for(let b=0;b<4;b++){const T=this.faces[b].distanceToPoint(u.point);T>i&&(i=T,v=this.faces[b])}v!==null&&this._addVertexToFace(u,v)}}return this}_reindexFaces(){const e=[];for(let t=0;t<this.faces.length;t++){const n=this.faces[t];n.mark===E&&e.push(n)}return this.faces=e,this}_nextVertexToAdd(){if(this.assigned.isEmpty()===!1){let e,t=0;const n=this.assigned.first().face;let o=n.outside;do{const i=n.distanceToPoint(o.point);i>t&&(t=i,e=o),o=o.next}while(o!==null&&o.face===n);return e}}_computeHorizon(e,t,n,o){this._deleteFaceVertices(n),n.mark=ae;let i;t===null?i=t=n.getEdge(0):i=t.next;do{const c=i.twin,s=c.face;s.mark===E&&(s.distanceToPoint(e)>this.tolerance?this._computeHorizon(e,c,s,o):o.push(i)),i=i.next}while(i!==t);return this}_addAdjoiningFace(e,t){const n=w.create(e,t.tail(),t.head());return this.faces.push(n),n.getEdge(-1).setTwin(t.twin),n.getEdge(0)}_addNewFaces(e,t){this.newFaces=[];let n=null,o=null;for(let i=0;i<t.length;i++){const c=t[i],s=this._addAdjoiningFace(e,c);n===null?n=s:s.next.setTwin(o),this.newFaces.push(s.face),o=s}return n.next.setTwin(o),this}_addVertexToHull(e){const t=[];return this.unassigned.clear(),this._removeVertexFromFace(e,e.face),this._computeHorizon(e.point,null,e.face,t),this._addNewFaces(e,t),this._resolveUnassignedPoints(this.newFaces),this}_cleanup(){return this.assigned.clear(),this.unassigned.clear(),this.newFaces=[],this}_compute(){let e;for(this._computeInitialHull();(e=this._nextVertexToAdd())!==void 0;)this._addVertexToHull(e);return this._reindexFaces(),this._cleanup(),this}}class w{constructor(){this.normal=new g,this.midpoint=new g,this.area=0,this.constant=0,this.outside=null,this.mark=E,this.edge=null}static create(e,t,n){const o=new w,i=new O(e,o),c=new O(t,o),s=new O(n,o);return i.next=s.prev=c,c.next=i.prev=s,s.next=c.prev=i,o.edge=i,o.compute()}getEdge(e){let t=this.edge;for(;e>0;)t=t.next,e--;for(;e<0;)t=t.prev,e++;return t}compute(){const e=this.edge.tail(),t=this.edge.head(),n=this.edge.next.head();return P.set(e.point,t.point,n.point),P.getNormal(this.normal),P.getMidpoint(this.midpoint),this.area=P.getArea(),this.constant=this.normal.dot(this.midpoint),this}distanceToPoint(e){return this.normal.dot(e)-this.constant}}class O{constructor(e,t){this.vertex=e,this.prev=null,this.next=null,this.twin=null,this.face=t}head(){return this.vertex}tail(){return this.prev?this.prev.vertex:null}length(){const e=this.head(),t=this.tail();return t!==null?t.point.distanceTo(e.point):-1}lengthSquared(){const e=this.head(),t=this.tail();return t!==null?t.point.distanceToSquared(e.point):-1}setTwin(e){return this.twin=e,e.twin=this,this}}class he{constructor(e){this.point=e,this.prev=null,this.next=null,this.face=null}}class N{constructor(){this.head=null,this.tail=null}first(){return this.head}last(){return this.tail}clear(){return this.head=this.tail=null,this}insertBefore(e,t){return t.prev=e.prev,t.next=e,t.prev===null?this.head=t:t.prev.next=t,e.prev=t,this}insertAfter(e,t){return t.prev=e,t.next=e.next,t.next===null?this.tail=t:t.next.prev=t,e.next=t,this}append(e){return this.head===null?this.head=e:this.tail.next=e,e.prev=this.tail,e.next=null,this.tail=e,this}appendChain(e){for(this.head===null?this.head=e:this.tail.next=e,e.prev=this.tail;e.next!==null;)e=e.next;return this.tail=e,this}remove(e){return e.prev===null?this.head=e.next:e.prev.next=e.next,e.next===null?this.tail=e.prev:e.next.prev=e.prev,this}removeSubList(e,t){return e.prev===null?this.head=t.next:e.prev.next=t.next,t.next===null?this.tail=e.prev:t.next.prev=e.prev,this}isEmpty(){return this.head===null}}class ue extends U{constructor(e=[]){super();const t=[],n=[],i=new ce().setFromPoints(e).faces;for(let c=0;c<i.length;c++){const s=i[c];let l=s.edge;do{const a=l.head().point;t.push(a.x,a.y,a.z),n.push(s.normal.x,s.normal.y,s.normal.z),l=l.next}while(l!==s.edge)}this.setAttribute("position",new I(t,3)),this.setAttribute("normal",new I(n,3))}}function de(m=.95){const e=[],t=(n,o,i,c=0)=>{for(let s=0;s<n;s++){const l=2*Math.PI*(s+c)/n;e.push(new g(o*Math.cos(l),o*Math.sin(l),i))}};return t(8,.53*m,.3*m),t(8,.78*m,.215*m,.5),t(16,1*m,.035*m),t(16,1*m,-.005*m),t(8,.62*m,-.3*m),e.push(new g(0,0,-.86*m)),e}const fe=`
out vec3 vPos;
out vec3 vNrm;
void main() {
  vPos = position; vNrm = normal;
  gl_Position = projectionMatrix * modelViewMatrix * vec4(position, 1.0);
}`,H=`
#define PI 3.14159265
float box(vec3 w, vec3 c, float rx, float ry) {      // soft rectangular light seen in direction c
  vec3 up = abs(c.z) > 0.95 ? vec3(1, 0, 0) : vec3(0, 0, 1);
  vec3 x = normalize(cross(up, c)), y = cross(c, x);
  float d = dot(w, c); if (d <= 0.0) return 0.0;
  vec2 q = vec2(dot(w, x), dot(w, y)) / d;
  return smoothstep(rx, rx * 0.55, abs(q.x)) * smoothstep(ry, ry * 0.8, abs(q.y));
}
vec3 lights(vec3 w) {
  vec3 col = vec3(0.0);
  const vec3 WHITE = vec3(1.0, 0.98, 0.95), GOLD = vec3(1.0, 0.86, 0.66), TEAL = vec3(0.45, 1.0, 0.92);
  for (int i = 0; i < 12; i++) {
    float a = 2.0 * PI * float(i) / 12.0 + 0.2;
    float rr = 3.2 + 0.6 * float(i % 2);
    float z = 2.6 + 1.6 * float((i * 5) % 3) / 2.0;
    vec3 c = normalize(vec3(rr * cos(a), rr * sin(a), z - 1.45));
    vec3 tint = (i % 4 == 1) ? GOLD : ((i % 4 == 3) ? TEAL : WHITE);
    col += tint * box(w, c, 0.035, 0.30) * 7.0;
  }
  col += vec3(0.92, 0.95, 1.0) * box(w, normalize(vec3(-4.5, -3.5, 4.55)), 0.16, 0.16) * 3.2;
  col += TEAL * box(w, normalize(vec3(4.8, 4.5, 1.75)), 0.24, 0.24) * 2.4;
  col += TEAL * box(w, normalize(vec3(-4.2, 5.0, 0.95)), 0.17, 0.17) * 2.0;
  col += WHITE * box(w, vec3(0, 0, 1), 0.14, 0.14) * 4.0;
  col += WHITE * box(w, normalize(vec3(0.0, -1.2, 4.55)), 0.04, 0.4) * 5.0;
  return col;
}
`,pe=`
precision highp float;
in vec3 vPos;
in vec3 vNrm;
out vec4 outColor;
uniform vec4 planes[64];
uniform int count;
uniform vec3 camObj;     // camera position in the stone's own space
uniform mat3 toWorld;    // stone space -> world (the studio stays put while the stone turns)
uniform float exposure;
uniform float glow;      // 0..1, a soft breath of light used by the tap
#ifdef BAKED
uniform samplerCube studio;  // round 35: the strip lights baked once into a cube, one fetch instead of 17 lights
#endif
STUDIO_CODE
vec3 env(vec3 w, bool inner) {
  // dome: only rays that travelled through the stone see it (like the Cycles still)
  vec3 col = inner ? mix(vec3(0.004, 0.008, 0.009), vec3(0.62, 0.70, 0.70), smoothstep(-0.12, 0.62, w.z)) : vec3(0.0);
#ifdef BAKED
  return col + texture(studio, w).rgb;
#else
  return col + lights(w);
#endif
}
const float IOR = 2.417;
const float DISP = 0.03;

float fres(float c) { float f0 = 0.172; return f0 + (1.0 - f0) * pow(1.0 - clamp(c, 0.0, 1.0), 5.0); }

void main() {
  vec3 V = normalize(vPos - camObj);
  vec3 N = normalize(vNrm);
  float c0 = dot(-V, N);
  float F = fres(c0);
  vec3 col = F * env(toWorld * reflect(V, N), false) * 1.4;
  vec3 d = refract(V, N, 1.0 / IOR);
  vec3 p = vPos;
  float thr = 1.0 - F;
  for (int k = 0; k < BOUNCES; k++) {
    float tmin = 1e6; vec3 nn = vec3(0.0, 0.0, 1.0);
    for (int i = 0; i < 64; i++) {
      if (i >= count) break;
      vec4 pl = planes[i];
      float dn = dot(d, pl.xyz);
      if (dn > 1e-5) { float t = (pl.w - dot(p, pl.xyz)) / dn; if (t < tmin) { tmin = t; nn = pl.xyz; } }
    }
    p += d * tmin;
    vec3 rg = refract(d, -nn, IOR);
    if (dot(rg, rg) < 1e-6) { d = reflect(d, nn); continue; }
    vec3 rr = refract(d, -nn, IOR - DISP); if (dot(rr, rr) < 1e-6) rr = rg;
    vec3 rb = refract(d, -nn, IOR + DISP); if (dot(rb, rb) < 1e-6) rb = rg;
    float Fi = fres(dot(rg, nn));
    vec3 e = vec3(env(toWorld * rr, true).r, env(toWorld * rg, true).g, env(toWorld * rb, true).b);
    col += thr * (1.0 - Fi) * e;
    thr *= Fi;
    d = reflect(d, nn);
  }
  col += thr * env(toWorld * d, true) * 0.6;
  col *= exposure * (1.0 + glow * 0.6);
  // filmic shoulder, then sRGB
  col = (col * (2.51 * col + 0.03)) / (col * (2.43 * col + 0.59) + 0.14);
  col = pow(clamp(col, 0.0, 1.0), vec3(1.0 / 2.2));
  outColor = vec4(col, 1.0);
}`,me=`
precision highp float;
in vec2 vUv;
out vec4 outColor;
void main() { float r = length((vUv - 0.5) * vec2(2.0, 2.0)); outColor = vec4(0.0, 0.0, 0.0, 1.0 - smoothstep(0.62, 1.0, r)); }`,ve="out vec2 vUv; void main() { vUv = uv; gl_Position = projectionMatrix * modelViewMatrix * vec4(position, 1.0); }";function be(m,e){const t=new q({canvas:m,alpha:!0,antialias:!0,premultipliedAlpha:!1,powerPreference:"high-performance"});t.outputColorSpace=X,t.setClearColor(0,0),t.setPixelRatio(1),t.setSize(e.w,e.h,!1);const n=new R,o=e.w/e.h,i=2*Math.atan(18/64),c=2*Math.atan(Math.tan(i/2)/o),s=new K(y.radToDeg(c),o,.1,100);s.up.set(0,0,1),s.position.set(0,-13.5,2.3),s.lookAt(0,0,1.25);const l=()=>{s.updateProjectionMatrix(),s.projectionMatrix.elements[9]+=-.02*2*s.aspect,s.projectionMatrixInverse.copy(s.projectionMatrix).invert()};l();const a=new ue(de(.95)),f=a.getAttribute("position"),p=a.getAttribute("normal"),r=[];for(let d=0;d<f.count;d+=3){const x=new g(p.getX(d),p.getY(d),p.getZ(d)).normalize(),F=new g(f.getX(d),f.getY(d),f.getZ(d)),M=x.dot(F);r.some(_=>Math.abs(_.x-x.x)+Math.abs(_.y-x.y)+Math.abs(_.z-x.z)<.001&&Math.abs(_.w-M)<.001)||r.push(new D(x.x,x.y,x.z,M))}for(;r.length<64;)r.push(new D(0,0,1,1e3));let h=null;try{const d=t.getContext();if(t.capabilities.isWebGL2&&(t.extensions.has("EXT_color_buffer_float")||t.extensions.has("EXT_color_buffer_half_float"))&&d&&e.cube!==0){h=new Y(e.cube??512,{type:J,format:Q,generateMipmaps:!1,minFilter:W,magFilter:W,colorSpace:Z,depthBuffer:!1});const F=new R,M=new C({glslVersion:S,side:$,depthTest:!1,depthWrite:!1,vertexShader:"out vec3 vDir; void main() { vDir = (modelMatrix * vec4(position, 1.0)).xyz; gl_Position = projectionMatrix * viewMatrix * modelMatrix * vec4(position, 1.0); }",fragmentShader:`precision highp float;
in vec3 vDir;
out vec4 outColor;
`+H+`
void main() { outColor = vec4(lights(normalize(vDir)), 1.0); }`}),_=new V(new ee(10,10,10),M);F.add(_),new te(.1,50,h).update(t,F),_.geometry.dispose(),M.dispose(),d.getError()!==d.NO_ERROR&&(h.dispose(),h=null)}}catch{h==null||h.dispose(),h=null}const u=new C({glslVersion:S,vertexShader:fe,defines:h?{BAKED:""}:{},fragmentShader:pe.replace("BOUNCES",String(e.bounces)).replace("STUDIO_CODE",H),uniforms:{planes:{value:r},count:{value:Math.min(64,r.filter(d=>d.w<100).length)},camObj:{value:new g},toWorld:{value:new ne},exposure:{value:.92},glow:{value:0},studio:{value:(h==null?void 0:h.texture)??null}}}),v=new V(a,u);v.position.set(0,.02,1.45);const b=new ie().setFromEuler(new se(y.degToRad(14),y.degToRad(-6),y.degToRad(11),"ZYX"));v.quaternion.copy(b),n.add(v);const T=new V(new oe(3.4,2.6),new C({glslVersion:S,vertexShader:ve,fragmentShader:me,transparent:!0,depthWrite:!1}));T.position.set(0,1.6,1.42),T.rotation.x=Math.PI/2,T.renderOrder=-1,n.add(T);const A=new re;return{base:b,setRotation:d=>{v.quaternion.copy(d)},setGlow:d=>{u.uniforms.glow.value=d},render:()=>{v.updateMatrixWorld(),A.copy(v.matrixWorld).invert(),u.uniforms.camObj.value.copy(s.position).applyMatrix4(A),u.uniforms.toWorld.value.setFromMatrix4(v.matrixWorld),t.render(n,s)},resize:(d,x)=>{t.setSize(d,x,!1),s.aspect=d/x,l()},dispose:()=>{a.dispose(),u.dispose(),h==null||h.dispose(),t.dispose()},baked:!!h}}export{be as createGem};
