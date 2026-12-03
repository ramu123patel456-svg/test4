import * as THREE from 'three';
import { GLTFLoader } from 'three/addons/loaders/GLTFLoader.js';

const loading=document.querySelector('#loading');
const scene=new THREE.Scene();scene.background=new THREE.Color(0x090817);scene.fog=new THREE.FogExp2(0x100b25,.012);
const camera=new THREE.PerspectiveCamera(58,innerWidth/innerHeight,.1,500);camera.position.set(0,7,22);
const renderer=new THREE.WebGLRenderer({antialias:innerWidth>700,alpha:false,powerPreference:'high-performance'});
renderer.setSize(innerWidth,innerHeight);renderer.setPixelRatio(Math.min(devicePixelRatio,1.5));renderer.outputColorSpace=THREE.SRGBColorSpace;renderer.toneMapping=THREE.ACESFilmicToneMapping;renderer.toneMappingExposure=1.25;renderer.domElement.className='webgl';document.body.prepend(renderer.domElement);
scene.add(new THREE.HemisphereLight(0xb9c7ff,0x21142c,1.5));
const moon=new THREE.DirectionalLight(0xffd9ef,2.2);moon.position.set(-12,20,10);scene.add(moon);
const pinkLight=new THREE.PointLight(0xff70c7,35,45);pinkLight.position.set(0,5,0);scene.add(pinkLight);
const violetLight=new THREE.PointLight(0x796bff,25,55);violetLight.position.set(12,3,-18);scene.add(violetLight);

const mat=(color,rough=.8,metal=0)=>new THREE.MeshStandardMaterial({color,roughness:rough,metalness:metal});
const stone=mat(0x56506e),grass=mat(0x263c45),darkGrass=mat(0x182d38),waterMat=new THREE.ShaderMaterial({
  uniforms:{time:{value:0}},vertexShader:`varying vec2 vUv; varying vec3 vPos; void main(){vUv=uv;vec3 p=position;p.z+=sin(p.x*2.0+time)*.045+cos(p.y*2.8+time*1.3)*.035;vPos=p;gl_Position=projectionMatrix*modelViewMatrix*vec4(p,1.);}`,
  fragmentShader:`uniform float time;varying vec2 vUv;varying vec3 vPos;void main(){float w=sin(vUv.x*34.+time*1.8)*cos(vUv.y*28.-time)*.5+.5;vec3 a=vec3(.08,.24,.36),b=vec3(.3,.22,.55);gl_FragColor=vec4(mix(a,b,w)*(.8+w*.45),.88);}`,transparent:true
});
function island(x,y,z,s=1){
 const g=new THREE.Group();g.position.set(x,y,z);g.scale.setScalar(s);scene.add(g);
 const top=new THREE.Mesh(new THREE.CylinderGeometry(4.8,3.7,1.1,9,1),grass);top.position.y=0;g.add(top);
 const belly=new THREE.Mesh(new THREE.ConeGeometry(3.8,5.2,9),stone);belly.position.y=-2.8;belly.rotation.y=.2;g.add(belly);
 const turf=new THREE.Mesh(new THREE.CylinderGeometry(4.85,4.5,.18,9),darkGrass);turf.position.y=.58;g.add(turf);
 // Crystal cluster
 for(let i=0;i<4;i++){const c=new THREE.Mesh(new THREE.OctahedronGeometry(.28+Math.random()*.25),new THREE.MeshStandardMaterial({color:i%2?0x9d79ff:0xff8dcb,emissive:i%2?0x5935bb:0x9c286b,emissiveIntensity:1.7,roughness:.25}));c.position.set((Math.random()-.5)*6,.8+Math.random()*1.4,(Math.random()-.5)*6);g.add(c);}
 return g;
}
const islands=[island(0,0,0,1.2),island(-12,-3,-18,.62),island(13,-4,-25,.8),island(-4,-8,-42,.7),island(16,-9,-52,.55)];
// Bridge path pieces between the main island and the portal isle.
const loader=new GLTFLoader();const assetRoot='assets/models/castle/';
const models={};
const names=['tower-square-base','tower-square-mid','tower-square-top','tower-square-roof','tower-hexagon-base','tower-hexagon-mid','tower-hexagon-roof','bridge-straight','bridge-straight-pillar','bridge-draw','rocks-large','rocks-small','flag'];
const loadModel=name=>new Promise(resolve=>loader.load(assetRoot+name+'.glb',g=>{models[name]=g.scene;resolve(g.scene)},undefined,()=>resolve(null)));
await Promise.all(names.map(loadModel));
function addModel(name,pos,scale=1,rot=0){const src=models[name];if(!src)return null;const m=src.clone(true);m.position.set(...pos);m.scale.setScalar(scale);m.rotation.y=rot;scene.add(m);return m;}
// A small modular castle silhouette, built from the actual supplied Kenney GLBs.
addModel('tower-square-base',[-2,.55,-2],1.35);addModel('tower-square-mid',[-2,2.1,-2],1.35);addModel('tower-square-top',[-2,3.7,-2],1.35);addModel('tower-square-roof',[-2,5.1,-2],1.35);
addModel('tower-hexagon-base',[2,.55,-4],1.05);addModel('tower-hexagon-mid',[2,1.9,-4],1.05);addModel('tower-hexagon-roof',[2,3.35,-4],1.05);
addModel('flag',[-2,6.6,-2],1.3);
for(let i=0;i<3;i++){addModel('rocks-large',[-3+i*2,.7,3+i*.4],.8,i*.8);addModel('rocks-small',[3+i*1.2,.65,1-i],.7,i);}
for(let i=0;i<3;i++)addModel('bridge-straight',[5+i*2,-.1,-5-i*4],.75,-.35);

