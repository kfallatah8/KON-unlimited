// The room itself: a slow sheet of dark satin behind the whole page, lit from one side.
// One small fragment shader drawn at low resolution (the cloth is soft by nature), 30 fps,
// paused when the tab is hidden. Colours come from the theme's CSS variables; the page's
// scroll position slowly re-folds the cloth and warms its light toward gold near the end.

const VERT = 'attribute vec2 p;void main(){gl_Position=vec4(p,0.,1.);}'
const FRAG = `
#extension GL_OES_standard_derivatives : enable
precision highp float;
uniform vec2 uRes; uniform float uT; uniform float uS;
uniform vec3 uBg; uniform vec3 uA; uniform vec3 uHi; uniform vec3 uGold; uniform float uGain;
float hash(vec2 p){p=fract(p*vec2(123.34,456.21));p+=dot(p,p+45.32);return fract(p.x*p.y);}
float noise(vec2 p){vec2 i=floor(p),f=fract(p);f=f*f*(3.-2.*f);
  return mix(mix(hash(i),hash(i+vec2(1,0)),f.x),mix(hash(i+vec2(0,1)),hash(i+vec2(1,1)),f.x),f.y);}
float fbm(vec2 p){float a=.5,s=0.;for(int i=0;i<4;i++){s+=a*noise(p);p=p*2.03+vec2(7.1,3.7);a*=.5;}return s;}
void main(){
  vec2 uv=gl_FragCoord.xy/uRes; vec2 p=(uv-.5)*vec2(uRes.x/uRes.y,1.)*1.35;
  p.y+=uS*.9; float t=uT;
  vec2 q=vec2(fbm(p+vec2(0.,t)),fbm(p+vec2(5.2,-t*.8)));
  vec2 r=vec2(fbm(p+2.6*q+vec2(1.7,9.2)+t*.5),fbm(p+2.6*q+vec2(8.3,2.8)-t*.4));
  // long folds, then the small ripples that ride on them where the cloth gathers
  float h=fbm(p*.9+2.8*r);
  h+=.085*fbm(p*3.4+3.6*r+vec2(2.3,-1.1))*smoothstep(.25,.75,h);
  vec3 n=normalize(vec3(-dFdx(h)*uRes.x*.085,-dFdy(h)*uRes.y*.085,1.));
  vec3 l=normalize(vec3(.55,.62,.56));
  float d=max(dot(n,l),0.);
  vec3 rf=reflect(-l,n);
  // silk has two lights: a broad soft glow and a narrow bright line along each fold
  float sp=pow(max(rf.z,0.),14.)*.55+pow(max(rf.z,0.),70.)*.9;
  // the weave: threads catch the light across the fold, seen only inside the highlight
  vec2 px=gl_FragCoord.xy;
  float weave=.5+.5*sin((px.x+px.y)*1.9)*sin((px.x-px.y)*1.9);
  float warm=smoothstep(.35,.95,uS)*.6+.12*r.x;
  vec3 sheen=mix(uHi,uGold,clamp(warm,0.,1.));
  float shade=d*d*.6+h*.1;
  vec3 c=uBg+uA*shade*uGain+sheen*sp*(.17+.05*weave)*uGain;
  c*=1.-.035*(1.-weave)*d;
  float v=smoothstep(1.25,.25,length((uv-.5)*vec2(1.1,1.)));
  c=mix(uBg*.8,c,v);
  c+=(hash(px+uT)-.5)*.006;
  gl_FragColor=vec4(c,1.);
}`

const rgb = (v: string, fallback: [number, number, number]): [number, number, number] => {
  const m = v.trim().match(/[\d.]+/g)
  return m && m.length >= 3 ? [+m[0] / 255, +m[1] / 255, +m[2] / 255] : fallback.map((x) => x / 255) as [number, number, number]
}

