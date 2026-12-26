import * as THREE from 'https://cdn.jsdelivr.net/npm/three@0.164.1/build/three.module.js';
import { OrbitControls } from 'https://cdn.jsdelivr.net/npm/three@0.164.1/examples/jsm/controls/OrbitControls.js';
import { GLTFLoader } from 'https://cdn.jsdelivr.net/npm/three@0.164.1/examples/jsm/loaders/GLTFLoader.js';

const viewport=document.querySelector('#viewport'), state=document.querySelector('#loadState');
const scene=new THREE.Scene(); scene.background=new THREE.Color('#b8d7d9'); scene.fog=new THREE.Fog('#b8d7d9',18,55);
const camera=new THREE.PerspectiveCamera(35,1,.1,100); camera.position.set(0,1.55,5.2);
const renderer=new THREE.WebGLRenderer({antialias:true,alpha:false}); renderer.setPixelRatio(Math.min(devicePixelRatio,2)); renderer.outputColorSpace=THREE.SRGBColorSpace; renderer.toneMapping=THREE.ACESFilmicToneMapping; renderer.toneMappingExposure=1.05; renderer.shadowMap.enabled=true; renderer.shadowMap.type=THREE.PCFSoftShadowMap; viewport.appendChild(renderer.domElement);
const controls=new OrbitControls(camera,renderer.domElement); controls.enableDamping=true; controls.dampingFactor=.07; controls.target.set(0,1.05,0); controls.minDistance=1.1; controls.maxDistance=12; controls.maxPolarAngle=Math.PI*.92;
scene.add(new THREE.HemisphereLight(0xe8f6ff,0x6c5842,2.0));
const key=new THREE.DirectionalLight(0xffe2b2,3.2);key.position.set(-3,7,4);key.castShadow=true;key.shadow.mapSize.set(2048,2048);scene.add(key);
const fill=new THREE.DirectionalLight(0xb5d9ff,1.25);fill.position.set(4,3,-4);scene.add(fill);
const rim=new THREE.DirectionalLight(0xffd7a0,1.5);rim.position.set(0,4,-5);scene.add(rim);

// Lightweight resort environment made from scenery meshes; character is deliberately NOT fabricated from primitives.
const ground=new THREE.Mesh(new THREE.PlaneGeometry(100,100),new THREE.MeshStandardMaterial({color:'#e8d9b7',roughness:1}));ground.rotation.x=-Math.PI/2;ground.position.y=-.04;ground.receiveShadow=true;scene.add(ground);
const ocean=new THREE.Mesh(new THREE.PlaneGeometry(100,40),new THREE.MeshStandardMaterial({color:'#42b9c2',roughness:.28,metalness:.05}));ocean.rotation.x=-Math.PI/2;ocean.position.set(0,-.025,-24);scene.add(ocean);
const horizon=new THREE.Mesh(new THREE.PlaneGeometry(100,20),new THREE.MeshBasicMaterial({color:'#b8d7d9'}));horizon.position.set(0,10,-45);scene.add(horizon);
const sun=new THREE.Mesh(new THREE.SphereGeometry(1,24,16),new THREE.MeshBasicMaterial({color:'#fff0bf'}));sun.position.set(-12,15,-30);scene.add(sun);

