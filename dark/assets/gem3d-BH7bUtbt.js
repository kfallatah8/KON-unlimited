import{h as g,aq as j,ar as L,as as k,ac as H,at as z,W as G,f as D,b as B,P as U,an as M,ae as C,k as S,au as q,av as I,M as A,ah as X,am as Y,q as Z,ai as Q}from"./three.module-DhjEOrhU.js";const y=0,J=1,K=new g,O=new j,_=new L,R=new g,P=new k;class ${constructor(){this.tolerance=-1,this.faces=[],this.newFaces=[],this.assigned=new W,this.unassigned=new W,this.vertices=[]}setFromPoints(e){if(e.length>=4){this.makeEmpty();for(let t=0,n=e.length;t<n;t++)this.vertices.push(new ee(e[t]));this._compute()}return this}setFromObject(e){const t=[];return e.updateMatrixWorld(!0),e.traverse(function(n){const o=n.geometry;if(o!==void 0){const i=o.attributes.position;if(i!==void 0)for(let c=0,s=i.count;c<s;c++){const l=new g;l.fromBufferAttribute(i,c).applyMatrix4(n.matrixWorld),t.push(l)}}}),this.setFromPoints(t)}containsPoint(e){const t=this.faces;for(let n=0,o=t.length;n<o;n++)if(t[n].distanceToPoint(e)>this.tolerance)return!1;return!0}intersectRay(e,t){const n=this.faces;let o=-1/0,i=1/0;for(let c=0,s=n.length;c<s;c++){const l=n[c],a=l.distanceToPoint(e.origin),u=l.normal.dot(e.direction);if(a>0&&u>=0)return null;const d=u!==0?-a/u:0;if(!(d<=0)&&(u>0?i=Math.min(d,i):o=Math.max(d,o),o>i))return null}return o!==-1/0?e.at(o,t):e.at(i,t),t}intersectsRay(e){return this.intersectRay(e,K)!==null}makeEmpty(){return this.faces=[],this.vertices=[],this}_addVertexToFace(e,t){return e.face=t,t.outside===null?this.assigned.append(e):this.assigned.insertBefore(t.outside,e),t.outside=e,this}_removeVertexFromFace(e,t){return e===t.outside&&(e.next!==null&&e.next.face===t?t.outside=e.next:t.outside=null),this.assigned.remove(e),this}_removeAllVerticesFromFace(e){if(e.outside!==null){const t=e.outside;let n=e.outside;for(;n.next!==null&&n.next.face===e;)n=n.next;return this.assigned.removeSubList(t,n),t.prev=n.next=null,e.outside=null,t}}_deleteFaceVertices(e,t){const n=this._removeAllVerticesFromFace(e);if(n!==void 0)if(t===void 0)this.unassigned.appendChain(n);else{let o=n;do{const i=o.next;t.distanceToPoint(o.point)>this.tolerance?this._addVertexToFace(o,t):this.unassigned.append(o),o=i}while(o!==null)}return this}_resolveUnassignedPoints(e){if(this.unassigned.isEmpty()===!1){let t=this.unassigned.first();do{const n=t.next;let o=this.tolerance,i=null;for(let c=0;c<e.length;c++){const s=e[c];if(s.mark===y){const l=s.distanceToPoint(t.point);if(l>o&&(o=l,i=s),o>1e3*this.tolerance)break}}i!==null&&this._addVertexToFace(t,i),t=n}while(t!==null)}return this}_computeExtremes(){const e=new g,t=new g,n=[],o=[];for(let i=0;i<3;i++)n[i]=o[i]=this.vertices[0];e.copy(this.vertices[0].point),t.copy(this.vertices[0].point);for(let i=0,c=this.vertices.length;i<c;i++){const s=this.vertices[i],l=s.point;for(let a=0;a<3;a++)l.getComponent(a)<e.getComponent(a)&&(e.setComponent(a,l.getComponent(a)),n[a]=s);for(let a=0;a<3;a++)l.getComponent(a)>t.getComponent(a)&&(t.setComponent(a,l.getComponent(a)),o[a]=s)}return this.tolerance=3*Number.EPSILON*(Math.max(Math.abs(e.x),Math.abs(t.x))+Math.max(Math.abs(e.y),Math.abs(t.y))+Math.max(Math.abs(e.z),Math.abs(t.z))),{min:n,max:o}}_computeInitialHull(){const e=this.vertices,t=this._computeExtremes(),n=t.min,o=t.max;let i=0,c=0;for(let r=0;r<3;r++){const p=o[r].point.getComponent(r)-n[r].point.getComponent(r);p>i&&(i=p,c=r)}const s=n[c],l=o[c];let a,u;i=0,O.set(s.point,l.point);for(let r=0,p=this.vertices.length;r<p;r++){const h=e[r];if(h!==s&&h!==l){O.closestPointToPoint(h.point,!0,R);const v=R.distanceToSquared(h.point);v>i&&(i=v,a=h)}}i=-1,_.setFromCoplanarPoints(s.point,l.point,a.point);for(let r=0,p=this.vertices.length;r<p;r++){const h=e[r];if(h!==s&&h!==l&&h!==a){const v=Math.abs(_.distanceToPoint(h.point));v>i&&(i=v,u=h)}}const d=[];if(_.distanceToPoint(u.point)<0){d.push(x.create(s,l,a),x.create(u,l,s),x.create(u,a,l),x.create(u,s,a));for(let r=0;r<3;r++){const p=(r+1)%3;d[r+1].getEdge(2).setTwin(d[0].getEdge(p)),d[r+1].getEdge(1).setTwin(d[p+1].getEdge(0))}}else{d.push(x.create(s,a,l),x.create(u,s,l),x.create(u,l,a),x.create(u,a,s));for(let r=0;r<3;r++){const p=(r+1)%3;d[r+1].getEdge(2).setTwin(d[0].getEdge((3-r)%3)),d[r+1].getEdge(0).setTwin(d[p+1].getEdge(1))}}for(let r=0;r<4;r++)this.faces.push(d[r]);for(let r=0,p=e.length;r<p;r++){const h=e[r];if(h!==s&&h!==l&&h!==a&&h!==u){i=this.tolerance;let v=null;for(let b=0;b<4;b++){const T=this.faces[b].distanceToPoint(h.point);T>i&&(i=T,v=this.faces[b])}v!==null&&this._addVertexToFace(h,v)}}return this}_reindexFaces(){const e=[];for(let t=0;t<this.faces.length;t++){const n=this.faces[t];n.mark===y&&e.push(n)}return this.faces=e,this}_nextVertexToAdd(){if(this.assigned.isEmpty()===!1){let e,t=0;const n=this.assigned.first().face;let o=n.outside;do{const i=n.distanceToPoint(o.point);i>t&&(t=i,e=o),o=o.next}while(o!==null&&o.face===n);return e}}_computeHorizon(e,t,n,o){this._deleteFaceVertices(n),n.mark=J;let i;t===null?i=t=n.getEdge(0):i=t.next;do{const c=i.twin,s=c.face;s.mark===y&&(s.distanceToPoint(e)>this.tolerance?this._computeHorizon(e,c,s,o):o.push(i)),i=i.next}while(i!==t);return this}_addAdjoiningFace(e,t){const n=x.create(e,t.tail(),t.head());return this.faces.push(n),n.getEdge(-1).setTwin(t.twin),n.getEdge(0)}_addNewFaces(e,t){this.newFaces=[];let n=null,o=null;for(let i=0;i<t.length;i++){const c=t[i],s=this._addAdjoiningFace(e,c);n===null?n=s:s.next.setTwin(o),this.newFaces.push(s.face),o=s}return n.next.setTwin(o),this}_addVertexToHull(e){const t=[];return this.unassigned.clear(),this._removeVertexFromFace(e,e.face),this._computeHorizon(e.point,null,e.face,t),this._addNewFaces(e,t),this._resolveUnassignedPoints(this.newFaces),this}_cleanup(){return this.assigned.clear(),this.unassigned.clear(),this.newFaces=[],this}_compute(){let e;for(this._computeInitialHull();(e=this._nextVertexToAdd())!==void 0;)this._addVertexToHull(e);return this._reindexFaces(),this._cleanup(),this}}class x{constructor(){this.normal=new g,this.midpoint=new g,this.area=0,this.constant=0,this.outside=null,this.mark=y,this.edge=null}static create(e,t,n){const o=new x,i=new E(e,o),c=new E(t,o),s=new E(n,o);return i.next=s.prev=c,c.next=i.prev=s,s.next=c.prev=i,o.edge=i,o.compute()}getEdge(e){let t=this.edge;for(;e>0;)t=t.next,e--;for(;e<0;)t=t.prev,e++;return t}compute(){const e=this.edge.tail(),t=this.edge.head(),n=this.edge.next.head();return P.set(e.point,t.point,n.point),P.getNormal(this.normal),P.getMidpoint(this.midpoint),this.area=P.getArea(),this.constant=this.normal.dot(this.midpoint),this}distanceToPoint(e){return this.normal.dot(e)-this.constant}}class E{constructor(e,t){this.vertex=e,this.prev=null,this.next=null,this.twin=null,this.face=t}head(){return this.vertex}tail(){return this.prev?this.prev.vertex:null}length(){const e=this.head(),t=this.tail();return t!==null?t.point.distanceTo(e.point):-1}lengthSquared(){const e=this.head(),t=this.tail();return t!==null?t.point.distanceToSquared(e.point):-1}setTwin(e){return this.twin=e,e.twin=this,this}}class ee{constructor(e){this.point=e,this.prev=null,this.next=null,this.face=null}}class W{constructor(){this.head=null,this.tail=null}first(){return this.head}last(){return this.tail}clear(){return this.head=this.tail=null,this}insertBefore(e,t){return t.prev=e.prev,t.next=e,t.prev===null?this.head=t:t.prev.next=t,e.prev=t,this}insertAfter(e,t){return t.prev=e,t.next=e.next,t.next===null?this.tail=t:t.next.prev=t,e.next=t,this}append(e){return this.head===null?this.head=e:this.tail.next=e,e.prev=this.tail,e.next=null,this.tail=e,this}appendChain(e){for(this.head===null?this.head=e:this.tail.next=e,e.prev=this.tail;e.next!==null;)e=e.next;return this.tail=e,this}remove(e){return e.prev===null?this.head=e.next:e.prev.next=e.next,e.next===null?this.tail=e.prev:e.next.prev=e.prev,this}removeSubList(e,t){return e.prev===null?this.head=t.next:e.prev.next=t.next,t.next===null?this.tail=e.prev:t.next.prev=e.prev,this}isEmpty(){return this.head===null}}class te extends H{constructor(e=[]){super();const t=[],n=[],i=new $().setFromPoints(e).faces;for(let c=0;c<i.length;c++){const s=i[c];let l=s.edge;do{const a=l.head().point;t.push(a.x,a.y,a.z),n.push(s.normal.x,s.normal.y,s.normal.z),l=l.next}while(l!==s.edge)}this.setAttribute("position",new z(t,3)),this.setAttribute("normal",new z(n,3))}}function ne(f=.95){const e=[],t=(n,o,i,c=0)=>{for(let s=0;s<n;s++){const l=2*Math.PI*(s+c)/n;e.push(new g(o*Math.cos(l),o*Math.sin(l),i))}};return t(8,.53*f,.3*f),t(8,.78*f,.215*f,.5),t(16,1*f,.035*f),t(16,1*f,-.005*f),t(8,.62*f,-.3*f),e.push(new g(0,0,-.86*f)),e}const ie=`
out vec3 vPos;
out vec3 vNrm;
void main() {
  vPos = position; vNrm = normal;
  gl_Position = projectionMatrix * modelViewMatrix * vec4(position, 1.0);
}`,se=`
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
#define PI 3.14159265
const float IOR = 2.417;
const float DISP = 0.03;

float box(vec3 w, vec3 c, float rx, float ry) {      // soft rectangular light seen in direction c
  vec3 up = abs(c.z) > 0.95 ? vec3(1, 0, 0) : vec3(0, 0, 1);
  vec3 x = normalize(cross(up, c)), y = cross(c, x);
  float d = dot(w, c); if (d <= 0.0) return 0.0;
  vec2 q = vec2(dot(w, x), dot(w, y)) / d;
  return smoothstep(rx, rx * 0.55, abs(q.x)) * smoothstep(ry, ry * 0.8, abs(q.y));
}
vec3 env(vec3 w, bool inner) {
  // dome: only rays that travelled through the stone see it (like the Cycles still)
  vec3 col = inner ? mix(vec3(0.004, 0.008, 0.009), vec3(0.62, 0.70, 0.70), smoothstep(-0.12, 0.62, w.z)) : vec3(0.0);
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
}`,oe=`
precision highp float;
in vec2 vUv;
out vec4 outColor;
void main() { float r = length((vUv - 0.5) * vec2(2.0, 2.0)); outColor = vec4(0.0, 0.0, 0.0, 1.0 - smoothstep(0.62, 1.0, r)); }`,re="out vec2 vUv; void main() { vUv = uv; gl_Position = projectionMatrix * modelViewMatrix * vec4(position, 1.0); }";function ce(f,e){const t=new G({canvas:f,alpha:!0,antialias:!0,premultipliedAlpha:!1,powerPreference:"high-performance"});t.outputColorSpace=D,t.setClearColor(0,0),t.setPixelRatio(1),t.setSize(e.w,e.h,!1);const n=new B,o=e.w/e.h,i=2*Math.atan(18/64),c=2*Math.atan(Math.tan(i/2)/o),s=new U(M.radToDeg(c),o,.1,100);s.up.set(0,0,1),s.position.set(0,-13.5,2.3),s.lookAt(0,0,1.25);const l=()=>{s.updateProjectionMatrix(),s.projectionMatrix.elements[9]+=-.02*2*s.aspect,s.projectionMatrixInverse.copy(s.projectionMatrix).invert()};l();const a=new te(ne(.95)),u=a.getAttribute("position"),d=a.getAttribute("normal"),r=[];for(let m=0;m<u.count;m+=3){const w=new g(d.getX(m),d.getY(m),d.getZ(m)).normalize(),N=new g(u.getX(m),u.getY(m),u.getZ(m)),V=w.dot(N);r.some(F=>Math.abs(F.x-w.x)+Math.abs(F.y-w.y)+Math.abs(F.z-w.z)<.001&&Math.abs(F.w-V)<.001)||r.push(new C(w.x,w.y,w.z,V))}for(;r.length<64;)r.push(new C(0,0,1,1e3));const p=new S({glslVersion:I,vertexShader:ie,fragmentShader:se.replace("BOUNCES",String(e.bounces)),uniforms:{planes:{value:r},count:{value:Math.min(64,r.filter(m=>m.w<100).length)},camObj:{value:new g},toWorld:{value:new q},exposure:{value:.92},glow:{value:0}}}),h=new A(a,p);h.position.set(0,.02,1.45);const v=new X().setFromEuler(new Y(M.degToRad(14),M.degToRad(-6),M.degToRad(11),"ZYX"));h.quaternion.copy(v),n.add(h);const b=new A(new Z(3.4,2.6),new S({glslVersion:I,vertexShader:re,fragmentShader:oe,transparent:!0,depthWrite:!1}));b.position.set(0,1.6,1.42),b.rotation.x=Math.PI/2,b.renderOrder=-1,n.add(b);const T=new Q;return{base:v,setRotation:m=>{h.quaternion.copy(m)},setGlow:m=>{p.uniforms.glow.value=m},render:()=>{h.updateMatrixWorld(),T.copy(h.matrixWorld).invert(),p.uniforms.camObj.value.copy(s.position).applyMatrix4(T),p.uniforms.toWorld.value.setFromMatrix4(h.matrixWorld),t.render(n,s)},resize:(m,w)=>{t.setSize(m,w,!1),s.aspect=m/w,l()},dispose:()=>{a.dispose(),p.dispose(),t.dispose()}}}export{ce as createGem};