export function startSilk(host: HTMLElement): () => void {
  const reduced = matchMedia('(prefers-reduced-motion: reduce)').matches
  const cv = document.createElement('canvas')
  cv.className = 'silk'
  cv.setAttribute('aria-hidden', 'true')
  const gl = cv.getContext('webgl', { antialias: false, alpha: false, powerPreference: 'low-power' })
  if (!gl || !gl.getExtension('OES_standard_derivatives')) return () => {}
  const sh = (type: number, src: string) => { const s = gl.createShader(type)!; gl.shaderSource(s, src); gl.compileShader(s); return s }
  const pr = gl.createProgram()!
  gl.attachShader(pr, sh(gl.VERTEX_SHADER, VERT)); gl.attachShader(pr, sh(gl.FRAGMENT_SHADER, FRAG)); gl.linkProgram(pr)
  if (!gl.getProgramParameter(pr, gl.LINK_STATUS)) return () => {}
  gl.useProgram(pr)
  gl.bindBuffer(gl.ARRAY_BUFFER, gl.createBuffer())
  gl.bufferData(gl.ARRAY_BUFFER, new Float32Array([-1, -1, 3, -1, -1, 3]), gl.STATIC_DRAW)
  const loc = gl.getAttribLocation(pr, 'p'); gl.enableVertexAttribArray(loc); gl.vertexAttribPointer(loc, 2, gl.FLOAT, false, 0, 0)
  const U = (n: string) => gl.getUniformLocation(pr, n)
  const uRes = U('uRes'), uT = U('uT'), uS = U('uS')

  const colours = () => {
    const cs = getComputedStyle(document.documentElement)
    const teal = document.documentElement.getAttribute('data-theme') !== 'dark'
    gl.uniform3fv(U('uBg'), rgb(cs.getPropertyValue('--bg-rgb'), [6, 9, 9]))
    gl.uniform3fv(U('uA'), rgb(cs.getPropertyValue('--silk-rgb'), [14, 120, 110]))
    gl.uniform3fv(U('uHi'), rgb(cs.getPropertyValue('--hi-rgb'), [116, 232, 216]))
    gl.uniform3fv(U('uGold'), rgb(cs.getPropertyValue('--gold-rgb'), [234, 217, 174]))
    gl.uniform1f(U('uGain'), teal ? 0.62 : 0.5)
  }
  const size = () => {
    // soft cloth needs few pixels: never more than ~0.6 MP, so a wide screen costs no more than a laptop
    const k = Math.min(innerWidth < 820 ? 0.8 : 0.75, Math.sqrt(600000 / (innerWidth * innerHeight)))
    cv.width = Math.max(2, Math.round(innerWidth * k)); cv.height = Math.max(2, Math.round(innerHeight * k))
    gl.viewport(0, 0, cv.width, cv.height); gl.uniform2f(uRes, cv.width, cv.height)
  }
  host.prepend(cv); colours(); size()

  let raf = 0, last = 0, s = 0
  const t0 = performance.now()
  const frame = (now: number) => {
    raf = requestAnimationFrame(frame)
    if (now - last < 33) return
    last = now
    const max = document.documentElement.scrollHeight - innerHeight
    const target = max > 0 ? scrollY / max : 0
    s += (target - s) * 0.06
    gl.uniform1f(uT, reduced ? 3 : (now - t0) * 0.000035 + 3)
    gl.uniform1f(uS, s)
    gl.drawArrays(gl.TRIANGLES, 0, 3)
  }
  const vis = () => { cancelAnimationFrame(raf); if (!document.hidden) raf = requestAnimationFrame(frame) }
  const mo = new MutationObserver(colours)
  mo.observe(document.documentElement, { attributes: true, attributeFilter: ['data-theme'] })
  addEventListener('resize', size); document.addEventListener('visibilitychange', vis)
  raf = requestAnimationFrame(frame)
  requestAnimationFrame(() => cv.classList.add('is-on'))
  return () => { cancelAnimationFrame(raf); mo.disconnect(); removeEventListener('resize', size); document.removeEventListener('visibilitychange', vis); cv.remove() }
}