let modelRoot=null,mixer=null,clips=[],activeAction=null,clock=new THREE.Clock(),currentColor='#c9a45c';
const loader=new GLTFLoader();
function setStatus(msg){state.textContent=msg;}
function disposeModel(){if(modelRoot){scene.remove(modelRoot);modelRoot.traverse(o=>{if(o.isMesh){o.geometry?.dispose();if(Array.isArray(o.material))o.material.forEach(m=>m.dispose());else o.material?.dispose();}});}modelRoot=null;mixer=null;clips=[];activeAction=null;}
function fitModel(root){const box=new THREE.Box3().setFromObject(root),size=box.getSize(new THREE.Vector3()),center=box.getCenter(new THREE.Vector3()); if(!isFinite(size.y)||size.y<.01) return; root.position.x-=center.x;root.position.z-=center.z;root.position.y-=box.min.y; const scale=1.75/size.y;root.scale.setScalar(scale);controls.target.set(0,.88,0);}
function applyOutfitColor(color){currentColor=color;if(!modelRoot)return;modelRoot.traverse(o=>{if(!o.isMesh)return;const mats=Array.isArray(o.material)?o.material:[o.material];for(const m of mats){const name=((o.name||'')+' '+(m?.name||'')).toLowerCase();if(m?.color && /(bikini|swim|outfit|cloth|clothing|beachwear|garment)/.test(name)){m.color.set(color);m.needsUpdate=true;}}});}
function loadGltf(url){setStatus('모델 로딩 중…');loader.load(url,gltf=>{disposeModel();modelRoot=gltf.scene;modelRoot.traverse(o=>{if(o.isMesh){o.castShadow=true;o.receiveShadow=true;}});fitModel(modelRoot);scene.add(modelRoot);clips=gltf.animations||[];mixer=clips.length?new THREE.AnimationMixer(modelRoot):null;applyOutfitColor(currentColor);setStatus(clips.length?`모델 준비 완료 · 애니메이션 ${clips.length}개`:'모델 준비 완료 · 리깅/클립 확인 필요');},undefined,error=>{console.error(error);setStatus('모델 로드 실패 · 유효한 GLB/GLTF 파일인지 확인하세요');});}
document.querySelector('#modelFile').addEventListener('change',e=>{const file=e.target.files?.[0];if(!file)return;const url=URL.createObjectURL(file);loadGltf(url);});
function preset(name){const target=controls.target.clone();let pos;switch(name){case'front':pos=new THREE.Vector3(0,1.05,5.2);break;case'back':pos=new THREE.Vector3(0,1.05,-5.2);break;case'left':pos=new THREE.Vector3(-5.2,1.05,0);break;case'right':pos=new THREE.Vector3(5.2,1.05,0);break;case'face':pos=new THREE.Vector3(0,1.58,1.65);target.set(0,1.48,0);break;case'upper':pos=new THREE.Vector3(0,1.35,3.1);target.set(0,1.25,0);break;case'full':pos=new THREE.Vector3(0,1.05,5.2);target.set(0,.88,0);break;default:pos=new THREE.Vector3(0,1.55,5.2);}
camera.position.copy(pos);controls.target.copy(target);controls.update();}
document.querySelectorAll('[data-camera]').forEach(b=>b.addEventListener('click',()=>preset(b.dataset.camera)));
document.querySelector('#resetCamera').addEventListener('click',()=>preset('full'));
document.querySelectorAll('.swatch').forEach(b=>b.addEventListener('click',()=>{document.querySelectorAll('.swatch').forEach(x=>x.classList.remove('active'));b.classList.add('active');applyOutfitColor(b.dataset.color);}));
function findClip(key){return clips.find(c=>c.name.toLowerCase().includes(key));}
function stop(){if(activeAction){activeAction.stop();activeAction=null;}if(mixer)mixer.stopAllAction();}
document.querySelector('#stopAnimation').addEventListener('click',stop);
document.querySelector('#playAnimation').addEventListener('click',()=>{const choice=document.querySelector('#animationSelect').value;if(choice==='turn'){if(modelRoot){modelRoot.rotation.y=0;modelRoot.userData.turn=true;}setStatus('360° 회전 실행 중');return;}if(!mixer||!clips.length){setStatus('이 모델에는 애니메이션 클립이 없습니다. 리깅된 애니메이션 GLB를 사용하세요.');return;}const keys={idle:['idle','stand'],wave:['wave','greet'],walk:['walk'],runway:['runway','walk']};const clip=keys[choice].map(findClip).find(Boolean);if(!clip){setStatus(`"${choice}"에 대응하는 클립을 찾지 못했습니다.`);return;}stop();activeAction=mixer.clipAction(clip);activeAction.reset().fadeIn(.25).play();setStatus(`애니메이션 실행 · ${clip.name}`);});
const quality=document.querySelector('#quality');quality.addEventListener('input',()=>{const v=Number(quality.value)/100;renderer.setPixelRatio(Math.min(devicePixelRatio,2)*v);document.querySelector('#qualityValue').textContent=quality.value+'%';});
function resize(){const w=viewport.clientWidth,h=viewport.clientHeight;camera.aspect=w/Math.max(h,1);camera.updateProjectionMatrix();renderer.setSize(w,h,false);}new ResizeObserver(resize).observe(viewport);resize();
function animate(){requestAnimationFrame(animate);const dt=Math.min(clock.getDelta(),.05);if(mixer)mixer.update(dt);if(modelRoot?.userData.turn){modelRoot.rotation.y+=dt*.8;}controls.update();renderer.render(scene,camera);}animate();
setStatus('모델 파일을 선택해 시작하세요 · character.glb 필요');
