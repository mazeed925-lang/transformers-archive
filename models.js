/* Procedural, original Cybertron Archive models. No external libraries required. */
const Cybertron3D = (() => {
  const pi=Math.PI, clamp=(v,a,b)=>Math.max(a,Math.min(b,v));
  const sub=(a,b)=>a.map((v,i)=>v-b[i]);
  const dot=(a,b)=>a.reduce((s,v,i)=>s+v*b[i],0);
  const cross=(a,b)=>[a[1]*b[2]-a[2]*b[1],a[2]*b[0]-a[0]*b[2],a[0]*b[1]-a[1]*b[0]];
  const norm=a=>{const l=Math.hypot(...a)||1;return a.map(v=>v/l);};
  const rgb=h=>[1,3,5].map(i=>parseInt(h.slice(i,i+2),16)/255);
  function rotate(p,r){
    let [x,y,z]=p;
    let c=Math.cos(r[0]),s=Math.sin(r[0]);[y,z]=[y*c-z*s,y*s+z*c];
    c=Math.cos(r[1]);s=Math.sin(r[1]);[x,z]=[x*c+z*s,-x*s+z*c];
    c=Math.cos(r[2]);s=Math.sin(r[2]);return [x*c-y*s,x*s+y*c,z];
  }
  function makeModel(ch){
    const out=[], colors={};
    const [main,secondary,steel,glow]=ch.palette;
    const dark='#17212b',black='#0a121b',edge='#536372',silver='#a7b6c2',glass='#263e50',warm='#b38b4f';
    const color=h=>colors[h]||(colors[h]=rgb(h));
    function vertex(p,n,col,rough){out.push(...p,...n,...color(col),rough);}
    function emit(points,normals,indices,pos,rot,col,rough){
      const pp=points.map(p=>rotate(p,rot).map((v,i)=>v+pos[i]));
      const nn=normals.map(n=>rotate(n,rot));
      for(const i of indices)vertex(pp[i],nn[i],col,rough);
    }
    // Rounded chamfers catch a narrow highlight along every armor plate.
    function box(pos,size,col,r=.035,rot=[0,0,0],taper=1,rough=.43){
      const h=size.map(x=>x/2),b=Math.min(r,...h.map(x=>x*.8));
      const points=[],normals=[],indices=[];
      for(let a=0;a<3;a++)for(const sign of [-1,1]){
        const u=(a+1)%3,v=(a+2)%3,base=points.length;
        const us=[-h[u],-h[u]+b,h[u]-b,h[u]],vs=[-h[v],-h[v]+b,h[v]-b,h[v]];
        for(let j=0;j<4;j++)for(let i=0;i<4;i++){
          const p=[0,0,0];p[a]=sign*h[a];p[u]=us[i];p[v]=vs[j];
          const core=p.map((x,k)=>clamp(x,-h[k]+b,h[k]-b));
          const n=norm(sub(p,core));const q=core.map((x,k)=>x+n[k]*b);
          const t=1+(taper-1)*clamp((q[1]+h[1])/(2*h[1]),0,1);
          q[0]*=t;q[2]*=t;
          points.push(q);normals.push(n);
        }
        for(let j=0;j<3;j++)for(let i=0;i<3;i++){
          const k=base+j*4+i;
          indices.push(...(sign>0?[k,k+1,k+4,k+1,k+5,k+4]:[k,k+4,k+1,k+1,k+4,k+5]));
        }
      }
      emit(points,normals,indices,pos,rot,col,rough);
    }
    function cyl(pos,rad,len,col,rot=[0,0,0],radTop=rad,segments=16,rough=.38){
      const p=[],n=[],ix=[];
      for(let i=0;i<=segments;i++){
        const a=i*2*pi/segments,x=Math.cos(a),z=Math.sin(a);
        p.push([rad*x,-len/2,rad*z],[radTop*x,len/2,radTop*z]);
        n.push(norm([x,(rad-radTop)/len,z]),norm([x,(rad-radTop)/len,z]));
        if(i<segments){const k=2*i;ix.push(k,k+1,k+2,k+1,k+3,k+2);}
      }
      for(const side of [-1,1]){
        const base=p.length,rr=side<0?rad:radTop;
        p.push([0,side*len/2,0]);n.push([0,side,0]);
        for(let i=0;i<=segments;i++){const a=i*2*pi/segments;p.push([rr*Math.cos(a),side*len/2,rr*Math.sin(a)]);n.push([0,side,0]);}
        for(let i=0;i<segments;i++)ix.push(base,base+i+1,base+i+2);
      }
      emit(p,n,ix,pos,rot,col,rough);
    }
    // Beveled polygon armor has flat machined faces and separate edge normals.
    function plate(xy,z,depth,col,b=.025,rough=.4){
      const center=xy.reduce((a,p)=>[a[0]+p[0]/xy.length,a[1]+p[1]/xy.length],[0,0]);
      const inner=xy.map(([x,y])=>{
        const d=Math.hypot(x-center[0],y-center[1])||1;
        return [x+(center[0]-x)*b/d,y+(center[1]-y)*b/d,z];
      });
      const rim=xy.map(([x,y])=>[x,y,z-b]),back=xy.map(([x,y])=>[x,y,z-depth]);
      const points=[],normals=[],indices=[];
      function face(poly,n){
        const k=points.length;
        points.push(...poly);normals.push(...poly.map(()=>n));
        for(let i=1;i<poly.length-1;i++)indices.push(k,k+i,k+i+1);
      }
      face(inner,[0,0,1]);face(back,[0,0,-1]);
      for(let i=0;i<xy.length;i++){
        const j=(i+1)%xy.length;
        for(const q of [[inner[i],inner[j],rim[j],rim[i]],[rim[i],rim[j],back[j],back[i]]]){
          let n=norm(cross(sub(q[1],q[0]),sub(q[2],q[0])));
          const mid=q.reduce((a,p)=>a.map((v,k)=>v+p[k]/4),[0,0,0]);
          if(dot(n,[mid[0]-center[0],mid[1]-center[1],q[0]===inner[i] ? .02 : 0])<0)n=n.map(v=>-v);
          face(q,n);
        }
      }
      emit(points,normals,indices,[0,0,0],[0,0,0],col,rough);
    }
    const panel=(x,y,s,coords,z,d,col,b=.025,rough=.4)=>
      plate(coords.map(([u,v])=>[x+s*u,y+v]),z,d,col,b,rough);
    const front=[pi/2,0,0],side=[0,0,pi/2];
    const bolt=(x,y,z,r=.035)=>{
      cyl([x,y,z],r,.035,edge,front,r,12);
      cyl([x,y,z+.022],r*.59,.018,silver,front,r*.59,6);
      box([x,y,z+.035],[r*.65,.009,.008],black,.002,[0,0,.45]);
    };
    const wheel=(x,y,z,r,s)=>{
      cyl([x,y,z],r,.18,black,side,r,24,.7);
      cyl([x+s*.1,y,z],r*.69,.045,edge,side,r*.69,20);
      cyl([x+s*.13,y,z],r*.47,.045,steel,side,r*.47,12);
      cyl([x+s*.16,y,z],r*.19,.05,dark,side,r*.19,8);
    };
    const heavy=['heavy','tyrant','dino'].includes(ch.form),wing=['wing','beast'].includes(ch.form);
    const wide=heavy?1.12:1, headY=3.72;
    // Internal frame, waist and torso.
    box([0,2.73,0],[1.30*wide,1.04,.67],dark,.13,[0,0,0],1.13,.65);
    box([0,2.83,.17],[1.16*wide,.78,.55],main,.10,[0,0,0],1.1);
    box([0,2.28,0],[.79,.42,.53],black,.07);
    for(let i=0;i<3;i++)box([0,2.14+i*.12,.27],[.68,.075,.10],i===1?edge:steel,.02);
    box([0,1.99,0],[.95,.38,.58],main,.08);
    box([0,2.04,.33],[.39,.26,.13],steel,.05);
    box([0,2.05,.41],[.19,.14,.045],secondary,.025);
    // Layered breastplates, inset windows and fasteners.
    for(const s of [-1,1]){
      const x=s*.34*wide;
      const window=['prime','bee','command','medic'].includes(ch.form);
      panel(x,2.94,s,[[-.30,.15],[-.22,.29],[.24,.26],[.31,.12],[.27,-.23],[-.22,-.28],[-.31,-.15]],.59,.19,main,.035,.31);
      panel(x,2.99,s,[[-.25,.13],[-.19,.21],[.21,.18],[.25,.09],[.22,-.17],[-.21,-.19]],.625,.052,black,.018);
      panel(x,3.00,s,[[-.21,.11],[-.16,.16],[.18,.14],[.21,.07],[.18,-.13],[-.18,-.15]],.65,.036,window?glass:secondary,.018,window?.12:.34);
      if(window){
        box([x-s*.10,3.02,.663],[.014,.21,.012],'#678495',.004,[0,0,-.22]);
        box([x,2.68,.53],[.43*wide,.045,.065],steel,.014);
      }else{
        for(let j=0;j<3;j++)box([x,2.91+j*.075,.669],[.30*wide,.022,.022],dark,.008,[0,0,s*.08]);
      }
      for(let j=0;j<3;j++)box([x+s*(j-1)*.10,2.735,.615],[.067,.015,.015],edge,.004,[0,0,s*.05]);
      bolt(x+s*.21,2.75,.60,.027);
      box([s*.51*wide,2.45,.34],[.22,.28,.22],main,.04,[0,0,s*.20]);
      // Back panels remain visible when the model is turned.
      box([s*.34,2.83,-.39],[.58,.79,.25],secondary,.06,[0,0,s*.04]);
      for(let j=0;j<4;j++)box([s*.34,2.57+j*.16,-.53],[.42,.055,.065],edge,.018);
    }
    box([0,2.64,.48],[.26,.42,.19],steel,.055,[0,0,0],.78);
    for(let i=-1;i<=1;i++)box([i*.06,2.65,.585],[.025,.25,.025],dark,.009);
    cyl([0,3.30,0],.21,.24,dark);
    cyl([0,3.37,0],.16,.15,steel);
    // Helmet and inset face.
    box([0,headY,0],[.61,.61,.54],main,.13,[0,0,0],.90);
    box([0,3.76,.245],[.51,.26,.13],dark,.048);
    plate([[-.29,3.91],[-.19,4.025],[.19,4.025],[.29,3.91],[.24,3.85],[-.24,3.85]],.29,.11,main,.022,.30);
    box([0,4.00,.02],[.18,.10,.47],secondary,.03);
    plate([[-.09,3.91],[-.075,4.04],[.075,4.04],[.09,3.91],[0,3.87]],.335,.065,secondary,.018,.30);
    if(ch.form==='cyclops'){
      cyl([0,3.76,.34],.105,.08,edge,front);
      cyl([0,3.76,.39],.067,.04,glow,front,.067,20,.12);
    }else if(['visor','bee'].includes(ch.form)){
      box([0,3.76,.33],[.43,.105,.07],glow,.035,[0,0,0],1,.14);
    }else for(const s of [-1,1]){
      panel(0,3.76,s,[[.045,.01],[.23,.065],[.24,-.015],[.065,-.055]],.368,.038,glow,.012,.15);
      panel(0,3.82,s,[[.025,.00],[.20,.065],[.27,.03],[.21,-.015],[.045,-.035]],.38,.08,main,.014,.28);
    }
    const mask=['prime','command','tyrant','medic','heavy'].includes(ch.form);
    plate([[-.235,3.67],[-.14,3.70],[0,3.66],[.14,3.70],[.235,3.67],[.19,3.48],[0,3.40],[-.19,3.48]],.395,.19,mask?steel:edge,.026,.30);
    if(mask){
      plate([[-.055,3.67],[.055,3.67],[.042,3.47],[0,3.43],[-.042,3.47]],.424,.047,silver,.012,.25);
      for(const s of [-1,1]){
        panel(s*.14,3.56,s,[[-.05,.10],[.045,.12],[.06,-.03],[.00,-.095],[-.04,-.07]],.415,.04,edge,.013,.32);
        box([s*.15,3.56,.429],[.018,.12,.015],dark,.005,[0,0,s*.22]);
      }
    }else{
      box([0,3.53,.39],[.23,.035,.035],dark,.012);
      box([0,3.60,.39],[.065,.09,.07],steel,.018);
    }
    for(const s of [-1,1]){
      panel(0,3.72,s,[[.22,.16],[.32,.12],[.34,-.04],[.26,-.18],[.21,-.12]],.315,.12,main,.018,.32);
      cyl([s*.32,3.69,0],.13,.11,edge,side,.13,12);
      cyl([s*.38,3.69,0],.075,.045,secondary,side,.075,12);
      if(['prime','command','fins','crest','tyrant','dino'].includes(ch.form)){
        box([s*.31,3.98,-.015],[.105,.39,.19],secondary,.027,[0,0,s*-.28],.48);
      }
      // Shoulder joints and articulated arms.
      const sx=s*(.79*wide);
      cyl([sx,3.03,0],.23,.30,dark,side,.23,20);
      box([s*(.91*wide),3.10,.01],[.49,.43,.65],main,.085,[0,0,s*-.07],1.12);
      box([s*(.91*wide),3.31,.01],[.43,.095,.57],secondary,.032);
      panel(s*(.91*wide),3.10,s,[[-.23,.07],[-.16,.19],[.18,.15],[.23,.04],[.17,-.15],[-.17,-.17]],.385,.09,main,.024,.31);
      panel(s*(.91*wide),3.10,s,[[-.16,.06],[-.11,.12],[.13,.10],[.16,.02],[.12,-.10],[-.13,-.11]],.404,.035,secondary,.013,.36);
      for(let j=-1;j<=1;j++)box([s*(.91*wide)+j*.09,3.10,.374],[.035,.15,.025],dark,.009,[0,0,-.18]);
      bolt(s*(1.07*wide),3.02,.38,.026);
      box([s*(.99*wide),2.70,0],[.34,.48,.39],edge,.07,[0,0,s*.10]);
      for(const dx of [-.095,.095]){
        cyl([s*.99*wide+dx,2.69,.19],.036,.34,steel);
        cyl([s*.99*wide+dx,2.57,.19],.049,.12,dark);
      }
      cyl([s*(1.02*wide),2.46,0],.17,.34,dark,side);
      box([s*(1.04*wide),2.20,.02],[.44,.55,.48],main,.075,[0,0,s*.08],1.05);
      panel(s*(1.04*wide),2.23,s,[[-.19,.16],[-.12,.27],[.17,.20],[.21,-.13],[.13,-.26],[-.16,-.22]],.32,.11,main,.028,.32);
      panel(s*(1.04*wide),2.23,s,[[-.13,.12],[-.08,.19],[.12,.14],[.14,-.13],[-.10,-.17]],.35,.045,secondary,.018,.34);
      for(let j=0;j<3;j++)box([s*(1.04*wide),2.12+j*.095,.365],[.20,.022,.018],edge,.006);
      cyl([s*(1.06*wide),1.91,.02],.13,.14,steel);
      box([s*(1.06*wide),1.76,.04],[.33,.27,.35],dark,.045);
      for(let j=0;j<4;j++){
        box([s*(1.06*wide)+(j-1.5)*.075,1.70,.19],[.063,.16,.13],steel,.023);
      }
      // Thighs, knee pivots, shin armor and feet.
      box([s*.29,1.75,0],[.37,.30,.43],dark,.06);
      box([s*.31,1.46,.01],[.40,.54,.45],steel,.07,[0,0,s*.035]);
      panel(s*.31,1.49,s,[[-.16,.16],[-.10,.23],[.14,.19],[.16,-.12],[.07,-.21],[-.14,-.18]],.30,.09,main,.023,.30);
      cyl([s*.32,1.15,0],.19,.45,dark,side);
      panel(s*.32,1.14,s,[[-.18,.06],[-.12,.15],[.13,.13],[.19,.02],[.11,-.13],[-.12,-.14]],.36,.20,secondary,.024,.32);
      bolt(s*.32,1.14,.36,.035);
      box([s*.33,.69,0],[.43,.72,.48],main,.075,[0,0,0],.87);
      panel(s*.33,.72,s,[[-.19,.25],[-.11,.35],[.15,.30],[.20,.11],[.14,-.30],[-.12,-.33]],.32,.10,secondary,.028,.32);
      panel(s*.33,.75,s,[[-.10,.18],[-.06,.25],[.10,.20],[.11,-.08],[.05,-.23],[-.08,-.24]],.34,.03,main,.012,.35);
      for(let j=0;j<3;j++)box([s*.33,.55+j*.11,.352],[.16,.018,.018],edge,.005);
      box([s*.33,.25,0],[.30,.24,.36],dark,.04);
      box([s*.33,.14,.13],[.48,.23,.76],secondary,.065);
      box([s*.33,.20,.38],[.42,.14,.30],main,.04);
      for(const dx of [-.12,.12])box([s*.33+dx,.279,.39],[.013,.012,.19],edge,.004);
      box([s*.33,.045,.13],[.49,.07,.77],dark,.025);
      if(['Truck','Car','Sports car','Police car','Armored vehicle'].some(v=>ch.alt.toLowerCase().includes(v.toLowerCase()))){
        wheel(s*.57,.72,-.12,.21,s);
        wheel(s*(1.10*wide),2.83,-.17,.17,s);
      }
      if(wing||['dino','crest','tyrant'].includes(ch.form)){
        box([s*.68,3.13,-.39],[.27,.98,.19],secondary,.055,[0,0,s*-.55],.42);
        box([s*.81,3.17,-.44],[.25,.80,.13],main,.04,[0,0,s*-.60],.40);
      }
      bolt(s*.56,3.17,.45,.024);
      bolt(s*(.91*wide),3.22,.41,.022);
      bolt(s*(1.04*wide),2.04,.36,.021);
      bolt(s*.33,.93,.34,.022);
      for(let j=0;j<2;j++)box([s*(.47+j*.055),2.48,.46],[.024,.10,.025],dark,.008,[0,0,s*-.15]);
    }
    if(ch.form==='bee'){
      for(const s of [-1,1])box([s*.38,3.96,-.05],[.06,.27,.10],secondary,.018,[0,0,s*-.25],.55);
    }
    if(wing){
      for(const s of [-1,1]){
        box([s*.78,3.15,-.55],[.18,.84,.15],steel,.025,[0,0,s*-.56],.55);
        box([s*.91,3.21,-.58],[.13,.65,.12],secondary,.024,[0,0,s*-.58],.48);
      }
    }
    if(['beast','dino'].includes(ch.form)){
      for(const s of [-1,1]){
        panel(0,3.70,s,[[.21,.18],[.34,.32],[.37,.13],[.27,.02]],.22,.16,secondary,.018,.32);
        panel(s*.34,2.98,s,[[-.20,.11],[.08,.20],[.22,.02],[.12,-.16],[-.15,-.15]],.69,.055,main,.023,.30);
      }
    }
    return new Float32Array(out);
  }
  function perspective(fov,aspect,near,far){
    const f=1/Math.tan(fov/2),d=near-far;
    return [f/aspect,0,0,0, 0,f,0,0, 0,0,(far+near)/d,-1, 0,0,2*far*near/d,0];
  }
  function lookAt(eye,at){
    const z=norm(sub(eye,at)),x=norm(cross([0,1,0],z)),y=cross(z,x);
    return [x[0],y[0],z[0],0,x[1],y[1],z[1],0,x[2],y[2],z[2],0,-dot(x,eye),-dot(y,eye),-dot(z,eye),1];
  }
  function mul(a,b){
    const o=Array(16).fill(0);
    for(let c=0;c<4;c++)for(let r=0;r<4;r++)for(let k=0;k<4;k++)o[c*4+r]+=a[k*4+r]*b[c*4+k];
    return o;
  }
  const vertexSource='attribute vec3 aPos; attribute vec3 aNormal; attribute vec3 aColor; attribute float aRough; uniform mat4 uVP; varying vec3 vPos; varying vec3 vNormal; varying vec3 vColor; varying float vRough; void main(){vPos=aPos;vNormal=aNormal;vColor=aColor;vRough=aRough;gl_Position=uVP*vec4(aPos,1.0);}';
  const fragmentSource='precision mediump float; varying vec3 vPos; varying vec3 vNormal; varying vec3 vColor; varying float vRough; uniform vec3 uEye; void main(){ if(vRough<0.0){float d=length(vPos.xz);float fade=1.0-smoothstep(2.0,7.0,d);float gx=abs(fract(vPos.x*2.0+0.5)-0.5);float gz=abs(fract(vPos.z*2.0+0.5)-0.5);float grid=1.0-smoothstep(0.0,0.035,min(gx,gz));float sh=exp(-2.6*(vPos.x*vPos.x+1.8*vPos.z*vPos.z));vec3 c=mix(vec3(0.12,0.19,0.25),vec3(0.30,0.49,0.60),grid*0.55);c*=1.0-sh*0.78;gl_FragColor=vec4(c,fade*0.85);return;} vec3 n=normalize(vNormal);vec3 v=normalize(uEye-vPos);vec3 l=normalize(vec3(0.45,0.85,0.70));vec3 rim=normalize(vec3(-0.75,0.4,-0.6));vec3 fill=normalize(vec3(-0.8,0.15,0.55));float key=max(dot(n,l),0.0);float back=max(dot(n,rim),0.0);float f=max(dot(n,fill),0.0);float sp=pow(max(dot(n,normalize(l+v)),0.0),mix(85.0,15.0,vRough));float sr=pow(max(dot(n,normalize(rim+v)),0.0),25.0);float brush=0.985+0.015*sin(vPos.y*210.0+sin(vPos.x*43.0));vec3 ambient=mix(vec3(0.19,0.23,0.29),vec3(0.32,0.38,0.45),n.y*0.5+0.5);vec3 c=vColor*(ambient+key*vec3(0.78,0.73,0.66)+f*vec3(0.18,0.28,0.38)+back*vec3(0.20,0.40,0.56))*brush; c+=sp*vec3(0.48,0.47,0.44)*(1.0-vRough*0.5)+sr*vec3(0.18,0.35,0.48);gl_FragColor=vec4(c,1.0);}';
  const detailedFragment=fragmentSource
    .replace('precision mediump float;','#ifdef GL_FRAGMENT_PRECISION_HIGH\nprecision highp float;\n#else\nprecision mediump float;\n#endif\n')
    .replace('gl_FragColor=vec4(c,1.0);',`
      vec3 refl=reflect(-v,n);
      float neutral=1.0-smoothstep(0.08,0.34,max(max(vColor.r,vColor.g),vColor.b)-min(min(vColor.r,vColor.g),vColor.b));
      float strip=smoothstep(0.58,0.72,refl.y)*(1.0-smoothstep(0.78,0.91,refl.y));
      float fres=pow(1.0-max(dot(n,v),0.0),3.0);
      c+=vec3(0.22,0.30,0.37)*strip*(0.12+neutral*0.28);
      c+=vec3(0.13,0.19,0.25)*fres*(0.35+neutral*0.40);
      float grain=fract(sin(dot(floor(vPos*240.0),vec3(12.9898,78.233,37.719)))*4375.5453);
      c*=0.965+0.055*grain;
      gl_FragColor=vec4(c,1.0);
    `);
  function create(canvas){
    const gl=canvas.getContext('webgl',{alpha:true,antialias:true,preserveDrawingBuffer:true});
    if(!gl)return null;
    function shader(type,src){
      const s=gl.createShader(type);gl.shaderSource(s,src);gl.compileShader(s);
      if(!gl.getShaderParameter(s,gl.COMPILE_STATUS))throw Error(gl.getShaderInfoLog(s));
      return s;
    }
    let program;
    try{
      program=gl.createProgram();gl.attachShader(program,shader(gl.VERTEX_SHADER,vertexSource));
      gl.attachShader(program,shader(gl.FRAGMENT_SHADER,detailedFragment));gl.linkProgram(program);
      if(!gl.getProgramParameter(program,gl.LINK_STATUS))throw Error(gl.getProgramInfoLog(program));
    }catch(e){return null;}
    gl.useProgram(program);
    const attrs=['aPos','aNormal','aColor','aRough'].map(x=>gl.getAttribLocation(program,x));
    const vp=gl.getUniformLocation(program,'uVP'),eyeLoc=gl.getUniformLocation(program,'uEye');
    const modelBuffer=gl.createBuffer(),floorBuffer=gl.createBuffer();
    const floor=[];
    for(const [x,z] of [[-8,-8],[-8,8],[8,-8],[8,-8],[-8,8],[8,8]])floor.push(x,-.035,z,0,1,0,0,0,0,-1);
    gl.bindBuffer(gl.ARRAY_BUFFER,floorBuffer);gl.bufferData(gl.ARRAY_BUFFER,new Float32Array(floor),gl.STATIC_DRAW);
    let count=0;
    function bind(buf){
      gl.bindBuffer(gl.ARRAY_BUFFER,buf);
      for(let i=0;i<4;i++){
        gl.enableVertexAttribArray(attrs[i]);
        gl.vertexAttribPointer(attrs[i],i===3?1:3,gl.FLOAT,false,40,[0,12,24,36][i]);
      }
    }
    return {
      model(ch){const data=makeModel(ch);count=data.length/10;gl.bindBuffer(gl.ARRAY_BUFFER,modelBuffer);gl.bufferData(gl.ARRAY_BUFFER,data,gl.STATIC_DRAW);},
      draw(yaw=0,pitch=.12,distance=7.4,targetY=2.04,floorOn=true){
        const w=canvas.width,h=canvas.height;if(!w||!h||!count)return;
        const eye=[Math.sin(yaw)*Math.cos(pitch)*distance,targetY+Math.sin(pitch)*distance,Math.cos(yaw)*Math.cos(pitch)*distance];
        const mat=mul(perspective(38*pi/180,w/h,.1,60),lookAt(eye,[0,targetY,0]));
        gl.viewport(0,0,w,h);gl.clearColor(0,0,0,0);gl.clear(gl.COLOR_BUFFER_BIT|gl.DEPTH_BUFFER_BIT);
        gl.useProgram(program);gl.uniformMatrix4fv(vp,false,new Float32Array(mat));gl.uniform3fv(eyeLoc,eye);
        gl.enable(gl.DEPTH_TEST);
        if(floorOn){
          gl.enable(gl.BLEND);gl.blendFunc(gl.SRC_ALPHA,gl.ONE_MINUS_SRC_ALPHA);gl.depthMask(false);
          bind(floorBuffer);gl.drawArrays(gl.TRIANGLES,0,6);gl.depthMask(true);gl.disable(gl.BLEND);
        }
        bind(modelBuffer);gl.drawArrays(gl.TRIANGLES,0,count);
      },
      dispose(){gl.deleteBuffer(modelBuffer);gl.deleteBuffer(floorBuffer);gl.deleteProgram(program);const ext=gl.getExtension('WEBGL_lose_context');if(ext)ext.loseContext();}
    };
  }
  return {create};
})();
