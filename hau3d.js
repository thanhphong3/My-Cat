/* Hậu kỳ cho cảnh 3D: khung hình HDR khử răng cưa, quầng sáng nhiều tầng, tia trăng, xoá phông, sóng xung kích, chỉnh màu.
   Kênh alpha của khung chính chứa khoảng cách tới camera (mét), dùng để xoá phông. */
(function (root) {
root.HHau = function (THREE, R) {
  const { max, min, round } = Math, TANG = 5, V2 = (x = 0, y = 0) => new THREE.Vector2(x, y), V3 = (x = 0, y = 0, z = 0) => new THREE.Vector3(x, y, z), V4 = () => new THREE.Vector4();
  const HDR = R.capabilities.isWebGL2 && (R.extensions.has("EXT_color_buffer_float") || R.extensions.has("EXT_color_buffer_half_float")), KIEU = HDR ? THREE.HalfFloatType : THREE.UnsignedByteType;
  const cam = new THREE.OrthographicCamera(-1, 1, 1, -1, 0, 1), sc = new THREE.Scene(), tam = new THREE.BufferGeometry(); tam.setAttribute("position", new THREE.Float32BufferAttribute([-1, -1, 0, 3, -1, 0, -1, 3, 0], 3));
  const tri = new THREE.Mesh(tam, null); tri.frustumCulled = false; sc.add(tri);
  const mk = (uniforms, fragmentShader, o = {}) => new THREE.ShaderMaterial({ uniforms, depthTest: false, depthWrite: false, vertexShader: "varying vec2 vU;void main(){vU=position.xy*.5+.5;gl_Position=vec4(position.xy,0.,1.);}", fragmentShader: "varying vec2 vU;" + fragmentShader, ...o });
  const rt = (w, h, o = {}) => { const t = new THREE.WebGLRenderTarget(max(1, round(w)), max(1, round(h)), { type: KIEU, minFilter: THREE.LinearFilter, magFilter: THREE.LinearFilter, depthBuffer: false, generateMipmaps: false, ...o }); return t; };
  function ve(m, t) { tri.material = m; R.setRenderTarget(t); R.render(sc, cam); }

  /* ---- quầng sáng: thu nhỏ dần 13 mẫu rồi cộng dồn ngược lên */
  const xuong = mk({ t: { value: null }, uP: { value: V2() }, uD: { value: 0 } }, `uniform sampler2D t;uniform vec2 uP;uniform float uD;
    vec3 L(vec2 o){vec3 c=min(texture2D(t,vU+o*uP).rgb,vec3(12.));return c;} vec3 K(vec3 a,vec3 b,vec3 c,vec3 d){vec3 s=(a+b+c+d)*.25;return uD>.5?s/(1.+max(s.r,max(s.g,s.b))*.35):s;}
    void main(){ vec3 a=L(vec2(-2.,2.)),b=L(vec2(0.,2.)),c=L(vec2(2.,2.)),d=L(vec2(-2.,0.)),e=L(vec2(0.)),f=L(vec2(2.,0.)),g=L(vec2(-2.,-2.)),h=L(vec2(0.,-2.)),i=L(vec2(2.,-2.)),j=L(vec2(-1.,1.)),k=L(vec2(1.,1.)),l=L(vec2(-1.,-1.)),m=L(vec2(1.,-1.));
      vec3 r=K(j,k,l,m)*.5+(K(a,b,d,e)+K(b,c,e,f)+K(d,e,g,h)+K(e,f,h,i))*.125;
      if(uD>.5){float q=max(r.r,max(r.g,r.b)),s=clamp(q-.62,0.,.5);s=s*s*1.0;r*=max(s,q-.87)/max(q,1e-4);} gl_FragColor=vec4(max(r,0.),1.); }`);
  const len = mk({ t: { value: null }, uP: { value: V2() }, uK: { value: 1 } }, `uniform sampler2D t;uniform vec2 uP;uniform float uK;void main(){vec3 c=texture2D(t,vU).rgb*4.;for(int i=-1;i<=1;i++)for(int j=-1;j<=1;j++){if(i==0&&j==0)continue;float w=(i==0||j==0)?2.:1.;c+=texture2D(t,vU+vec2(float(i),float(j))*uP).rgb*w;}gl_FragColor=vec4(c/16.*uK,1.);}`, { blending: THREE.CustomBlending, blendSrc: THREE.OneFactor, blendDst: THREE.OneFactor, blendEquation: THREE.AddEquation, transparent: true });
  /* ---- tia sáng toả ra từ mặt trăng, bị vật thể che */
  const tia = mk({ t: { value: null }, uM: { value: V3() } }, `uniform sampler2D t;uniform vec3 uM;void main(){vec2 d=(uM.xy-vU)*.055,p=vU+d*fract(sin(dot(gl_FragCoord.xy,vec2(12.9898,78.233)))*43758.5453);vec3 c=vec3(0.);float w=1.;for(int i=0;i<16;i++){vec3 s=texture2D(t,p).rgb;c+=min(s,vec3(1.5))*w*smoothstep(.55,.0,distance(p,uM.xy));p+=d;w*=.93;}gl_FragColor=vec4(c*.075*uM.z,1.);}`);

  /* ---- ghép cuối */
  const U = { tS: { value: null }, tB: { value: null }, tT: { value: null }, uPx: { value: V2() }, uAs: { value: 1.78 }, uT: { value: 0 }, uBl: { value: .9 }, uXoa: { value: 0 }, uTr: { value: 10 }, uQua: { value: 0 }, uSac: { value: 0 }, uToi: { value: 0 }, uDau: { value: 0 }, uHat: { value: .022 }, uVi: { value: .34 }, uBao: { value: 1.08 }, uTp: { value: 1.06 }, uBt: { value: V3(1, 1, 1) }, uBs: { value: V3(1, 1, 1) }, uSo: { value: [V4(), V4(), V4(), V4()] }, uNen: { value: 0 }, uVach: { value: V2() }, uMan: { value: 0 }, uVien: { value: 0 }, uV0: { value: new THREE.Matrix4() }, uIV: { value: new THREE.Matrix4() }, uCam: { value: V3(0, 0, 0) }, uMo: { value: 0 } };
  const cuoi = mk(U, `uniform sampler2D tS,tB,tT;uniform vec2 uPx;uniform float uAs,uT,uBl,uXoa,uTr,uQua,uSac,uToi,uDau,uHat,uVi,uBao,uTp,uNen,uMan,uVien;uniform vec2 uVach;uniform vec3 uBt,uBs,uCam;uniform vec4 uSo[4];uniform mat4 uV0,uIV;uniform float uMo;
    float hs(vec2 p){return fract(sin(dot(p,vec2(12.9898,78.233)))*43758.5453);}
    void main(){ vec2 uv=vU; for(int i=0;i<4;i++){vec4 s=uSo[i];if(s.w>.001&&uMan<.5){vec2 d=(uv-s.xy)*vec2(uAs,1.);float l=length(d)+1e-4,b=.05+s.z*.16,w=smoothstep(b,0.,abs(l-s.z));uv-=d/l*w*s.w/vec2(uAs,1.);}}
      vec2 c=uv-.5; float r2=dot(c,c); vec4 s0=texture2D(tS,uv); vec3 col=s0.rgb,dm=vec3(1.); float mo=0.;      // dm: phần đã làm tối, mo: độ mờ; tách màu ở rìa phải theo đúng hai thứ này
      if(uXoa>.01){ float k=clamp(abs(s0.a-uTr)/max(s0.a,.5)*1.5-.12,0.,1.)*uXoa; mo=min(1.,k*3.); vec3 a=col;float w=1.; if(k>.02){ for(int i=1;i<22;i++){float f=float(i),q=sqrt(f/22.)*11.*k,t=f*2.39996+hs(gl_FragCoord.xy)*.8;vec4 s=texture2D(tS,uv+vec2(cos(t),sin(t))*q*uPx);float ks=clamp(abs(s.a-uTr)/max(s.a,.5)*1.5-.12,0.,1.),m=s.a>s0.a-.4?1.:smoothstep(0.,.5,ks);m*=1.+min(dot(s.rgb,vec3(.33)),2.)*.9;a+=s.rgb*m;w+=m;} col=a/w; } }
      // nhoè chuyển động: chỉ phông tĩnh (mặt nước và cảnh quanh hồ) bị kéo vệt theo máy, nhân vật vẫn sắc nét
      if(uMo>.01){ vec4 f=uIV*vec4(uv*2.-1.,1.,1.); vec3 w=uCam+normalize(f.xyz/f.w-uCam)*s0.a; float tinh=max(smoothstep(19.5,21.,length(w.xz)),smoothstep(.12,.03,w.y)); vec4 p=uV0*vec4(w,1.);
        if(tinh>.01&&p.w>.05){ vec2 v=(uv-(p.xy/p.w*.5+.5))*uMo; float l=length(v),px=length(v/uPx); v*=min(1.,.07/max(l,1e-5)); if(px>1.){ float j=hs(gl_FragCoord.xy+fract(uT)*37.)-.5,n=1.; vec3 a=s0.rgb; for(int i=0;i<10;i++){ vec4 s=texture2D(tS,uv+v*((float(i)+.5+j)/10.-.5)); float k=smoothstep(.45,.75,s.a/max(s0.a,.1)); a+=min(s.rgb,vec3(6.))*k; n+=k; } float k=tinh*smoothstep(1.,4.,px); col=mix(col,a/n,k); mo=max(mo,k); } } }
      // cảnh tự chạy: viền nét quanh vật ở gần, nền xa tối bớt để nhân vật nổi rõ
      float xa=smoothstep(uTr*1.35,uTr*2.4,s0.a); if(uVien>.01){float q=1.35;float g=min(min(texture2D(tS,uv+vec2(q,0.)*uPx).a,texture2D(tS,uv-vec2(q,0.)*uPx).a),min(texture2D(tS,uv+vec2(0.,q)*uPx).a,texture2D(tS,uv-vec2(0.,q)*uPx).a));float net=smoothstep(.10,.30,(s0.a-g)/max(g,.1))*smoothstep(uTr*1.8,uTr*1.2,g)*uVien;dm*=1.-net*(1.-smoothstep(.6,1.4,max(col.r,max(col.g,col.b))));}
      if(uNen>.01)dm*=mix(vec3(1.),vec3(.34,.38,.50),uNen*xa); col*=dm;
      if(uQua>.002){ vec3 a=col;float j=hs(gl_FragCoord.xy+uT); for(int i=1;i<9;i++)a+=texture2D(tS,uv-c*uQua*(float(i)+j-.5)/8.).rgb; col=mix(col,a/9.,smoothstep(.02,.16,r2)); }
      float ca=uSac*r2; if(ca>.0002){float w=.85*smoothstep(.0002,.0012,ca)*(1.-mo)*(1.-smoothstep(.004,.03,uQua)*smoothstep(.02,.10,r2));col.r=mix(col.r,texture2D(tS,uv-c*ca).r*dm.r,w);col.b=mix(col.b,texture2D(tS,uv+c*ca).b*dm.b,w);}
      vec3 bl=texture2D(tB,uv).rgb; if(uToi>.001){float y=dot(col,vec3(.3,.59,.11));vec3 n=mix(vec3(y),col,.35)*vec3(.20,.24,.42);col=mix(col,mix(n,col*1.05,smoothstep(.62,1.1,max(col.r,max(col.g,col.b)))),uToi);}
      col+=bl*uBl+texture2D(tT,uv).rgb*(1.-uToi*.7);
      float m=max(col.r,max(col.g,col.b)); if(m>.78){float n=.78+.22*(1.-exp(-(m-.78)/.42));col*=n/m;col=mix(col,vec3(n),smoothstep(1.2,5.,m)*.75);}
      float y=dot(col,vec3(.299,.587,.114)); col=mix(vec3(y),col,uBao); col*=mix(uBt,uBs,smoothstep(.05,.75,y)); col=clamp(col,0.,1.); col=mix(col,col*col*(3.-2.*col),uTp-1.);
      float v=smoothstep(.18,.95,length(c*vec2(1.,.92))*1.28); col*=1.-uVi*v;
      if(uVach.x>.01){float n,e;if(uVach.y<.5){float a=atan(c.y,c.x*uAs)*28.;n=hs(vec2(floor(a),floor(uT*22.)));e=smoothstep(.30,.62,length(c*vec2(1.1,1.)))*smoothstep(.5,.1,abs(fract(a)-.5));}else{float a=uv.y*64.,i=floor(a);n=hs(vec2(i,3.));float l=fract(uv.x*.55+uT*(2.2+1.6*hs(vec2(i,9.)))+hs(vec2(i,5.)));e=smoothstep(.16,.44,abs(c.y+.02))*smoothstep(.5,.1,abs(fract(a)-.5))*smoothstep(0.,.35,l)*smoothstep(.55,.35,l);n=n*.5+.5*step(.55,n);}col+=vec3(.80,.94,1.)*step(.72,n)*e*uVach.x*.42*mix(.12,1.,xa);}
      if(uMan>.5){vec2 q=c*vec2(uAs,1.);float an=atan(q.y,q.x)*19.,l=smoothstep(.70,.86,hs(vec2(floor(an),3.)))*smoothstep(.5,.1,abs(fract(an)-.5))*smoothstep(.22,.62,length(q));vec2 o=uPx*max(1.8,.0024/uPx.y);float g=min(min(min(texture2D(tS,uv+vec2(o.x,0.)).a,texture2D(tS,uv-vec2(o.x,0.)).a),min(texture2D(tS,uv+vec2(0.,o.y)).a,texture2D(tS,uv-vec2(0.,o.y)).a)),min(texture2D(tS,uv+o*.7).a,texture2D(tS,uv-o*.7).a)),e=smoothstep(.05,.12,(s0.a-g)/max(g,.1));vec3 to=vec3(.015,.02,.05),sg=vec3(1.,.98,.92);col=mix(mix(to,sg,max(e,smoothstep(.52,.62,y))),mix(sg*.90,to,l*.9),xa);}      // khung mực: bóng đen đặc trên giấy, viền trắng tách nhân vật đứng trước khỏi vật phía sau
      if(uDau>.001){float e=smoothstep(.26,.78,length(c*vec2(1.05,1.))*1.15);col=mix(col,vec3(.62,.03,.06)*(.4+y),e*uDau);}
      col+=(hs(gl_FragCoord.xy+fract(uT)*91.7)-.5)*(uHat+1./255.); gl_FragColor=vec4(col,1.); }`);
  const den = new THREE.DataTexture(new Uint8Array([0, 0, 0, 255]), 1, 1); den.needsUpdate = true;

  let chinh = null, mip = [], tt = null, W = 0, H = 0, Q = null;
  const bo = () => { for (const t of [chinh, tt, ...mip]) if (t) t.dispose(); chinh = tt = null; mip = []; };
  /** w, h: điểm ảnh thật; q: mức chất lượng { hau, aa, tia } */
  function size(w, h, q) {
    w = max(1, round(w)); h = max(1, round(h)); if (w === W && h === H && q === Q) return; W = w; H = h; Q = q; bo(); if (!q.hau) return;
    chinh = rt(w, h, { depthBuffer: true, samples: q.aa }); let a = w / 2, b = h / 2; for (let i = 0; i < TANG && min(a, b) >= 4; i++) { mip.push(rt(a, b)); a /= 2; b /= 2; } if (q.tia) tt = rt(w / 4, h / 4);
    U.uPx.value.set(1 / w, 1 / h); U.uAs.value = w / h;
  }
  /** moon: vị trí mặt trăng trên màn hình (0..1) và độ mạnh của tia */
  function xong(moon) {
    let s = chinh; mip.forEach((t, i) => { xuong.uniforms.t.value = s.texture; xuong.uniforms.uP.value.set(1 / s.width, 1 / s.height); xuong.uniforms.uD.value = i ? 0 : 1; ve(xuong, t); s = t; });
    const t0 = tt && moon.z > .01; if (t0) { tia.uniforms.t.value = mip[min(1, mip.length - 1)].texture; tia.uniforms.uM.value.copy(moon); ve(tia, tt); }
    for (let i = mip.length - 1; i > 0; i--) { len.uniforms.t.value = mip[i].texture; len.uniforms.uP.value.set(1 / mip[i].width, 1 / mip[i].height); len.uniforms.uK.value = .92; ve(len, mip[i - 1]); }
    U.tS.value = chinh.texture; U.tB.value = mip[0].texture; U.tT.value = t0 ? tt.texture : den; ve(cuoi, null);
  }
  return { U, size, xong, get chinh() { return chinh; }, HDR, KIEU, rt };
};
})(typeof self !== "undefined" ? self : this);