// Heart portal: custom layered torus + shader surface.
const portal=new THREE.Group();portal.position.set(0,1.2,-15);scene.add(portal);
const ring=new THREE.Mesh(new THREE.TorusGeometry(3.0,.22,16,100),new THREE.MeshStandardMaterial({color:0xf5b5e8,emissive:0xb72d8d,emissiveIntensity:2.5,metalness:.5,roughness:.25}));portal.add(ring);
const inner=new THREE.Mesh(new THREE.CircleGeometry(2.75,64),new THREE.ShaderMaterial({uniforms:{time:{value:0}},vertexShader:`varying vec2 vUv;void main(){vUv=uv;gl_Position=projectionMatrix*modelViewMatrix*vec4(position,1.);}`,fragmentShader:`uniform float time;varying vec2 vUv;void main(){vec2 p=vUv-.5;float r=length(p);float a=atan(p.y,p.x);float wave=sin(a*7.+r*42.-time*2.)*.5+.5;float glow= smoothstep(.5,.02,r);vec3 c=mix(vec3(.12,.08,.34),vec3(.95,.28,.68),wave*.55+glow*.35);gl_FragColor=vec4(c, .85);}`,transparent:true,side:THREE.DoubleSide}));inner.position.z=-.12;portal.add(inner);
for(let i=0;i<18;i++){const a=i/18*Math.PI*2;const rune=new THREE.Mesh(new THREE.BoxGeometry(.08,.35,.08),new THREE.MeshBasicMaterial({color:0xffb9e6}));rune.position.set(Math.cos(a)*3.1,Math.sin(a)*3.1,.05);rune.rotation.z=a;portal.add(rune);}
// Waterfall ribbons, simple animated translucent strips below floating land.
const falls=[];for(let i=0;i<4;i++){const geo=new THREE.PlaneGeometry(.7,5,1,20);const m=new THREE.Mesh(geo,new THREE.MeshBasicMaterial({color:i%2?0x8d8cff:0x75dfff,transparent:true,opacity:.35,side:THREE.DoubleSide}));m.position.set(-2+i*1.3,-4.5,-1-i*.7);m.rotation.y=-.2;scene.add(m);falls.push(m);}
// Star / magic particles.
const count=850, positions=new Float32Array(count*3), velocities=[];
for(let i=0;i<count;i++){positions[i*3]=(Math.random()-.5)*90;positions[i*3+1]=(Math.random()-.5)*45;positions[i*3+2]=-Math.random()*95;velocities.push(Math.random()*.009+.002);}
const pgeo=new THREE.BufferGeometry();pgeo.setAttribute('position',new THREE.BufferAttribute(positions,3));
const pmat=new THREE.PointsMaterial({color:0xffc8ed,size:.09,transparent:true,opacity:.8,depthWrite:false});
const particles=new THREE.Points(pgeo,pmat);scene.add(particles);
// Atmospheric floating clouds.
for(let i=0;i<18;i++){const cloud=new THREE.Mesh(new THREE.SphereGeometry(1,8,6),new THREE.MeshBasicMaterial({color:0x8871c9,transparent:true,opacity:.035,depthWrite:false}));cloud.scale.set(2+Math.random()*4,.4+Math.random(),1.5+Math.random()*2);cloud.position.set((Math.random()-.5)*55,-5+Math.random()*10,-Math.random()*65);scene.add(cloud);}

