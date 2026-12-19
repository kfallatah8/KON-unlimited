import{r as Ce,j as Pe}from"./index-Bgpge3Vu.js";import{M as de,O as St,ac as it,at as nt,k as ze,ay as Oe,g as Ye,r as st,H as at,Q as De,i as wt,C as gt,az as Pt,e as Tt,aA as bt,aB as _t,aC as Ct,aD as Et,A as yt,aE as Dt,aF as Rt,aG as Nt,h as ee,t as Mt,aH as Je,ai as Qe,a2 as At,aI as Ge,aJ as He,aK as rt,aL as lt,aM as kt,$ as Ut,a0 as It,a1 as zt,a3 as ct,R as Ot,U as Lt,av as Xe,aN as Ue,aO as Te,aP as Ft,aQ as Vt,aR as jt,S as Bt,v as Gt,q as ht,P as Ht,aS as ft,aT as dt,aU as je,aV as ut,I as Wt,W as $t,aW as Zt}from"./three.module-BD-TtOLZ.js";import{s as qt,c as pt,e as Qt,a as Xt,r as et,b as Ee,l as mt,O as Kt}from"./studio-CUaKmUF5.js";class Le{constructor(){this.isPass=!0,this.enabled=!0,this.needsSwap=!0,this.clear=!1,this.renderToScreen=!1}setSize(){}render(){console.error("THREE.Pass: .render() must be implemented in derived pass.")}dispose(){}}const Yt=new St(-1,1,1,-1,0,1);class Jt extends it{constructor(){super(),this.setAttribute("position",new nt([-1,3,0,-1,-1,0,3,-1,0],3)),this.setAttribute("uv",new nt([0,2,0,0,2,0],2))}}const ei=new Jt;class ot{constructor(e){this._mesh=new de(ei,e)}dispose(){this._mesh.geometry.dispose()}render(e){e.render(this._mesh,Yt)}get material(){return this._mesh.material}set material(e){this._mesh.material=e}}const Ke={name:"CopyShader",uniforms:{tDiffuse:{value:null},opacity:{value:1}},vertexShader:`

		varying vec2 vUv;

		void main() {

			vUv = uv;
			gl_Position = projectionMatrix * modelViewMatrix * vec4( position, 1.0 );

		}`,fragmentShader:`

		uniform float opacity;

		uniform sampler2D tDiffuse;

		varying vec2 vUv;

		void main() {

			vec4 texel = texture2D( tDiffuse, vUv );
			gl_FragColor = opacity * texel;


		}`};class ti extends Le{constructor(e,i="tDiffuse"){super(),this.textureID=i,this.uniforms=null,this.material=null,e instanceof ze?(this.uniforms=e.uniforms,this.material=e):e&&(this.uniforms=Oe.clone(e.uniforms),this.material=new ze({name:e.name!==void 0?e.name:"unspecified",defines:Object.assign({},e.defines),uniforms:this.uniforms,vertexShader:e.vertexShader,fragmentShader:e.fragmentShader})),this._fsQuad=new ot(this.material)}render(e,i,r){this.uniforms[this.textureID]&&(this.uniforms[this.textureID].value=r.texture),this._fsQuad.material=this.material,this.renderToScreen?(e.setRenderTarget(null),this._fsQuad.render(e)):(e.setRenderTarget(i),this.clear&&e.clear(e.autoClearColor,e.autoClearDepth,e.autoClearStencil),this._fsQuad.render(e))}dispose(){this.material.dispose(),this._fsQuad.dispose()}}class vt extends Le{constructor(e,i){super(),this.scene=e,this.camera=i,this.clear=!0,this.needsSwap=!1,this.inverse=!1}render(e,i,r){const n=e.getContext(),s=e.state;s.buffers.color.setMask(!1),s.buffers.depth.setMask(!1),s.buffers.color.setLocked(!0),s.buffers.depth.setLocked(!0);let l,c;this.inverse?(l=0,c=1):(l=1,c=0),s.buffers.stencil.setTest(!0),s.buffers.stencil.setOp(n.REPLACE,n.REPLACE,n.REPLACE),s.buffers.stencil.setFunc(n.ALWAYS,l,4294967295),s.buffers.stencil.setClear(c),s.buffers.stencil.setLocked(!0),e.setRenderTarget(r),this.clear&&e.clear(),e.render(this.scene,this.camera),e.setRenderTarget(i),this.clear&&e.clear(),e.render(this.scene,this.camera),s.buffers.color.setLocked(!1),s.buffers.depth.setLocked(!1),s.buffers.color.setMask(!0),s.buffers.depth.setMask(!0),s.buffers.stencil.setLocked(!1),s.buffers.stencil.setFunc(n.EQUAL,1,4294967295),s.buffers.stencil.setOp(n.KEEP,n.KEEP,n.KEEP),s.buffers.stencil.setLocked(!0)}}class ii extends Le{constructor(){super(),this.needsSwap=!1}render(e){e.state.buffers.stencil.setLocked(!1),e.state.buffers.stencil.setTest(!1)}}class si{constructor(e,i){if(this.renderer=e,this._pixelRatio=e.getPixelRatio(),i===void 0){const r=e.getSize(new Ye);this._width=r.width,this._height=r.height,i=new st(this._width*this._pixelRatio,this._height*this._pixelRatio,{type:at}),i.texture.name="EffectComposer.rt1"}else this._width=i.width,this._height=i.height;this.renderTarget1=i,this.renderTarget2=i.clone(),this.renderTarget2.texture.name="EffectComposer.rt2",this.writeBuffer=this.renderTarget1,this.readBuffer=this.renderTarget2,this.renderToScreen=!0,this.passes=[],this.copyPass=new ti(Ke),this.copyPass.material.blending=De,this.clock=new wt}swapBuffers(){const e=this.readBuffer;this.readBuffer=this.writeBuffer,this.writeBuffer=e}addPass(e){this.passes.push(e),e.setSize(this._width*this._pixelRatio,this._height*this._pixelRatio)}insertPass(e,i){this.passes.splice(i,0,e),e.setSize(this._width*this._pixelRatio,this._height*this._pixelRatio)}removePass(e){const i=this.passes.indexOf(e);i!==-1&&this.passes.splice(i,1)}isLastEnabledPass(e){for(let i=e+1;i<this.passes.length;i++)if(this.passes[i].enabled)return!1;return!0}render(e){e===void 0&&(e=this.clock.getDelta());const i=this.renderer.getRenderTarget();let r=!1;for(let n=0,s=this.passes.length;n<s;n++){const l=this.passes[n];if(l.enabled!==!1){if(l.renderToScreen=this.renderToScreen&&this.isLastEnabledPass(n),l.render(this.renderer,this.writeBuffer,this.readBuffer,e,r),l.needsSwap){if(r){const c=this.renderer.getContext(),m=this.renderer.state.buffers.stencil;m.setFunc(c.NOTEQUAL,1,4294967295),this.copyPass.render(this.renderer,this.writeBuffer,this.readBuffer,e),m.setFunc(c.EQUAL,1,4294967295)}this.swapBuffers()}vt!==void 0&&(l instanceof vt?r=!0:l instanceof ii&&(r=!1))}}this.renderer.setRenderTarget(i)}reset(e){if(e===void 0){const i=this.renderer.getSize(new Ye);this._pixelRatio=this.renderer.getPixelRatio(),this._width=i.width,this._height=i.height,e=this.renderTarget1.clone(),e.setSize(this._width*this._pixelRatio,this._height*this._pixelRatio)}this.renderTarget1.dispose(),this.renderTarget2.dispose(),this.renderTarget1=e,this.renderTarget2=e.clone(),this.writeBuffer=this.renderTarget1,this.readBuffer=this.renderTarget2}setSize(e,i){this._width=e,this._height=i;const r=this._width*this._pixelRatio,n=this._height*this._pixelRatio;this.renderTarget1.setSize(r,n),this.renderTarget2.setSize(r,n);for(let s=0;s<this.passes.length;s++)this.passes[s].setSize(r,n)}setPixelRatio(e){this._pixelRatio=e,this.setSize(this._width,this._height)}dispose(){this.renderTarget1.dispose(),this.renderTarget2.dispose(),this.copyPass.dispose()}}class ai extends Le{constructor(e,i,r=null,n=null,s=null){super(),this.scene=e,this.camera=i,this.overrideMaterial=r,this.clearColor=n,this.clearAlpha=s,this.clear=!0,this.clearDepth=!1,this.needsSwap=!1,this._oldClearColor=new gt}render(e,i,r){const n=e.autoClear;e.autoClear=!1;let s,l;this.overrideMaterial!==null&&(l=this.scene.overrideMaterial,this.scene.overrideMaterial=this.overrideMaterial),this.clearColor!==null&&(e.getClearColor(this._oldClearColor),e.setClearColor(this.clearColor,e.getClearAlpha())),this.clearAlpha!==null&&(s=e.getClearAlpha(),e.setClearAlpha(this.clearAlpha)),this.clearDepth==!0&&e.clearDepth(),e.setRenderTarget(this.renderToScreen?null:r),this.clear===!0&&e.clear(e.autoClearColor,e.autoClearDepth,e.autoClearStencil),e.render(this.scene,this.camera),this.clearColor!==null&&e.setClearColor(this._oldClearColor),this.clearAlpha!==null&&e.setClearAlpha(s),this.overrideMaterial!==null&&(this.scene.overrideMaterial=l),e.autoClear=n}}const We={name:"OutputShader",uniforms:{tDiffuse:{value:null},toneMappingExposure:{value:1}},vertexShader:`
		precision highp float;

		uniform mat4 modelViewMatrix;
		uniform mat4 projectionMatrix;

		attribute vec3 position;
		attribute vec2 uv;

		varying vec2 vUv;

		void main() {

			vUv = uv;
			gl_Position = projectionMatrix * modelViewMatrix * vec4( position, 1.0 );

		}`,fragmentShader:`

		precision highp float;

		uniform sampler2D tDiffuse;

		#include <tonemapping_pars_fragment>
		#include <colorspace_pars_fragment>

		varying vec2 vUv;

		void main() {

			gl_FragColor = texture2D( tDiffuse, vUv );

			// tone mapping

			#ifdef LINEAR_TONE_MAPPING

				gl_FragColor.rgb = LinearToneMapping( gl_FragColor.rgb );

			#elif defined( REINHARD_TONE_MAPPING )

				gl_FragColor.rgb = ReinhardToneMapping( gl_FragColor.rgb );

			#elif defined( CINEON_TONE_MAPPING )

				gl_FragColor.rgb = CineonToneMapping( gl_FragColor.rgb );

			#elif defined( ACES_FILMIC_TONE_MAPPING )

				gl_FragColor.rgb = ACESFilmicToneMapping( gl_FragColor.rgb );

			#elif defined( AGX_TONE_MAPPING )

				gl_FragColor.rgb = AgXToneMapping( gl_FragColor.rgb );

			#elif defined( NEUTRAL_TONE_MAPPING )

				gl_FragColor.rgb = NeutralToneMapping( gl_FragColor.rgb );

			#elif defined( CUSTOM_TONE_MAPPING )

				gl_FragColor.rgb = CustomToneMapping( gl_FragColor.rgb );

			#endif

			// color space

			#ifdef SRGB_TRANSFER

				gl_FragColor = sRGBTransferOETF( gl_FragColor );

			#endif

		}`};class oi extends Le{constructor(){super(),this.uniforms=Oe.clone(We.uniforms),this.material=new Pt({name:We.name,uniforms:this.uniforms,vertexShader:We.vertexShader,fragmentShader:We.fragmentShader}),this._fsQuad=new ot(this.material),this._outputColorSpace=null,this._toneMapping=null}render(e,i,r){this.uniforms.tDiffuse.value=r.texture,this.uniforms.toneMappingExposure.value=e.toneMappingExposure,(this._outputColorSpace!==e.outputColorSpace||this._toneMapping!==e.toneMapping)&&(this._outputColorSpace=e.outputColorSpace,this._toneMapping=e.toneMapping,this.material.defines={},Tt.getTransfer(this._outputColorSpace)===bt&&(this.material.defines.SRGB_TRANSFER=""),this._toneMapping===_t?this.material.defines.LINEAR_TONE_MAPPING="":this._toneMapping===Ct?this.material.defines.REINHARD_TONE_MAPPING="":this._toneMapping===Et?this.material.defines.CINEON_TONE_MAPPING="":this._toneMapping===yt?this.material.defines.ACES_FILMIC_TONE_MAPPING="":this._toneMapping===Dt?this.material.defines.AGX_TONE_MAPPING="":this._toneMapping===Rt?this.material.defines.NEUTRAL_TONE_MAPPING="":this._toneMapping===Nt&&(this.material.defines.CUSTOM_TONE_MAPPING=""),this.material.needsUpdate=!0),this.renderToScreen===!0?(e.setRenderTarget(null),this._fsQuad.render(e)):(e.setRenderTarget(i),this.clear&&e.clear(e.autoClearColor,e.autoClearDepth,e.autoClearStencil),this._fsQuad.render(e))}dispose(){this.material.dispose(),this._fsQuad.dispose()}}const $e={defines:{PERSPECTIVE_CAMERA:1,SAMPLES:16,NORMAL_VECTOR_TYPE:1,DEPTH_SWIZZLING:"x",SCREEN_SPACE_RADIUS:0,SCREEN_SPACE_RADIUS_SCALE:100,SCENE_CLIP_BOX:0},uniforms:{tNormal:{value:null},tDepth:{value:null},tNoise:{value:null},resolution:{value:new Ye},cameraNear:{value:null},cameraFar:{value:null},cameraProjectionMatrix:{value:new Qe},cameraProjectionMatrixInverse:{value:new Qe},cameraWorldMatrix:{value:new Qe},radius:{value:.25},distanceExponent:{value:1},thickness:{value:1},distanceFallOff:{value:1},scale:{value:1},sceneBoxMin:{value:new ee(-1,-1,-1)},sceneBoxMax:{value:new ee(1,1,1)}},vertexShader:`

		varying vec2 vUv;

		void main() {
			vUv = uv;
			gl_Position = projectionMatrix * modelViewMatrix * vec4( position, 1.0 );
		}`,fragmentShader:`
		varying vec2 vUv;
		uniform highp sampler2D tNormal;
		uniform highp sampler2D tDepth;
		uniform sampler2D tNoise;
		uniform vec2 resolution;
		uniform float cameraNear;
		uniform float cameraFar;
		uniform mat4 cameraProjectionMatrix;
		uniform mat4 cameraProjectionMatrixInverse;
		uniform mat4 cameraWorldMatrix;
		uniform float radius;
		uniform float distanceExponent;
		uniform float thickness;
		uniform float distanceFallOff;
		uniform float scale;
		#if SCENE_CLIP_BOX == 1
			uniform vec3 sceneBoxMin;
			uniform vec3 sceneBoxMax;
		#endif

		#include <common>
		#include <packing>

		#ifndef FRAGMENT_OUTPUT
		#define FRAGMENT_OUTPUT vec4(vec3(ao), 1.)
		#endif

		vec3 getViewPosition(const in vec2 screenPosition, const in float depth) {
			vec4 clipSpacePosition = vec4(vec3(screenPosition, depth) * 2.0 - 1.0, 1.0);
			vec4 viewSpacePosition = cameraProjectionMatrixInverse * clipSpacePosition;
			return viewSpacePosition.xyz / viewSpacePosition.w;
		}

		float getDepth(const vec2 uv) {
			return textureLod(tDepth, uv.xy, 0.0).DEPTH_SWIZZLING;
		}

		float fetchDepth(const ivec2 uv) {
			return texelFetch(tDepth, uv.xy, 0).DEPTH_SWIZZLING;
		}

		float getViewZ(const in float depth) {
			#if PERSPECTIVE_CAMERA == 1
				return perspectiveDepthToViewZ(depth, cameraNear, cameraFar);
			#else
				return orthographicDepthToViewZ(depth, cameraNear, cameraFar);
			#endif
		}

		vec3 computeNormalFromDepth(const vec2 uv) {
			vec2 size = vec2(textureSize(tDepth, 0));
			ivec2 p = ivec2(uv * size);
			float c0 = fetchDepth(p);
			float l2 = fetchDepth(p - ivec2(2, 0));
			float l1 = fetchDepth(p - ivec2(1, 0));
			float r1 = fetchDepth(p + ivec2(1, 0));
			float r2 = fetchDepth(p + ivec2(2, 0));
			float b2 = fetchDepth(p - ivec2(0, 2));
			float b1 = fetchDepth(p - ivec2(0, 1));
			float t1 = fetchDepth(p + ivec2(0, 1));
			float t2 = fetchDepth(p + ivec2(0, 2));
			float dl = abs((2.0 * l1 - l2) - c0);
			float dr = abs((2.0 * r1 - r2) - c0);
			float db = abs((2.0 * b1 - b2) - c0);
			float dt = abs((2.0 * t1 - t2) - c0);
			vec3 ce = getViewPosition(uv, c0).xyz;
			vec3 dpdx = (dl < dr) ? ce - getViewPosition((uv - vec2(1.0 / size.x, 0.0)), l1).xyz : -ce + getViewPosition((uv + vec2(1.0 / size.x, 0.0)), r1).xyz;
			vec3 dpdy = (db < dt) ? ce - getViewPosition((uv - vec2(0.0, 1.0 / size.y)), b1).xyz : -ce + getViewPosition((uv + vec2(0.0, 1.0 / size.y)), t1).xyz;
			return normalize(cross(dpdx, dpdy));
		}

		vec3 getViewNormal(const vec2 uv) {
			#if NORMAL_VECTOR_TYPE == 2
				return normalize(textureLod(tNormal, uv, 0.).rgb);
			#elif NORMAL_VECTOR_TYPE == 1
				return unpackRGBToNormal(textureLod(tNormal, uv, 0.).rgb);
			#else
				return computeNormalFromDepth(uv);
			#endif
		}

		vec3 getSceneUvAndDepth(vec3 sampleViewPos) {
			vec4 sampleClipPos = cameraProjectionMatrix * vec4(sampleViewPos, 1.);
			vec2 sampleUv = sampleClipPos.xy / sampleClipPos.w * 0.5 + 0.5;
			float sampleSceneDepth = getDepth(sampleUv);
			return vec3(sampleUv, sampleSceneDepth);
		}

		void main() {
			float depth = getDepth(vUv.xy);
			if (depth >= 1.0) {
				discard;
				return;
			}
			vec3 viewPos = getViewPosition(vUv, depth);
			vec3 viewNormal = getViewNormal(vUv);

			float radiusToUse = radius;
			float distanceFalloffToUse = thickness;
			#if SCREEN_SPACE_RADIUS == 1
				float radiusScale = getViewPosition(vec2(0.5 + float(SCREEN_SPACE_RADIUS_SCALE) / resolution.x, 0.0), depth).x;
				radiusToUse *= radiusScale;
				distanceFalloffToUse *= radiusScale;
			#endif

			#if SCENE_CLIP_BOX == 1
				vec3 worldPos = (cameraWorldMatrix * vec4(viewPos, 1.0)).xyz;
				float boxDistance = length(max(vec3(0.0), max(sceneBoxMin - worldPos, worldPos - sceneBoxMax)));
				if (boxDistance > radiusToUse) {
					discard;
					return;
				}
			#endif

			vec2 noiseResolution = vec2(textureSize(tNoise, 0));
			vec2 noiseUv = vUv * resolution / noiseResolution;
			vec4 noiseTexel = textureLod(tNoise, noiseUv, 0.0);
			vec3 randomVec = noiseTexel.xyz * 2.0 - 1.0;
			vec3 tangent = normalize(vec3(randomVec.xy, 0.));
			vec3 bitangent = vec3(-tangent.y, tangent.x, 0.);
			mat3 kernelMatrix = mat3(tangent, bitangent, vec3(0., 0., 1.));

			const int DIRECTIONS = SAMPLES < 30 ? 3 : 5;
			const int STEPS = (SAMPLES + DIRECTIONS - 1) / DIRECTIONS;
			float ao = 0.0;
			for (int i = 0; i < DIRECTIONS; ++i) {

				float angle = float(i) / float(DIRECTIONS) * PI;
				vec4 sampleDir = vec4(cos(angle), sin(angle), 0., 0.5 + 0.5 * noiseTexel.w);
				sampleDir.xyz = normalize(kernelMatrix * sampleDir.xyz);

				vec3 viewDir = normalize(-viewPos.xyz);
				vec3 sliceBitangent = normalize(cross(sampleDir.xyz, viewDir));
				vec3 sliceTangent = cross(sliceBitangent, viewDir);
				vec3 normalInSlice = normalize(viewNormal - sliceBitangent * dot(viewNormal, sliceBitangent));

				vec3 tangentToNormalInSlice = cross(normalInSlice, sliceBitangent);
				vec2 cosHorizons = vec2(dot(viewDir, tangentToNormalInSlice), dot(viewDir, -tangentToNormalInSlice));

				for (int j = 0; j < STEPS; ++j) {
					vec3 sampleViewOffset = sampleDir.xyz * radiusToUse * sampleDir.w * pow(float(j + 1) / float(STEPS), distanceExponent);

					vec3 sampleSceneUvDepth = getSceneUvAndDepth(viewPos + sampleViewOffset);
					vec3 sampleSceneViewPos = getViewPosition(sampleSceneUvDepth.xy, sampleSceneUvDepth.z);
					vec3 viewDelta = sampleSceneViewPos - viewPos;
					if (abs(viewDelta.z) < thickness) {
						float sampleCosHorizon = dot(viewDir, normalize(viewDelta));
						cosHorizons.x += max(0., (sampleCosHorizon - cosHorizons.x) * mix(1., 2. / float(j + 2), distanceFallOff));
					}

					sampleSceneUvDepth = getSceneUvAndDepth(viewPos - sampleViewOffset);
					sampleSceneViewPos = getViewPosition(sampleSceneUvDepth.xy, sampleSceneUvDepth.z);
					viewDelta = sampleSceneViewPos - viewPos;
					if (abs(viewDelta.z) < thickness) {
						float sampleCosHorizon = dot(viewDir, normalize(viewDelta));
						cosHorizons.y += max(0., (sampleCosHorizon - cosHorizons.y) * mix(1., 2. / float(j + 2), distanceFallOff));
					}
				}

				vec2 sinHorizons = sqrt(1. - cosHorizons * cosHorizons);
				float nx = dot(normalInSlice, sliceTangent);
				float ny = dot(normalInSlice, viewDir);
				float nxb = 1. / 2. * (acos(cosHorizons.y) - acos(cosHorizons.x) + sinHorizons.x * cosHorizons.x - sinHorizons.y * cosHorizons.y);
				float nyb = 1. / 2. * (2. - cosHorizons.x * cosHorizons.x - cosHorizons.y * cosHorizons.y);
				float occlusion = nx * nxb + ny * nyb;
				ao += occlusion;
			}

			ao = clamp(ao / float(DIRECTIONS), 0., 1.);
		#if SCENE_CLIP_BOX == 1
			ao = mix(ao, 1., smoothstep(0., radiusToUse, boxDistance));
		#endif
			ao = pow(ao, scale);

			gl_FragColor = FRAGMENT_OUTPUT;
		}`},Ze={defines:{PERSPECTIVE_CAMERA:1},uniforms:{tDepth:{value:null},cameraNear:{value:null},cameraFar:{value:null}},vertexShader:`
		varying vec2 vUv;

		void main() {
			vUv = uv;
			gl_Position = projectionMatrix * modelViewMatrix * vec4( position, 1.0 );
		}`,fragmentShader:`
		uniform sampler2D tDepth;
		uniform float cameraNear;
		uniform float cameraFar;
		varying vec2 vUv;

		#include <packing>

		float getLinearDepth( const in vec2 screenPosition ) {
			#if PERSPECTIVE_CAMERA == 1
				float fragCoordZ = texture2D( tDepth, screenPosition ).x;
				float viewZ = perspectiveDepthToViewZ( fragCoordZ, cameraNear, cameraFar );
				return viewZToOrthographicDepth( viewZ, cameraNear, cameraFar );
			#else
				return texture2D( tDepth, screenPosition ).x;
			#endif
		}

		void main() {
			float depth = getLinearDepth( vUv );
			gl_FragColor = vec4( vec3( 1.0 - depth ), 1.0 );

		}`},tt={uniforms:{tDiffuse:{value:null},intensity:{value:1}},vertexShader:`
		varying vec2 vUv;

		void main() {
			vUv = uv;
			gl_Position = projectionMatrix * modelViewMatrix * vec4( position, 1.0 );
		}`,fragmentShader:`
		uniform float intensity;
		uniform sampler2D tDiffuse;
		varying vec2 vUv;

		void main() {
			vec4 texel = texture2D( tDiffuse, vUv );
			gl_FragColor = vec4(mix(vec3(1.), texel.rgb, intensity), texel.a);
		}`};function ni(p=5){const e=Math.floor(p)%2===0?Math.floor(p)+1:Math.floor(p),i=ri(e),r=i.length,n=new Uint8Array(r*4);for(let l=0;l<r;++l){const c=i[l],m=2*Math.PI*c/r,v=new ee(Math.cos(m),Math.sin(m),0).normalize();n[l*4]=(v.x*.5+.5)*255,n[l*4+1]=(v.y*.5+.5)*255,n[l*4+2]=127,n[l*4+3]=255}const s=new Mt(n,e,e);return s.wrapS=Je,s.wrapT=Je,s.needsUpdate=!0,s}function ri(p){const e=Math.floor(p)%2===0?Math.floor(p)+1:Math.floor(p),i=e*e,r=Array(i).fill(0);let n=Math.floor(e/2),s=e-1;for(let l=1;l<=i;){if(n===-1&&s===e?(s=e-2,n=0):(s===e&&(s=0),n<0&&(n=e-1)),r[n*e+s]!==0){s-=2,n++;continue}else r[n*e+s]=l++;s++,n--}return r}const qe={defines:{SAMPLES:16,SAMPLE_VECTORS:xt(16,2,1),NORMAL_VECTOR_TYPE:1,DEPTH_VALUE_SOURCE:0},uniforms:{tDiffuse:{value:null},tNormal:{value:null},tDepth:{value:null},tNoise:{value:null},resolution:{value:new Ye},cameraProjectionMatrixInverse:{value:new Qe},lumaPhi:{value:5},depthPhi:{value:5},normalPhi:{value:5},radius:{value:4},index:{value:0}},vertexShader:`

		varying vec2 vUv;

		void main() {
			vUv = uv;
			gl_Position = projectionMatrix * modelViewMatrix * vec4( position, 1.0 );
		}`,fragmentShader:`

		varying vec2 vUv;

		uniform sampler2D tDiffuse;
		uniform sampler2D tNormal;
		uniform sampler2D tDepth;
		uniform sampler2D tNoise;
		uniform vec2 resolution;
		uniform mat4 cameraProjectionMatrixInverse;
		uniform float lumaPhi;
		uniform float depthPhi;
		uniform float normalPhi;
		uniform float radius;
		uniform int index;

		#include <common>
		#include <packing>

		#ifndef SAMPLE_LUMINANCE
		#define SAMPLE_LUMINANCE dot(vec3(0.2125, 0.7154, 0.0721), a)
		#endif

		#ifndef FRAGMENT_OUTPUT
		#define FRAGMENT_OUTPUT vec4(denoised, 1.)
		#endif

		float getLuminance(const in vec3 a) {
			return SAMPLE_LUMINANCE;
		}

		const vec3 poissonDisk[SAMPLES] = SAMPLE_VECTORS;

		vec3 getViewPosition(const in vec2 screenPosition, const in float depth) {
			vec4 clipSpacePosition = vec4(vec3(screenPosition, depth) * 2.0 - 1.0, 1.0);
			vec4 viewSpacePosition = cameraProjectionMatrixInverse * clipSpacePosition;
			return viewSpacePosition.xyz / viewSpacePosition.w;
		}

		float getDepth(const vec2 uv) {
		#if DEPTH_VALUE_SOURCE == 1
			return textureLod(tDepth, uv.xy, 0.0).a;
		#else
			return textureLod(tDepth, uv.xy, 0.0).r;
		#endif
		}

		float fetchDepth(const ivec2 uv) {
			#if DEPTH_VALUE_SOURCE == 1
				return texelFetch(tDepth, uv.xy, 0).a;
			#else
				return texelFetch(tDepth, uv.xy, 0).r;
			#endif
		}

		vec3 computeNormalFromDepth(const vec2 uv) {
			vec2 size = vec2(textureSize(tDepth, 0));
			ivec2 p = ivec2(uv * size);
			float c0 = fetchDepth(p);
			float l2 = fetchDepth(p - ivec2(2, 0));
			float l1 = fetchDepth(p - ivec2(1, 0));
			float r1 = fetchDepth(p + ivec2(1, 0));
			float r2 = fetchDepth(p + ivec2(2, 0));
			float b2 = fetchDepth(p - ivec2(0, 2));
			float b1 = fetchDepth(p - ivec2(0, 1));
			float t1 = fetchDepth(p + ivec2(0, 1));
			float t2 = fetchDepth(p + ivec2(0, 2));
			float dl = abs((2.0 * l1 - l2) - c0);
			float dr = abs((2.0 * r1 - r2) - c0);
			float db = abs((2.0 * b1 - b2) - c0);
			float dt = abs((2.0 * t1 - t2) - c0);
			vec3 ce = getViewPosition(uv, c0).xyz;
			vec3 dpdx = (dl < dr) ?  ce - getViewPosition((uv - vec2(1.0 / size.x, 0.0)), l1).xyz
									: -ce + getViewPosition((uv + vec2(1.0 / size.x, 0.0)), r1).xyz;
			vec3 dpdy = (db < dt) ?  ce - getViewPosition((uv - vec2(0.0, 1.0 / size.y)), b1).xyz
									: -ce + getViewPosition((uv + vec2(0.0, 1.0 / size.y)), t1).xyz;
			return normalize(cross(dpdx, dpdy));
		}

		vec3 getViewNormal(const vec2 uv) {
		#if NORMAL_VECTOR_TYPE == 2
			return normalize(textureLod(tNormal, uv, 0.).rgb);
		#elif NORMAL_VECTOR_TYPE == 1
			return unpackRGBToNormal(textureLod(tNormal, uv, 0.).rgb);
		#else
			return computeNormalFromDepth(uv);
		#endif
		}

		void denoiseSample(in vec3 center, in vec3 viewNormal, in vec3 viewPos, in vec2 sampleUv, inout vec3 denoised, inout float totalWeight) {
			vec4 sampleTexel = textureLod(tDiffuse, sampleUv, 0.0);
			float sampleDepth = getDepth(sampleUv);
			vec3 sampleNormal = getViewNormal(sampleUv);
			vec3 neighborColor = sampleTexel.rgb;
			vec3 viewPosSample = getViewPosition(sampleUv, sampleDepth);

			float normalDiff = dot(viewNormal, sampleNormal);
			float normalSimilarity = pow(max(normalDiff, 0.), normalPhi);
			float lumaDiff = abs(getLuminance(neighborColor) - getLuminance(center));
			float lumaSimilarity = max(1.0 - lumaDiff / lumaPhi, 0.0);
			float depthDiff = abs(dot(viewPos - viewPosSample, viewNormal));
			float depthSimilarity = max(1. - depthDiff / depthPhi, 0.);
			float w = lumaSimilarity * depthSimilarity * normalSimilarity;

			denoised += w * neighborColor;
			totalWeight += w;
		}

		void main() {
			float depth = getDepth(vUv.xy);
			vec3 viewNormal = getViewNormal(vUv);
			if (depth == 1. || dot(viewNormal, viewNormal) == 0.) {
				discard;
				return;
			}
			vec4 texel = textureLod(tDiffuse, vUv, 0.0);
			vec3 center = texel.rgb;
			vec3 viewPos = getViewPosition(vUv, depth);

			vec2 noiseResolution = vec2(textureSize(tNoise, 0));
			vec2 noiseUv = vUv * resolution / noiseResolution;
			vec4 noiseTexel = textureLod(tNoise, noiseUv, 0.0);
      		vec2 noiseVec = vec2(sin(noiseTexel[index % 4] * 2. * PI), cos(noiseTexel[index % 4] * 2. * PI));
    		mat2 rotationMatrix = mat2(noiseVec.x, -noiseVec.y, noiseVec.x, noiseVec.y);

			float totalWeight = 1.0;
			vec3 denoised = texel.rgb;
			for (int i = 0; i < SAMPLES; i++) {
				vec3 sampleDir = poissonDisk[i];
				vec2 offset = rotationMatrix * (sampleDir.xy * (1. + sampleDir.z * (radius - 1.)) / resolution);
				vec2 sampleUv = vUv + offset;
				denoiseSample(center, viewNormal, viewPos, sampleUv, denoised, totalWeight);
			}

			if (totalWeight > 0.) {
				denoised /= totalWeight;
			}
			gl_FragColor = FRAGMENT_OUTPUT;
		}`};function xt(p,e,i){const r=li(p,e,i);let n="vec3[SAMPLES](";for(let s=0;s<p;s++){const l=r[s];n+=`vec3(${l.x}, ${l.y}, ${l.z})${s<p-1?",":")"}`}return n}function li(p,e,i){const r=[];for(let n=0;n<p;n++){const s=2*Math.PI*e*n/p,l=Math.pow(n/(p-1),i);r.push(new ee(Math.cos(s),Math.sin(s),l))}return r}class ci{constructor(e=Math){this.grad3=[[1,1,0],[-1,1,0],[1,-1,0],[-1,-1,0],[1,0,1],[-1,0,1],[1,0,-1],[-1,0,-1],[0,1,1],[0,-1,1],[0,1,-1],[0,-1,-1]],this.grad4=[[0,1,1,1],[0,1,1,-1],[0,1,-1,1],[0,1,-1,-1],[0,-1,1,1],[0,-1,1,-1],[0,-1,-1,1],[0,-1,-1,-1],[1,0,1,1],[1,0,1,-1],[1,0,-1,1],[1,0,-1,-1],[-1,0,1,1],[-1,0,1,-1],[-1,0,-1,1],[-1,0,-1,-1],[1,1,0,1],[1,1,0,-1],[1,-1,0,1],[1,-1,0,-1],[-1,1,0,1],[-1,1,0,-1],[-1,-1,0,1],[-1,-1,0,-1],[1,1,1,0],[1,1,-1,0],[1,-1,1,0],[1,-1,-1,0],[-1,1,1,0],[-1,1,-1,0],[-1,-1,1,0],[-1,-1,-1,0]],this.p=[];for(let i=0;i<256;i++)this.p[i]=Math.floor(e.random()*256);this.perm=[];for(let i=0;i<512;i++)this.perm[i]=this.p[i&255];this.simplex=[[0,1,2,3],[0,1,3,2],[0,0,0,0],[0,2,3,1],[0,0,0,0],[0,0,0,0],[0,0,0,0],[1,2,3,0],[0,2,1,3],[0,0,0,0],[0,3,1,2],[0,3,2,1],[0,0,0,0],[0,0,0,0],[0,0,0,0],[1,3,2,0],[0,0,0,0],[0,0,0,0],[0,0,0,0],[0,0,0,0],[0,0,0,0],[0,0,0,0],[0,0,0,0],[0,0,0,0],[1,2,0,3],[0,0,0,0],[1,3,0,2],[0,0,0,0],[0,0,0,0],[0,0,0,0],[2,3,0,1],[2,3,1,0],[1,0,2,3],[1,0,3,2],[0,0,0,0],[0,0,0,0],[0,0,0,0],[2,0,3,1],[0,0,0,0],[2,1,3,0],[0,0,0,0],[0,0,0,0],[0,0,0,0],[0,0,0,0],[0,0,0,0],[0,0,0,0],[0,0,0,0],[0,0,0,0],[2,0,1,3],[0,0,0,0],[0,0,0,0],[0,0,0,0],[3,0,1,2],[3,0,2,1],[0,0,0,0],[3,1,2,0],[2,1,0,3],[0,0,0,0],[0,0,0,0],[0,0,0,0],[3,1,0,2],[0,0,0,0],[3,2,0,1],[3,2,1,0]]}noise(e,i){let r,n,s;const l=.5*(Math.sqrt(3)-1),c=(e+i)*l,m=Math.floor(e+c),v=Math.floor(i+c),j=(3-Math.sqrt(3))/6,F=(m+v)*j,B=m-F,N=v-F,a=e-B,E=i-N;let V,R;a>E?(V=1,R=0):(V=0,R=1);const q=a-V+j,_=E-R+j,x=a-1+2*j,b=E-1+2*j,M=m&255,w=v&255,G=this.perm[M+this.perm[w]]%12,k=this.perm[M+V+this.perm[w+R]]%12,P=this.perm[M+1+this.perm[w+1]]%12;let z=.5-a*a-E*E;z<0?r=0:(z*=z,r=z*z*this._dot(this.grad3[G],a,E));let H=.5-q*q-_*_;H<0?n=0:(H*=H,n=H*H*this._dot(this.grad3[k],q,_));let J=.5-x*x-b*b;return J<0?s=0:(J*=J,s=J*J*this._dot(this.grad3[P],x,b)),70*(r+n+s)}noise3d(e,i,r){let n,s,l,c;const v=(e+i+r)*.3333333333333333,j=Math.floor(e+v),F=Math.floor(i+v),B=Math.floor(r+v),N=1/6,a=(j+F+B)*N,E=j-a,V=F-a,R=B-a,q=e-E,_=i-V,x=r-R;let b,M,w,G,k,P;q>=_?_>=x?(b=1,M=0,w=0,G=1,k=1,P=0):q>=x?(b=1,M=0,w=0,G=1,k=0,P=1):(b=0,M=0,w=1,G=1,k=0,P=1):_<x?(b=0,M=0,w=1,G=0,k=1,P=1):q<x?(b=0,M=1,w=0,G=0,k=1,P=1):(b=0,M=1,w=0,G=1,k=1,P=0);const z=q-b+N,H=_-M+N,J=x-w+N,ne=q-G+2*N,we=_-k+2*N,W=x-P+2*N,d=q-1+3*N,I=_-1+3*N,Q=x-1+3*N,se=j&255,re=F&255,te=B&255,ae=this.perm[se+this.perm[re+this.perm[te]]]%12,le=this.perm[se+b+this.perm[re+M+this.perm[te+w]]]%12,ce=this.perm[se+G+this.perm[re+k+this.perm[te+P]]]%12,oe=this.perm[se+1+this.perm[re+1+this.perm[te+1]]]%12;let X=.6-q*q-_*_-x*x;X<0?n=0:(X*=X,n=X*X*this._dot3(this.grad3[ae],q,_,x));let he=.6-z*z-H*H-J*J;he<0?s=0:(he*=he,s=he*he*this._dot3(this.grad3[le],z,H,J));let ue=.6-ne*ne-we*we-W*W;ue<0?l=0:(ue*=ue,l=ue*ue*this._dot3(this.grad3[ce],ne,we,W));let K=.6-d*d-I*I-Q*Q;return K<0?c=0:(K*=K,c=K*K*this._dot3(this.grad3[oe],d,I,Q)),32*(n+s+l+c)}noise4d(e,i,r,n){const s=this.grad4,l=this.simplex,c=this.perm,m=(Math.sqrt(5)-1)/4,v=(5-Math.sqrt(5))/20;let j,F,B,N,a;const E=(e+i+r+n)*m,V=Math.floor(e+E),R=Math.floor(i+E),q=Math.floor(r+E),_=Math.floor(n+E),x=(V+R+q+_)*v,b=V-x,M=R-x,w=q-x,G=_-x,k=e-b,P=i-M,z=r-w,H=n-G,J=k>P?32:0,ne=k>z?16:0,we=P>z?8:0,W=k>H?4:0,d=P>H?2:0,I=z>H?1:0,Q=J+ne+we+W+d+I,se=l[Q][0]>=3?1:0,re=l[Q][1]>=3?1:0,te=l[Q][2]>=3?1:0,ae=l[Q][3]>=3?1:0,le=l[Q][0]>=2?1:0,ce=l[Q][1]>=2?1:0,oe=l[Q][2]>=2?1:0,X=l[Q][3]>=2?1:0,he=l[Q][0]>=1?1:0,ue=l[Q][1]>=1?1:0,K=l[Q][2]>=1?1:0,Re=l[Q][3]>=1?1:0,ye=k-se+v,$=P-re+v,U=z-te+v,O=H-ae+v,fe=k-le+2*v,_e=P-ce+2*v,Y=z-oe+2*v,y=H-X+2*v,ke=k-he+3*v,Ne=P-ue+3*v,t=z-K+3*v,o=H-Re+3*v,h=k-1+4*v,u=P-1+4*v,C=z-1+4*v,g=H-1+4*v,f=V&255,S=R&255,Z=q&255,L=_&255,ie=c[f+c[S+c[Z+c[L]]]]%32,D=c[f+se+c[S+re+c[Z+te+c[L+ae]]]]%32,pe=c[f+le+c[S+ce+c[Z+oe+c[L+X]]]]%32,ve=c[f+he+c[S+ue+c[Z+K+c[L+Re]]]]%32,ge=c[f+1+c[S+1+c[Z+1+c[L+1]]]]%32;let me=.6-k*k-P*P-z*z-H*H;me<0?j=0:(me*=me,j=me*me*this._dot4(s[ie],k,P,z,H));let Me=.6-ye*ye-$*$-U*U-O*O;Me<0?F=0:(Me*=Me,F=Me*Me*this._dot4(s[D],ye,$,U,O));let xe=.6-fe*fe-_e*_e-Y*Y-y*y;xe<0?B=0:(xe*=xe,B=xe*xe*this._dot4(s[pe],fe,_e,Y,y));let Fe=.6-ke*ke-Ne*Ne-t*t-o*o;Fe<0?N=0:(Fe*=Fe,N=Fe*Fe*this._dot4(s[ve],ke,Ne,t,o));let Ve=.6-h*h-u*u-C*C-g*g;return Ve<0?a=0:(Ve*=Ve,a=Ve*Ve*this._dot4(s[ge],h,u,C,g)),27*(j+F+B+N+a)}_dot(e,i,r){return e[0]*i+e[1]*r}_dot3(e,i,r,n){return e[0]*i+e[1]*r+e[2]*n}_dot4(e,i,r,n,s){return e[0]*i+e[1]*r+e[2]*n+e[3]*s}}class be extends Le{constructor(e,i,r=512,n=512,s,l,c){super(),this.width=r,this.height=n,this.clear=!0,this.camera=i,this.scene=e,this.output=0,this._renderGBuffer=!0,this._visibilityCache=new Map,this.blendIntensity=1,this.pdRings=2,this.pdRadiusExponent=2,this.pdSamples=16,this.gtaoNoiseTexture=ni(),this.pdNoiseTexture=this._generateNoise(),this.gtaoRenderTarget=new st(this.width,this.height,{type:at}),this.pdRenderTarget=this.gtaoRenderTarget.clone(),this.gtaoMaterial=new ze({defines:Object.assign({},$e.defines),uniforms:Oe.clone($e.uniforms),vertexShader:$e.vertexShader,fragmentShader:$e.fragmentShader,blending:De,depthTest:!1,depthWrite:!1}),this.gtaoMaterial.defines.PERSPECTIVE_CAMERA=this.camera.isPerspectiveCamera?1:0,this.gtaoMaterial.uniforms.tNoise.value=this.gtaoNoiseTexture,this.gtaoMaterial.uniforms.resolution.value.set(this.width,this.height),this.gtaoMaterial.uniforms.cameraNear.value=this.camera.near,this.gtaoMaterial.uniforms.cameraFar.value=this.camera.far,this.normalMaterial=new At,this.normalMaterial.blending=De,this.pdMaterial=new ze({defines:Object.assign({},qe.defines),uniforms:Oe.clone(qe.uniforms),vertexShader:qe.vertexShader,fragmentShader:qe.fragmentShader,depthTest:!1,depthWrite:!1}),this.pdMaterial.uniforms.tDiffuse.value=this.gtaoRenderTarget.texture,this.pdMaterial.uniforms.tNoise.value=this.pdNoiseTexture,this.pdMaterial.uniforms.resolution.value.set(this.width,this.height),this.pdMaterial.uniforms.lumaPhi.value=10,this.pdMaterial.uniforms.depthPhi.value=2,this.pdMaterial.uniforms.normalPhi.value=3,this.pdMaterial.uniforms.radius.value=8,this.depthRenderMaterial=new ze({defines:Object.assign({},Ze.defines),uniforms:Oe.clone(Ze.uniforms),vertexShader:Ze.vertexShader,fragmentShader:Ze.fragmentShader,blending:De}),this.depthRenderMaterial.uniforms.cameraNear.value=this.camera.near,this.depthRenderMaterial.uniforms.cameraFar.value=this.camera.far,this.copyMaterial=new ze({uniforms:Oe.clone(Ke.uniforms),vertexShader:Ke.vertexShader,fragmentShader:Ke.fragmentShader,transparent:!0,depthTest:!1,depthWrite:!1,blendSrc:lt,blendDst:He,blendEquation:Ge,blendSrcAlpha:rt,blendDstAlpha:He,blendEquationAlpha:Ge}),this.blendMaterial=new ze({uniforms:Oe.clone(tt.uniforms),vertexShader:tt.vertexShader,fragmentShader:tt.fragmentShader,transparent:!0,depthTest:!1,depthWrite:!1,blending:kt,blendSrc:lt,blendDst:He,blendEquation:Ge,blendSrcAlpha:rt,blendDstAlpha:He,blendEquationAlpha:Ge}),this._fsQuad=new ot(null),this._originalClearColor=new gt,this.setGBuffer(s?s.depthTexture:void 0,s?s.normalTexture:void 0),l!==void 0&&this.updateGtaoMaterial(l),c!==void 0&&this.updatePdMaterial(c)}setSize(e,i){this.width=e,this.height=i,this.gtaoRenderTarget.setSize(e,i),this.normalRenderTarget.setSize(e,i),this.pdRenderTarget.setSize(e,i),this.gtaoMaterial.uniforms.resolution.value.set(e,i),this.gtaoMaterial.uniforms.cameraProjectionMatrix.value.copy(this.camera.projectionMatrix),this.gtaoMaterial.uniforms.cameraProjectionMatrixInverse.value.copy(this.camera.projectionMatrixInverse),this.pdMaterial.uniforms.resolution.value.set(e,i),this.pdMaterial.uniforms.cameraProjectionMatrixInverse.value.copy(this.camera.projectionMatrixInverse)}dispose(){this.gtaoNoiseTexture.dispose(),this.pdNoiseTexture.dispose(),this.normalRenderTarget.dispose(),this.gtaoRenderTarget.dispose(),this.pdRenderTarget.dispose(),this.normalMaterial.dispose(),this.pdMaterial.dispose(),this.copyMaterial.dispose(),this.depthRenderMaterial.dispose(),this._fsQuad.dispose()}get gtaoMap(){return this.pdRenderTarget.texture}setGBuffer(e,i){e!==void 0?(this.depthTexture=e,this.normalTexture=i,this._renderGBuffer=!1):(this.depthTexture=new Ut,this.depthTexture.format=It,this.depthTexture.type=zt,this.normalRenderTarget=new st(this.width,this.height,{minFilter:ct,magFilter:ct,type:at,depthTexture:this.depthTexture}),this.normalTexture=this.normalRenderTarget.texture,this._renderGBuffer=!0);const r=this.normalTexture?1:0,n=this.depthTexture===this.normalTexture?"w":"x";this.gtaoMaterial.defines.NORMAL_VECTOR_TYPE=r,this.gtaoMaterial.defines.DEPTH_SWIZZLING=n,this.gtaoMaterial.uniforms.tNormal.value=this.normalTexture,this.gtaoMaterial.uniforms.tDepth.value=this.depthTexture,this.pdMaterial.defines.NORMAL_VECTOR_TYPE=r,this.pdMaterial.defines.DEPTH_SWIZZLING=n,this.pdMaterial.uniforms.tNormal.value=this.normalTexture,this.pdMaterial.uniforms.tDepth.value=this.depthTexture,this.depthRenderMaterial.uniforms.tDepth.value=this.normalRenderTarget.depthTexture}setSceneClipBox(e){e?(this.gtaoMaterial.needsUpdate=this.gtaoMaterial.defines.SCENE_CLIP_BOX!==1,this.gtaoMaterial.defines.SCENE_CLIP_BOX=1,this.gtaoMaterial.uniforms.sceneBoxMin.value.copy(e.min),this.gtaoMaterial.uniforms.sceneBoxMax.value.copy(e.max)):(this.gtaoMaterial.needsUpdate=this.gtaoMaterial.defines.SCENE_CLIP_BOX===0,this.gtaoMaterial.defines.SCENE_CLIP_BOX=0)}updateGtaoMaterial(e){e.radius!==void 0&&(this.gtaoMaterial.uniforms.radius.value=e.radius),e.distanceExponent!==void 0&&(this.gtaoMaterial.uniforms.distanceExponent.value=e.distanceExponent),e.thickness!==void 0&&(this.gtaoMaterial.uniforms.thickness.value=e.thickness),e.distanceFallOff!==void 0&&(this.gtaoMaterial.uniforms.distanceFallOff.value=e.distanceFallOff,this.gtaoMaterial.needsUpdate=!0),e.scale!==void 0&&(this.gtaoMaterial.uniforms.scale.value=e.scale),e.samples!==void 0&&e.samples!==this.gtaoMaterial.defines.SAMPLES&&(this.gtaoMaterial.defines.SAMPLES=e.samples,this.gtaoMaterial.needsUpdate=!0),e.screenSpaceRadius!==void 0&&(e.screenSpaceRadius?1:0)!==this.gtaoMaterial.defines.SCREEN_SPACE_RADIUS&&(this.gtaoMaterial.defines.SCREEN_SPACE_RADIUS=e.screenSpaceRadius?1:0,this.gtaoMaterial.needsUpdate=!0)}updatePdMaterial(e){let i=!1;e.lumaPhi!==void 0&&(this.pdMaterial.uniforms.lumaPhi.value=e.lumaPhi),e.depthPhi!==void 0&&(this.pdMaterial.uniforms.depthPhi.value=e.depthPhi),e.normalPhi!==void 0&&(this.pdMaterial.uniforms.normalPhi.value=e.normalPhi),e.radius!==void 0&&e.radius!==this.radius&&(this.pdMaterial.uniforms.radius.value=e.radius),e.radiusExponent!==void 0&&e.radiusExponent!==this.pdRadiusExponent&&(this.pdRadiusExponent=e.radiusExponent,i=!0),e.rings!==void 0&&e.rings!==this.pdRings&&(this.pdRings=e.rings,i=!0),e.samples!==void 0&&e.samples!==this.pdSamples&&(this.pdSamples=e.samples,i=!0),i&&(this.pdMaterial.defines.SAMPLES=this.pdSamples,this.pdMaterial.defines.SAMPLE_VECTORS=xt(this.pdSamples,this.pdRings,this.pdRadiusExponent),this.pdMaterial.needsUpdate=!0)}render(e,i,r){switch(this._renderGBuffer&&(this._overrideVisibility(),this._renderOverride(e,this.normalMaterial,this.normalRenderTarget,7829503,1),this._restoreVisibility()),this.gtaoMaterial.uniforms.cameraNear.value=this.camera.near,this.gtaoMaterial.uniforms.cameraFar.value=this.camera.far,this.gtaoMaterial.uniforms.cameraProjectionMatrix.value.copy(this.camera.projectionMatrix),this.gtaoMaterial.uniforms.cameraProjectionMatrixInverse.value.copy(this.camera.projectionMatrixInverse),this.gtaoMaterial.uniforms.cameraWorldMatrix.value.copy(this.camera.matrixWorld),this._renderPass(e,this.gtaoMaterial,this.gtaoRenderTarget,16777215,1),this.pdMaterial.uniforms.cameraProjectionMatrixInverse.value.copy(this.camera.projectionMatrixInverse),this._renderPass(e,this.pdMaterial,this.pdRenderTarget,16777215,1),this.output){case be.OUTPUT.Off:break;case be.OUTPUT.Diffuse:this.copyMaterial.uniforms.tDiffuse.value=r.texture,this.copyMaterial.blending=De,this._renderPass(e,this.copyMaterial,this.renderToScreen?null:i);break;case be.OUTPUT.AO:this.copyMaterial.uniforms.tDiffuse.value=this.gtaoRenderTarget.texture,this.copyMaterial.blending=De,this._renderPass(e,this.copyMaterial,this.renderToScreen?null:i);break;case be.OUTPUT.Denoise:this.copyMaterial.uniforms.tDiffuse.value=this.pdRenderTarget.texture,this.copyMaterial.blending=De,this._renderPass(e,this.copyMaterial,this.renderToScreen?null:i);break;case be.OUTPUT.Depth:this.depthRenderMaterial.uniforms.cameraNear.value=this.camera.near,this.depthRenderMaterial.uniforms.cameraFar.value=this.camera.far,this._renderPass(e,this.depthRenderMaterial,this.renderToScreen?null:i);break;case be.OUTPUT.Normal:this.copyMaterial.uniforms.tDiffuse.value=this.normalRenderTarget.texture,this.copyMaterial.blending=De,this._renderPass(e,this.copyMaterial,this.renderToScreen?null:i);break;case be.OUTPUT.Default:this.copyMaterial.uniforms.tDiffuse.value=r.texture,this.copyMaterial.blending=De,this._renderPass(e,this.copyMaterial,this.renderToScreen?null:i),this.blendMaterial.uniforms.intensity.value=this.blendIntensity,this.blendMaterial.uniforms.tDiffuse.value=this.pdRenderTarget.texture,this._renderPass(e,this.blendMaterial,this.renderToScreen?null:i);break;default:console.warn("THREE.GTAOPass: Unknown output type.")}}_renderPass(e,i,r,n,s){e.getClearColor(this._originalClearColor);const l=e.getClearAlpha(),c=e.autoClear;e.setRenderTarget(r),e.autoClear=!1,n!=null&&(e.setClearColor(n),e.setClearAlpha(s||0),e.clear()),this._fsQuad.material=i,this._fsQuad.render(e),e.autoClear=c,e.setClearColor(this._originalClearColor),e.setClearAlpha(l)}_renderOverride(e,i,r,n,s){e.getClearColor(this._originalClearColor);const l=e.getClearAlpha(),c=e.autoClear;e.setRenderTarget(r),e.autoClear=!1,n=i.clearColor||n,s=i.clearAlpha||s,n!=null&&(e.setClearColor(n),e.setClearAlpha(s||0),e.clear()),this.scene.overrideMaterial=i,e.render(this.scene,this.camera),this.scene.overrideMaterial=null,e.autoClear=c,e.setClearColor(this._originalClearColor),e.setClearAlpha(l)}_overrideVisibility(){const e=this.scene,i=this._visibilityCache;e.traverse(function(r){i.set(r,r.visible),(r.isPoints||r.isLine)&&(r.visible=!1)})}_restoreVisibility(){const e=this.scene,i=this._visibilityCache;e.traverse(function(r){const n=i.get(r);r.visible=n}),i.clear()}_generateNoise(e=64){const i=new ci,r=e*e*4,n=new Uint8Array(r);for(let l=0;l<e;l++)for(let c=0;c<e;c++){const m=l,v=c;n[(l*e+c)*4]=(i.noise(m,v)*.5+.5)*255,n[(l*e+c)*4+1]=(i.noise(m+e,v)*.5+.5)*255,n[(l*e+c)*4+2]=(i.noise(m,v+e)*.5+.5)*255,n[(l*e+c)*4+3]=(i.noise(m+e,v+e)*.5+.5)*255}const s=new Mt(n,e,e,Ot,Lt);return s.wrapS=Je,s.wrapT=Je,s.needsUpdate=!0,s}}be.OUTPUT={Off:-1,Default:0,Diffuse:1,Depth:2,Normal:3,AO:4,Denoise:5};const Be=new ee;function Se(p,e,i,r,n,s){const l=2*Math.PI*n/4,c=Math.max(s-2*n,0),m=Math.PI/4;Be.copy(e),Be[r]=0,Be.normalize();const v=.5*l/(l+c),j=1-Be.angleTo(p)/m;return Math.sign(Be[i])===1?j*v:c/(l+c)+v+v*(1-j)}class hi extends Xe{constructor(e=1,i=1,r=1,n=2,s=.1){if(n=n*2+1,s=Math.min(e/2,i/2,r/2,s),super(e,i,r,n,n,n),n===1)return;const l=this.toNonIndexed();this.index=null,this.attributes.position=l.attributes.position,this.attributes.normal=l.attributes.normal,this.attributes.uv=l.attributes.uv;const c=new ee,m=new ee,v=new ee(e,i,r).divideScalar(2).subScalar(s),j=this.attributes.position.array,F=this.attributes.normal.array,B=this.attributes.uv.array,N=j.length/6,a=new ee,E=.5/n;for(let V=0,R=0;V<j.length;V+=3,R+=2)switch(c.fromArray(j,V),m.copy(c),m.x-=Math.sign(m.x)*E,m.y-=Math.sign(m.y)*E,m.z-=Math.sign(m.z)*E,m.normalize(),j[V+0]=v.x*Math.sign(c.x)+m.x*s,j[V+1]=v.y*Math.sign(c.y)+m.y*s,j[V+2]=v.z*Math.sign(c.z)+m.z*s,F[V+0]=m.x,F[V+1]=m.y,F[V+2]=m.z,Math.floor(V/N)){case 0:a.set(1,0,0),B[R+0]=Se(a,m,"z","y",s,r),B[R+1]=1-Se(a,m,"y","z",s,i);break;case 1:a.set(-1,0,0),B[R+0]=1-Se(a,m,"z","y",s,r),B[R+1]=1-Se(a,m,"y","z",s,i);break;case 2:a.set(0,1,0),B[R+0]=1-Se(a,m,"x","z",s,e),B[R+1]=Se(a,m,"z","x",s,r);break;case 3:a.set(0,-1,0),B[R+0]=1-Se(a,m,"x","z",s,e),B[R+1]=1-Se(a,m,"z","x",s,r);break;case 4:a.set(0,0,1),B[R+0]=1-Se(a,m,"x","y",s,e),B[R+1]=1-Se(a,m,"y","x",s,i);break;case 5:a.set(0,0,-1),B[R+0]=Se(a,m,"x","y",s,e),B[R+1]=1-Se(a,m,"y","x",s,i);break}}}const fi=2.9,T=14,A=9;function di(p,e){const{scene:i,sun:r}=qt(p,{size:16,fog:[40,90]});r.position.set(-9,20,11),r.target.position.set(T/2,0,A/2);const n=new Ue;i.add(n);const s=new Te({color:15855078,roughness:.92}),l=new Ft({color:12576482,roughness:.05,metalness:0,transparent:!0,opacity:.28,envMapIntensity:1.4}),c=et(7),m=pt(1024,1024,t=>{t.fillStyle="#b9895a",t.fillRect(0,0,1024,1024);const o=1024/8;for(let h=0;h<8;h++){const u=c()*1024,C=.86+c()*.22;t.fillStyle=`rgba(${Math.round(150*C)},${Math.round(104*C)},${Math.round(64*C)},1)`,t.fillRect(h*o,0,o,1024);for(let g=0;g<46;g++){t.strokeStyle=`rgba(80,48,24,${.05+c()*.1})`,t.lineWidth=1+c()*2;const f=h*o+c()*o;t.beginPath(),t.moveTo(f,0),t.bezierCurveTo(f+c()*8-4,300,f+c()*10-5,700,f+c()*6-3,1024),t.stroke()}t.fillStyle="rgba(40,24,12,.55)",t.fillRect(h*o,0,2,1024),t.fillRect(h*o,(u+1024)%1024,o,2)}},[3,3]),v=new Te({map:m,roughness:.55,transparent:!0}),j=pt(512,512,t=>{t.fillStyle="#d9d5cd",t.fillRect(0,0,512,512);for(let o=0;o<900;o++)t.fillStyle=`rgba(120,115,105,${c()*.08})`,t.fillRect(c()*512,c()*512,2+c()*6,2+c()*6);t.strokeStyle="rgba(150,145,135,.5)";for(let o=0;o<=4;o++)t.beginPath(),t.moveTo(o*128,0),t.lineTo(o*128,512),t.stroke(),t.beginPath(),t.moveTo(0,o*128),t.lineTo(512,o*128),t.stroke()},[3,3]),F=new Te({map:j,roughness:.35,transparent:!0}),B=new Te({color:1193016,roughness:.8}),N=(t,o=.95)=>new Te({color:t,roughness:o}),a={sofa:N(2055002),cushion:N(14273974),linen:N(15657180),throw:N(2912107),oak:new Te({map:m,roughness:.6}),dark:new Te({color:2762275,roughness:.7}),brass:new Te({color:13215339,metalness:1,roughness:.32}),white:new Te({color:16184559,roughness:.3}),marble:new Te({color:15328733,roughness:.18}),rug:N(13351836),rug2:N(9407102),leaf:N(4156229,.8),pot:N(12101002,.7),screen:new Te({color:724238,roughness:.15,metalness:.2})},E=new de(new Xe(T+.8,.3,A+2.6),B);E.position.set(T/2,-.15,A/2-.9),E.receiveShadow=!0,n.add(E);const V=new Ue;n.add(V);const R=(t,o,h,u,C)=>{const g=new de(new ht(h-t,u-o),C);g.rotation.x=-Math.PI/2,g.position.set((t+h)/2,.005,(o+u)/2),g.receiveShadow=!0,V.add(g)};R(0,0,T,A,v);const q=F;R(5.06,6.26,7.14,A,q),R(7.26,6.26,9.34,A,q),R(8,0,T,3.6,F),R(1,-1.8,7,0,F),V.children.slice(1).forEach(t=>t.position.y=.007);const _=new Ue;n.add(_);const x=(t,o,h,u,C,g,f,S)=>{const Z=new de(new Xe(t,o,h),u);return Z.position.set(C,g,f),Z.castShadow=Z.receiveShadow=!0,S.add(Z),Z},b=[],M=[],w=(t,o,h,u,C,g=[],f=fi)=>{b.push({x1:t,z1:o,x2:h,z2:u,th:C,open:g});const S=o===u,Z=S?h-t:u-o,L=(D,pe,ve,ge,me,Me=C)=>{if(pe-D<=.001||ge-ve<=.001)return;const xe=(D+pe)/2;S?x(pe-D,ge-ve,Me,me,t+xe,(ve+ge)/2,o,_):x(Me,ge-ve,pe-D,me,t,(ve+ge)/2,o+xe,_)};let ie=0;for(const D of[...g].sort((pe,ve)=>pe.a-ve.a))L(ie,D.a,0,f,s),L(D.a,D.b,0,D.sill??0,s),L(D.a,D.b,D.head??2.25,f,s),D.glass&&L(D.a,D.b,D.sill??0,D.head??2.25,l,.03),ie=D.b;L(ie,Z,0,f,s)},G=.24,k=.12;w(0,0,T,0,G,[{a:1,b:7,sill:0,head:2.6,glass:!0},{a:9.2,b:12.6,sill:1,head:2.3,glass:!0}]),w(T,0,T,A,G,[{a:6,b:8.2,sill:.8,head:2.3,glass:!0}]),w(0,A,T,A,G,[{a:2.2,b:3.4,sill:1.6,head:2.2,glass:!0},{a:11,b:12.4,sill:1.6,head:2.2,glass:!0}]),w(0,0,0,A,G,[{a:1.3,b:3.9,sill:.5,head:2.4,glass:!0},{a:6.2,b:8.2,sill:.8,head:2.3,glass:!0}]),w(0,5,5,5,k),w(9.4,5,T,5,k),w(5,5,5,A,k,[{a:.15,b:1.05},{a:2.3,b:3.1}]),w(9.4,5,9.4,A,k,[{a:.15,b:1.05}]),w(7.2,6.2,7.2,A,k),w(5,6.2,9.4,6.2,k,[{a:2.9,b:3.7}]);const P=new Ue;_.add(P),x(6,1.05,.03,l,4,.52,-1.8,P),x(.03,1.05,1.8,l,1,.52,-.9,P),x(.03,1.05,1.8,l,7,.52,-.9,P),x(6.04,.04,.06,a.brass,4,1.06,-1.8,P);const z=new Ue;n.add(z);const H=new Vt({color:14073999,transparent:!0}),J=(t,o,h,u,C)=>{M.push([t,o,h,u,C]);const g=[];for(let f=0;f<=24;f++){const S=u+(C-u)*f/24;g.push(new ee(t+h*Math.cos(S),.03,o+h*Math.sin(S)))}g.push(new ee(t,.03,o)),g.push(new ee(t+h*Math.cos(u),.03,o+h*Math.sin(u))),z.add(new dt(new it().setFromPoints(g),H))};J(5,5.15,.9,Math.PI,Math.PI/2),J(5,7.3,.8,Math.PI/2,0),J(9.4,5.15,.9,0,Math.PI/2),J(7.9,6.2,.8,0,Math.PI/2);const ne=(t,o,h,u)=>{z.add(new dt(new it().setFromPoints([new ee(t,.03,o),new ee(h,.03,u)]),H))};ne(0,-2.6,T,-2.6),ne(0,-2.8,0,-2.4),ne(T,-2.8,T,-2.4),ne(T+1,0,T+1,A),ne(T+.8,0,T+1.2,0),ne(T+.8,A,T+1.2,A);const we=new Ue;n.add(we);const W=[],d=(t,o,h,u,C,g,f,S,Z=.04)=>{const L=new de(new hi(t,o,h,3,Math.min(Z,t/2,o/2,h/2)),u);return L.position.set(C,g,f),L.castShadow=L.receiveShadow=!0,S.add(L),L},I=(t,o,h,u,C)=>{const g=new Ue;return g.position.set(t,0,o),g.rotation.y=h,u(g),we.add(g),W.push({o:g,y:0,d:C}),g},Q=(t,o,h,u)=>d(o,.02,h,u,0,.012,0,t,.01);I(3.6,2.8,0,t=>Q(t,4.2,3,a.rug),0),I(3.4,4.15,0,t=>{d(3.2,.42,.95,a.sofa,0,.21,0,t,.08),d(3.2,.5,.2,a.sofa,0,.62,.38,t,.08),d(.95,.42,1.7,a.sofa,1.6,.21,-.38,t,.08),d(.2,.32,.95,a.sofa,-1.62,.55,0,t,.08);for(let o=0;o<3;o++)d(.8,.12,.7,a.cushion,-1+o*.95,.48,-.02,t,.05);d(.45,.4,.14,a.throw,-.9,.75,.25,t,.07),d(.45,.4,.14,a.cushion,.9,.75,.25,t,.07)},.05),I(3.4,2.8,0,t=>{const o=new de(new je(.62,.62,.05,48),a.marble);o.position.y=.4,o.castShadow=o.receiveShadow=!0,t.add(o);const h=new de(new je(.28,.34,.38,32),a.brass);h.position.y=.19,h.castShadow=!0,t.add(h),d(.3,.06,.22,a.dark,.15,.45,.05,t,.01)},.1);const se=t=>{d(.85,.4,.82,a.cushion,0,.2,0,t,.1),d(.85,.42,.16,a.cushion,0,.6,.34,t,.08),d(.14,.24,.82,a.cushion,-.38,.5,0,t,.06),d(.14,.24,.82,a.cushion,.38,.5,0,t,.06)};I(1.3,1.6,Math.PI*.75,se,.15),I(5.6,1.6,-Math.PI*.75,se,.2),I(.35,2.6,Math.PI/2,t=>{d(2.4,.45,.42,a.oak,0,.32,0,t,.02),d(1.6,.92,.04,a.screen,0,1.25,.02,t,.01)},.25),I(11,4.2,0,t=>{d(2.2,.05,.95,a.oak,0,.75,0,t,.02);for(const h of[-.9,.9])d(.08,.73,.8,a.dark,h,.37,0,t,.02);for(const h of[-.65,0,.65])for(const u of[-.62,.62])d(.46,.05,.46,a.linen,h,.46,u,t,.03),d(.46,.45,.05,a.linen,h,.7,u+Math.sign(u)*.21,t,.02),d(.04,.44,.04,a.dark,h-.19,.22,u-.19,t,.01),d(.04,.44,.04,a.dark,h+.19,.22,u+.19,t,.01),d(.04,.44,.04,a.dark,h+.19,.22,u-.19,t,.01),d(.04,.44,.04,a.dark,h-.19,.22,u+.19,t,.01);const o=new de(new ut(.12,24,16),a.brass);o.position.y=.87,o.castShadow=!0,t.add(o)},.3),I(0,0,0,t=>{d(5.4,.88,.62,a.white,11,.44,.43,t,.02),d(5.42,.04,.64,a.marble,11,.9,.43,t,.01),d(.62,.88,2.6,a.white,13.57,.44,1.95,t,.02),d(.64,.04,2.62,a.marble,13.57,.9,1.95,t,.01),d(.62,2,1.2,a.oak,13.57,1,2.95,t,.02),d(2.6,.9,.95,a.oak,10.8,.45,2.35,t,.02),d(2.7,.05,1.05,a.marble,10.8,.92,2.35,t,.01);for(const o of[-.8,0,.8]){const h=new de(new je(.18,.16,.06,24),a.linen);h.position.set(10.8+o,.68,3.05),h.castShadow=!0,t.add(h);const u=new de(new je(.02,.02,.66,8),a.brass);u.position.set(10.8+o,.33,3.05),t.add(u)}},.35),I(1.15,7.1,Math.PI/2,t=>{d(2,.34,2.1,a.oak,0,.17,0,t,.03),d(1.92,.2,2,a.linen,0,.44,.02,t,.08),d(1.94,.08,1.2,a.throw,0,.55,.42,t,.04),d(.65,.16,.38,a.cushion,-.45,.62,-.7,t,.07),d(.65,.16,.38,a.cushion,.45,.62,-.7,t,.07),d(2.2,1.1,.1,a.sofa,0,.55,-1.08,t,.04);for(const o of[-1.4,1.4]){d(.5,.48,.42,a.oak,o,.24,-.85,t,.02);const h=new de(new ut(.1,20,14),a.brass);h.position.set(o,.6,-.85),t.add(h)}},.4),I(2.6,7.4,0,t=>Q(t,2.4,2.8,a.rug2),.42),I(1.9,5.42,0,t=>d(3.4,2.3,.6,a.oak,0,1.15,0,t,.02),.45),I(12.9,7.1,-Math.PI/2,t=>{d(1.6,.32,2,a.oak,0,.16,0,t,.03),d(1.52,.2,1.9,a.linen,0,.42,.02,t,.08),d(1.54,.08,1,a.cushion,0,.53,.45,t,.04),d(.6,.15,.36,a.cushion,0,.6,-.66,t,.07),d(1.8,1,.1,a.oak,0,.5,-1.03,t,.03)},.5),I(10.6,8.55,0,t=>{d(1.4,.04,.6,a.oak,0,.75,0,t,.01),d(.04,.73,.56,a.dark,-.66,.37,0,t,.01),d(.04,.73,.56,a.dark,.66,.37,0,t,.01),d(.46,.45,.46,a.linen,0,.23,-.55,t,.06)},.55),I(11.6,5.42,0,t=>d(2.6,2.3,.6,a.white,0,1.15,0,t,.02),.58);const re=(t,o)=>h=>{d(1,.85,.48,a.oak,t+.55,.42,8.7,h,.02),d(1.02,.04,.5,a.marble,t+.55,.86,8.7,h,.01),d(.9,.7,.03,a.screen,t+.55,1.55,8.92,h,.01),d(.4,.42,.62,a.white,t+1.7,.21,7,h,.12),d(.9,.04,.9,a.marble,t+1.5,.02,8.4,h,.01);const u=new de(new Xe(.02,2,.9),l);u.position.set(t+1.03,1,8.4),h.add(u)};I(0,0,0,re(5.15),.6),I(0,0,0,re(7.35),.62);const te=(t,o)=>{const h=new de(new je(.2,.15,.42,24),a.pot);h.position.y=.21,h.castShadow=!0,t.add(h);const u=et(Math.round(o*100));for(let C=0;C<9;C++){const g=new de(new Wt(.16+u()*.12,1),a.leaf);g.position.set((u()-.5)*.45,.5+u()*o,(u()-.5)*.45),g.castShadow=!0,t.add(g)}};I(.5,4.5,0,t=>te(t,1.1),.18),I(6.4,.5,0,t=>te(t,.9),.22),I(13.4,8.5,0,t=>te(t,.7),.6),I(1.6,-1.2,0,t=>te(t,.6),.65),I(4.2,-1,0,t=>{d(.6,.05,.6,a.oak,0,.42,0,t,.02),d(.06,.4,.06,a.dark,0,.2,0,t,.01),d(.55,.4,.55,a.cushion,-.7,.2,0,t,.08),d(.55,.4,.55,a.cushion,.7,.2,0,t,.08)},.68);const ae=-3,le=-4,ce=T+6,oe=A+7.4,X=document.createElement("canvas");X.width=2048,X.height=Math.round(2048*oe/ce);const he=new jt(X);he.colorSpace=Bt,he.anisotropy=8;const ue=new Gt({map:he,transparent:!0,toneMapped:!1,depthWrite:!1}),K=new de(new ht(ce,oe),ue);K.rotation.x=-Math.PI/2,K.position.set(ae+ce/2,.06,le+oe/2),K.renderOrder=5,i.add(K);function Re(){const t=X.getContext("2d"),o=X.width/ce,h=et(11);t.setTransform(1,0,0,1,0,0),t.fillStyle="#f3f0e8",t.fillRect(0,0,X.width,X.height);for(let f=0;f<2600;f++)t.fillStyle=`rgba(120,110,90,${h()*.05})`,t.fillRect(h()*X.width,h()*X.height,2,2);t.setTransform(o,0,0,o,-ae*o,-le*o),t.strokeStyle="rgba(70,120,140,.10)",t.lineWidth=.012;for(let f=Math.ceil(ae);f<=ae+ce;f+=.5)t.beginPath(),t.moveTo(f,le),t.lineTo(f,le+oe),t.stroke();for(let f=Math.ceil(le);f<=le+oe;f+=.5)t.beginPath(),t.moveTo(ae,f),t.lineTo(ae+ce,f),t.stroke();const u="#1c2326";for(const f of b){const S=f.z1===f.z2,Z=S?f.x2-f.x1:f.z2-f.z1,L=(D,pe,ve)=>{if(pe-D<=.001)return;const ge=S?f.x1+D:f.x1-f.th/2,me=S?f.z1-f.th/2:f.z1+D,Me=S?pe-D:f.th,xe=S?f.th:pe-D;if(ve){t.fillStyle=u,t.fillRect(ge,me,Me,xe);return}t.fillStyle="#f3f0e8",t.fillRect(ge,me,Me,xe),t.strokeStyle=u,t.lineWidth=.02,t.strokeRect(ge,me,Me,xe),t.beginPath(),S?(t.moveTo(ge,f.z1),t.lineTo(ge+Me,f.z1)):(t.moveTo(f.x1,me),t.lineTo(f.x1,me+xe)),t.stroke()};let ie=0;for(const D of[...f.open].sort((pe,ve)=>pe.a-ve.a))L(ie,D.a,!0),D.glass&&L(D.a,D.b,!1),ie=D.b;L(ie,Z,!0)}t.strokeStyle=u,t.lineWidth=.03,t.beginPath(),t.moveTo(1,0),t.lineTo(1,-1.8),t.lineTo(7,-1.8),t.lineTo(7,0),t.stroke(),t.lineWidth=.02;for(const[f,S,Z,L,ie]of M)t.beginPath(),t.arc(f,S,Z,Math.min(L,ie),Math.max(L,ie)),t.stroke(),t.beginPath(),t.moveTo(f,S),t.lineTo(f+Z*Math.cos(ie),S+Z*Math.sin(ie)),t.stroke();const C=(f,S=500)=>`${S} ${f}px "IBM Plex Sans Arabic", "Readex Pro", system-ui, sans-serif`,g=(f,S,Z,L,ie=u,D=500)=>{t.save(),t.translate(S,Z),t.scale(L/100,L/100),t.font=C(100,D),t.fillStyle=ie,t.textAlign="center",t.textBaseline="middle",t.direction="rtl",t.fillText(f,0,0),t.restore()};if(e){for(const S of Y)g(e.rooms[S.id]??S.id,S.x,S.z-.24,S.m2<10?.3:.42,u,600),g(`${S.m2} ${e.m2}`,S.x,S.z+.3,S.m2<10?.24:.3,"#46525a",500);t.strokeStyle="#3a4448",t.lineWidth=.016;const f=(S,Z,L,ie)=>{t.beginPath(),t.moveTo(S,Z),t.lineTo(L,ie),t.stroke()};f(0,-2.6,T,-2.6),f(-.15,-2.45,.15,-2.75),f(T-.15,-2.45,T+.15,-2.75),f(T+1,0,T+1,A),f(T+.85,.15,T+1.15,-.15),f(T+.85,A+.15,T+1.15,A-.15),g(`${T}.00 ${e.m}`,T/2,-2.95,.32,"#3a4448",500),t.save(),t.translate(T+1.35,A/2),t.rotate(-Math.PI/2),t.translate(-15.35,-A/2),g(`${A}.00 ${e.m}`,T+1.4,A/2,.32,"#3a4448",500),t.restore(),t.strokeStyle=u,t.lineWidth=.02,t.strokeRect(T-4.6,A+.9,5.4,1.5),g(e.title,T-1.9,A+1.4,.3),g(e.sub,T-1.9,A+1.95,.22,"#5b6669",400),t.beginPath(),t.moveTo(-1.6,A+2.2),t.lineTo(-1.3,A+1.2),t.lineTo(-1,A+2.2),t.closePath(),t.stroke(),g("N",-1.3,A+.95,.22,u,500)}he.needsUpdate=!0}function ye(t){ue.opacity=t,K.visible=t>.002}const $=new Ht(30,16/9,.5,200),U=new ee(T/2,.4,A/2-.6),O=12;function fe(t,o,h,u){_.scale.y=Math.max(.006,t),_.visible=!0;const C=Math.max(0,Math.min(1,h));v.opacity=C,F.opacity=C,V.visible=C>.001,H.opacity=u,z.visible=u>.01;for(const g of W){const f=Qt((o-g.d*.9)/.32);g.o.visible=f>.001,g.o.position.y=(1-f)*1.6,g.o.scale.setScalar(.92+.08*f)}}function _e(t){const o=(t%O+O)%O,h=Ee(o,1.1,3.2)*(1-Ee(o,10.2,11.6)),u=Ee(o,2.9,5)*(1-Ee(o,9.3,10.4)),C=Ee(o,.9,2)*(1-Ee(o,11,11.85)),g=1-Ee(o,1.2,2.2)+Ee(o,11,11.9);fe(h,u,C,Math.min(1,g));const f=Ee(o,1,3.6)*(1-Ee(o,9.8,11.9));Xt($,U,mt(25,20.5,f),mt(88.5,50,f),180+58*Math.sin(2*Math.PI*o/O))}const Y=[{id:"living",x:3.6,z:2.2,m2:40},{id:"kitchen",x:11,z:2.4,m2:30},{id:"master",x:2.5,z:7,m2:20},{id:"bed",x:11.7,z:7.1,m2:18},{id:"bath",x:6.1,z:7.7,m2:6},{id:"bath2",x:8.3,z:7.7,m2:6},{id:"balcony",x:4,z:-.9,m2:11}],y=(t,o,h=1.6)=>new ee(t,h,o),ke=new ft([y(4,-1),y(4,1.5),y(6.8,2.6),y(9.6,4.3),y(8.2,5.6),y(10.6,5.6),y(11.8,6.9),y(10.4,5.6),y(6,5.6),y(3.6,6),y(2.9,7.4),y(4.4,5.6),y(6.4,4.4),y(4.6,2)],!0,"centripetal"),Ne=new ft([y(4,3.5,1.3),y(1.5,4,1.2),y(11.5,2.2,1.1),y(12.5,1.2,1.1),y(12,6,1.3),y(13,7.6,1.1),y(12.2,8.8,1.1),y(6,5.6,1.4),y(2,6.6,1.2),y(1,7.2,1),y(5,5.8,1.3),y(7.5,5.3,1.4),y(4,2,1.3),y(4,-1.6,1.3)],!0,"centripetal");return Re(),ye(0),{scene:i,camera:$,update:_e,LOOP:O,setParts:fe,setPaper:ye,drawPaper:Re,target:U,walls:_,furn:we,rooms:Y,walkPos:ke,walkLook:Ne}}const Ie=(p,e,i)=>Math.min(1,Math.max(0,(p-e)/(i-e))),Ae=p=>p*p*p*(p*(p*6-15)+10);function vi({copy:p,onClose:e,intro:i=!1}){const r=Ce.useRef(null),n=Ce.useRef(null),[s,l]=Ce.useState(i?"intro":"model"),[c,m]=Ce.useState(!0),[v,j]=Ce.useState(!i),F=Ce.useRef({mode:s,furn:c}),B=Ce.useRef(v),N=Ce.useRef(()=>{});Ce.useEffect(()=>{F.current={mode:s,furn:c},N.current()},[s,c]),Ce.useEffect(()=>{var ye;const E=r.current,V=E.parentElement,R=Math.min(innerWidth,innerHeight)<700,q=matchMedia("(prefers-reduced-motion: reduce)").matches,_=new $t({antialias:!0,powerPreference:"high-performance"});_.setPixelRatio(Math.min(devicePixelRatio,R?1.6:1.75)),E.appendChild(_.domElement);const x=di(_,{rooms:p.rooms,m2:p.m2,m:p.m,title:p.title,sub:p.sub});(ye=document.fonts)==null||ye.load('500 40px "IBM Plex Sans Arabic"').then(()=>{x.drawPaper(),N.current()}).catch(()=>{});const b=x.camera;b.near=.05;const M=new Kt(b,_.domElement);M.target.copy(x.target),M.enableDamping=!0,M.dampingFactor=.07,M.rotateSpeed=.7,M.zoomSpeed=.6,M.minDistance=8,M.maxDistance=40,M.maxPolarAngle=Math.PI*.47,M.minPolarAngle=0,M.enablePan=!1,M.autoRotateSpeed=.45;let w=null,G=null;R||(w=new si(_),w.addPass(new ai(x.scene,b)),G=new be(x.scene,b,E.clientWidth,E.clientHeight),G.output=be.OUTPUT.Default,G.blendIntensity=.9,G.updateGtaoMaterial({radius:.7,distanceExponent:1.5,thickness:1,scale:1.1,samples:16}),G.updatePdMaterial({lumaPhi:10,depthPhi:2,normalPhi:3,radius:6,rings:2,samples:16}),w.addPass(G),w.addPass(new oi));const k=x.rooms.map($=>{const U=document.createElement("div");return U.className="re-tag",U.innerHTML=`<b>${p.rooms[$.id]??$.id}</b><span>${$.m2} ${p.m2}</span>`,U.style.opacity="0",n.current.appendChild(U),U}),P=new ee;let z=16/9;const H=()=>{const $=E.clientWidth,U=E.clientHeight;_.setSize($,U,!1),w==null||w.setSize($,U),z=$/U,b.aspect=z,b.updateProjectionMatrix(),N.current()};H();const J=new ResizeObserver(H);J.observe(E);const ne=Math.tan(15*Math.PI/180),we=()=>Math.max(7.9/ne,10/(ne*z)),W={m:i&&!q?0:1,furn:1,walkK:0},d=new Zt,I=new ee,Q=new ee;let se=!i,re=F.current.mode,te=0,ae=0,le=!0,ce=performance.now(),oe=0,X=!1;M.addEventListener("start",()=>{X=!0,M.autoRotate=!1,oe=0,F.current.mode==="intro"&&(F.current.mode="model",l("model")),F.current.mode!=="plan"&&(se=!0)}),M.addEventListener("end",()=>{X=!1});const he=()=>{const $=V.getBoundingClientRect(),U=innerHeight;return Math.min(1,Math.max(0,(U*.95-$.top)/(U*.72)))};function ue($){ae=0;const U=Math.min(.1,($-ce)/1e3);ce=$;const O=F.current.mode;O!==re&&(O==="walk"&&(Q.copy(b.position),te=0,M.enabled=!1,W.walkK=0),re==="walk"&&(M.enabled=!0,b.fov=30,b.updateProjectionMatrix(),b.position.copy(Q),M.target.copy(x.target)),(O==="plan"||O==="model"&&re==="plan")&&(se=!1),re=O,M.autoRotate=!1,oe=0);const fe=O==="plan"?0:O==="intro"?q?1:he():1,_e=W.m;if(O==="intro")W.m+=(fe-W.m)*(1-Math.exp(-U*6));else{const o=U/2.6;W.m=fe>W.m?Math.min(fe,W.m+o):Math.max(fe,W.m-o)}const Y=W.m;if(W.furn+=((F.current.furn?1:0)-W.furn)*(1-Math.exp(-U*4)),x.setPaper(1-Ae(Ie(Y,.1,.36))),x.setParts(Math.max(.006,Ae(Ie(Y,.24,.62))),Ae(Ie(Y,.48,.92))*1.2*W.furn,Ae(Ie(Y,.12,.34)),0),Y>.97&&!B.current&&(B.current=!0,j(!0)),O==="walk"){W.walkK=Math.min(1,W.walkK+U/1.8),te=(te+U/36)%1;const o=Ae(W.walkK);x.walkPos.getPointAt(te,P),x.walkLook.getPointAt(te,I),b.position.lerpVectors(Q,P,o),M.target.lerpVectors(x.target,I,o),b.fov=30+34*o,b.updateProjectionMatrix(),b.lookAt(M.target)}else{if(se)M.update();else{const o=Ae(Ie(Y,.16,1)),h=we();d.radius=h+(21-h)*Ae(Ie(Y,.18,.92)),d.phi=9e-4+(.98-9e-4)*o,d.theta=(Math.PI-.55)*o,M.target.lerp(x.target,1-Math.exp(-U*6)),b.position.copy(M.target).add(P.setFromSpherical(d)),b.lookAt(M.target),O==="model"&&Y>=1&&(se=!0,oe=0)}se&&O==="model"&&!X&&!M.autoRotate&&(oe+=U,oe>5&&(M.autoRotate=!0))}const y=E.clientWidth,ke=E.clientHeight,Ne=O==="walk"?0:Ae(Ie(Y,.86,1));x.rooms.forEach((o,h)=>{P.set(o.x,2.2,o.z).project(b);const u=Ne>.01&&P.z<1&&Math.abs(P.x)<.95&&Math.abs(P.y)<.9,C=k[h];C.style.opacity=u?Ne.toFixed(3):"0",u&&(C.style.transform=`translate(-50%, -50%) translate(${(P.x+1)/2*y}px, ${(1-P.y)/2*ke}px)`)}),w&&Y>.2?w.render():_.render(x.scene,b);const t=Math.abs(W.m-_e)>1e-5||Math.abs(W.m-fe)>1e-4;le&&!document.hidden&&(t||O==="walk"||O==="intro"||se)&&(ae=requestAnimationFrame(ue))}const K=()=>{!ae&&le&&!document.hidden&&(ce=performance.now(),ae=requestAnimationFrame(ue))};N.current=K;const Re=new IntersectionObserver(([$])=>{le=$.isIntersecting,K()});return Re.observe(E),document.addEventListener("visibilitychange",K),K(),()=>{cancelAnimationFrame(ae),Re.disconnect(),J.disconnect(),document.removeEventListener("visibilitychange",K),M.dispose(),k.forEach($=>$.remove()),w==null||w.dispose(),G==null||G.dispose(),x.scene.traverse($=>{const U=$;U.geometry&&U.geometry.dispose();const O=U.material,fe=_e=>{var Y;(Y=_e.map)==null||Y.dispose(),_e.dispose()};Array.isArray(O)?O.forEach(fe):O&&fe(O)}),_.dispose(),_.domElement.remove()}},[p]);const a=s==="intro"?"model":s;return Pe.jsxs("div",{className:`re-film re-live${s==="walk"?" re-walking":""}${v?" re-solid":""}`,children:[Pe.jsx("div",{ref:r,className:"re-canvas"}),Pe.jsx("div",{ref:n,className:"re-tags","aria-hidden":"true"}),Pe.jsxs("div",{className:"re-live-bar",children:[Pe.jsxs("div",{className:"re-seg",role:"group",children:[Pe.jsx("button",{type:"button","aria-pressed":a==="plan",onClick:()=>l("plan"),children:p.plan}),Pe.jsx("button",{type:"button","aria-pressed":a==="model",onClick:()=>l("model"),children:p.model}),Pe.jsx("button",{type:"button","aria-pressed":a==="walk",disabled:!v,onClick:()=>l(s==="walk"?"model":"walk"),children:s==="walk"?p.stopWalk:p.walk})]}),Pe.jsx("button",{type:"button",className:"re-tog","aria-pressed":c,disabled:a!=="model"||!v,onClick:()=>m(E=>!E),children:p.furn}),e&&Pe.jsx("button",{type:"button",className:"re-x",onClick:e,"aria-label":p.close,children:"✕"})]}),Pe.jsx("p",{className:"re-hint",children:s==="walk"?p.walkHint:v?p.hint:p.scroll})]})}export{vi as default};