let targetX=0,targetY=0,drag=false,lastX=0,lastY=0,camZ=22,started=false;
renderer.domElement.addEventListener('pointerdown',e=>{drag=true;lastX=e.clientX;lastY=e.clientY;renderer.domElement.setPointerCapture(e.pointerId)});
renderer.domElement.addEventListener('pointerup',()=>drag=false);
renderer.domElement.addEventListener('pointermove',e=>{if(!drag)return;targetX+=(e.clientX-lastX)*.003;targetY+=(e.clientY-lastY)*.002;targetY=THREE.MathUtils.clamp(targetY,-.35,.35);lastX=e.clientX;lastY=e.clientY});
addEventListener('wheel',e=>{camZ=THREE.MathUtils.clamp(camZ+e.deltaY*.012,7,34)},{passive:true});
document.querySelector('#begin').addEventListener('click',()=>{started=true;document.querySelector('#heroCopy').classList.add('hide');document.querySelector('#hint').textContent='EXPLORE THE FLOATING KINGDOM';document.querySelector('#story').scrollIntoView({behavior:'smooth'})});
document.querySelectorAll('.continue').forEach(b=>b.addEventListener('click',()=>document.querySelector('#'+b.dataset.next).scrollIntoView({behavior:'smooth'})));
document.querySelector('#reveal').addEventListener('click',()=>{document.querySelector('#question').classList.add('show');});
document.querySelector('#yes').addEventListener('click',()=>document.querySelector('#reply').textContent='Thank you for being honest. Let’s take things slowly and respectfully. ♡');
document.querySelector('#time').addEventListener('click',()=>document.querySelector('#reply').textContent='Of course. Take all the time you need. I respect that. ♡');
const observer=new IntersectionObserver(es=>es.forEach(e=>{if(e.isIntersecting)e.target.classList.add('in')}),{threshold:.25});document.querySelectorAll('.story').forEach(s=>observer.observe(s));
let audio=null,osc=null;document.querySelector('#sound').addEventListener('click',()=>{if(!audio){const AC=window.AudioContext||window.webkitAudioContext;if(!AC)return;audio=new AC();osc=audio.createOscillator();const gain=audio.createGain();osc.type='sine';osc.frequency.value=110;gain.gain.value=.012;osc.connect(gain);gain.connect(audio.destination);osc.start();document.querySelector('#sound').textContent='SOUND ON'}else{audio.close();audio=null;document.querySelector('#sound').textContent='SOUND OFF'}});
const clock=new THREE.Clock();function animate(){requestAnimationFrame(animate);const t=clock.getElapsedTime();waterMat.uniforms.time.value=t;inner.material.uniforms.time.value=t;portal.rotation.y=Math.sin(t*.3)*.08;portal.position.y=1.2+Math.sin(t*.7)*.16;pinkLight.intensity=32+Math.sin(t*2)*7;islands.forEach((o,i)=>{if(i)o.position.y+=Math.sin(t*.5+i)*.0009});falls.forEach((f,i)=>{f.position.y=-4.5+Math.sin(t*1.4+i)*.12;f.material.opacity=.25+Math.sin(t*2+i)*.1});const a=pgeo.attributes.position;for(let i=0;i<count;i++){let y=a.array[i*3+1]+velocities[i];if(y>24)y=-24;a.array[i*3+1]=y;}a.needsUpdate=true;camera.position.x+=(Math.sin(t*.12)*1.2+targetX*4-camera.position.x)*.018;camera.position.y+=(7+targetY*8-camera.position.y)*.018;camera.position.z+=(camZ-camera.position.z)*.025;camera.lookAt(targetX*1.5,1,-12);renderer.render(scene,camera)}
animate();
addEventListener('resize',()=>{camera.aspect=innerWidth/innerHeight;camera.updateProjectionMatrix();renderer.setSize(innerWidth,innerHeight);renderer.setPixelRatio(Math.min(devicePixelRatio,1.5))});
loading.classList.add('done');setTimeout(()=>loading.remove(),900);
