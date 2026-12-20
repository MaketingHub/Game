import * as THREE from 'three';
const $=id=>document.getElementById(id), video=$('camera'), layer=$('threeLayer');
let renderer,scene,camera3d,clock,bots=[],running=false,demoMode=false,health=500,kills=0,wave=1;
let weaponKey='rifle',ammo=30,reserve=250,lastShot=0,grenades=5,stickies=5,enemyLimit=8,stance='stand';
let move={x:0,y:0},look={x:0,y:0},dragLook=false,lastPointer=null,playerPos=new THREE.Vector3(0,0,0);
const weapons={
 rifle:{name:'ASSAULT RIFLE',mag:30,damage:48,rate:145,reload:1000},
 sniper:{name:'SNIPER RIFLE',mag:5,damage:180,rate:850,reload:1500},
 shotgun:{name:'SHOTGUN',mag:8,damage:95,rate:560,reload:1300},
 smg:{name:'SUBMACHINE GUN',mag:35,damage:29,rate:85,reload:950},
 lmg:{name:'LIGHT MACHINE GUN',mag:60,damage:36,rate:115,reload:1700},
 dmr:{name:'MARKSMAN RIFLE',mag:12,damage:105,rate:420,reload:1250},
 burst:{name:'BURST RIFLE',mag:24,damage:42,rate:230,reload:1100},
 carbine:{name:'CARBINE',mag:30,damage:40,rate:125,reload:1000},
 revolver:{name:'HEAVY REVOLVER',mag:6,damage:125,rate:520,reload:1200},
 launcher:{name:'TRAINING LAUNCHER',mag:1,damage:250,rate:1200,reload:1800},
 pistol:{name:'PISTOL',mag:15,damage:38,rate:260,reload:850},
 knife:{name:'COMBAT KNIFE',mag:1,damage:500,rate:650,reload:0}
};
let current=weapons.rifle;
const matBot=new THREE.MeshStandardMaterial({color:0x9b3b2e,roughness:.8});
const matDark=new THREE.MeshStandardMaterial({color:0x252d27,roughness:.9});
const matGreen=new THREE.MeshStandardMaterial({color:0x536b45,roughness:.9});
function init3D(){
 if(renderer)return;
 renderer=new THREE.WebGLRenderer({alpha:true,antialias:true});renderer.setPixelRatio(Math.min(devicePixelRatio,1.5));renderer.setSize(innerWidth,innerHeight);renderer.outputColorSpace=THREE.SRGBColorSpace;layer.appendChild(renderer.domElement);
 scene=new THREE.Scene();camera3d=new THREE.PerspectiveCamera(68,innerWidth/innerHeight,.1,80);camera3d.position.set(0,1.65,0);
 scene.add(new THREE.HemisphereLight(0xdcebd8,0x28352a,2));const light=new THREE.DirectionalLight(0xffffff,2);light.position.set(2,5,3);scene.add(light);
 clock=new THREE.Clock();window.addEventListener('resize',()=>{camera3d.aspect=innerWidth/innerHeight;camera3d.updateProjectionMatrix();renderer.setSize(innerWidth,innerHeight)});renderer.setAnimationLoop(tick);
}
function makeBot(x,z){
 const g=new THREE.Group();g.position.set(x,0,z);
 const torso=new THREE.Mesh(new THREE.CapsuleGeometry(.28,.55,4,8),matBot);torso.position.y=1.05;g.add(torso);
 const head=new THREE.Mesh(new THREE.SphereGeometry(.2,12,10),matDark);head.position.y=1.58;g.add(head);
 const helmet=new THREE.Mesh(new THREE.SphereGeometry(.22,12,8,0,Math.PI*2,0,Math.PI/2),matGreen);helmet.position.y=1.68;g.add(helmet);
 const legGeo=new THREE.BoxGeometry(.13,.48,.16);for(const xx of [-.13,.13]){const leg=new THREE.Mesh(legGeo,matDark);leg.position.set(xx,.35,0);g.add(leg)}
 const gun=new THREE.Mesh(new THREE.BoxGeometry(.12,.12,.65),matDark);gun.position.set(.32,1.12,-.12);g.add(gun);
 const hp=new THREE.Group();hp.position.y=1.95;g.add(hp);const bg=new THREE.Mesh(new THREE.PlaneGeometry(.8,.07),new THREE.MeshBasicMaterial({color:0x171d18}));hp.add(bg);
 const fg=new THREE.Mesh(new THREE.PlaneGeometry(.76,.04),new THREE.MeshBasicMaterial({color:0xb9f36a}));fg.position.z=.01;hp.add(fg);
 g.userData={hp:500,maxHp:500,bar:fg,fire:1+Math.random()*3,walk:Math.random()*6,state:'stand',speed:.25+Math.random()*.22,grenades:5,stickies:5,think:1+Math.random()*2,dir:new THREE.Vector3(Math.random()-.5,0,Math.random()-.5).normalize()};
 scene.add(g);bots.push(g);return g;
}
function spawnInitial(){bots.forEach(b=>scene.remove(b));bots=[];for(let i=0;i<enemyLimit;i++){const a=(i/enemyLimit)*Math.PI*2+Math.random()*.25,r=4+Math.random()*5;makeBot(Math.cos(a)*r,-Math.abs(Math.sin(a)*r)-2)}updateWave()}
function updateWave(){$('waveTag').textContent=`WAVE ${wave} · HOSTILES ${bots.length}`}
function show(id){['menu','scanPanel','hud','pausePanel','endPanel'].forEach(x=>$(x).classList.toggle('hidden',x!==id))}
async function startCamera(){try{const stream=await navigator.mediaDevices.getUserMedia({video:{facingMode:{ideal:'environment'},width:{ideal:1280},height:{ideal:720}},audio:false});video.srcObject=stream;await video.play();$('cameraStatus').textContent='CAMERA LIVE';return true}catch(e){$('cameraStatus').textContent='CAMERA UNAVAILABLE';toast('Camera not available. Use demo mode or allow camera access.');return false}}
function setupGame(demo=false){init3D();demoMode=demo;health=500;kills=0;wave=1;grenades=5;stickies=5;enemyLimit=Number($('enemyCount').value)||8;
 $('healthText').textContent='500';$('healthBar').style.width='100%';$('kills').textContent='0';$('grenadeCount').textContent='5';$('stickyCount').textContent='5';
 setWeapon($('weaponSelect').value,true);spawnInitial();running=true;setStance('stand');show('hud');toast(demo?'DEMO ARENA ACTIVE':'CAMERA BATTLE ACTIVE')}
function setWeapon(key,reset=false){weaponKey=key;current=weapons[key];if(reset){ammo=current.mag;reserve=key==='knife'?0:250}
 $('weaponName').textContent=current.name;$('ammo').textContent=ammo;$('reserve').textContent=reserve;$('reloadBtn').disabled=key==='knife'}
function toast(s){$('toast').textContent=s;clearTimeout(toast.timer);toast.timer=setTimeout(()=>$('toast').textContent='',1800)}
function reload(){if(weaponKey==='knife'||ammo>=current.mag||reserve<=0){toast('NO RELOAD NEEDED');return}toast('RELOADING...');setTimeout(()=>{const n=Math.min(current.mag-ammo,reserve);ammo+=n;reserve-=n;$('ammo').textContent=ammo;$('reserve').textContent=reserve},current.reload)}
function damageBot(bot,damage){bot.userData.hp-=damage;const ratio=Math.max(0,bot.userData.hp/500);bot.userData.bar.scale.x=ratio;bot.userData.bar.position.x=-(1-ratio)*.38;hitFlash();if(bot.userData.hp<=0){scene.remove(bot);bots=bots.filter(b=>b!==bot);kills++;$('kills').textContent=kills;updateWave();if(!bots.length)setTimeout(nextWave,1100)}}
function fire(){if(!running)return;const now=performance.now();if(now-lastShot<current.rate)return;lastShot=now;
 if(weaponKey!=='knife'){if(ammo<=0){toast('OUT OF AMMO — RELOAD');return}ammo--;$('ammo').textContent=ammo}
 const dir=new THREE.Vector3();camera3d.getWorldDirection(dir);const ray=new THREE.Raycaster(camera3d.position,dir.normalize(),0,weaponKey==='knife'?2.2:45);
 const targets=[];bots.forEach(b=>b.traverse(o=>{if(o.isMesh&&o.geometry.type!=='PlaneGeometry')targets.push(o)}));const hits=ray.intersectObjects(targets,false);
 if(hits.length){let bot=hits[0].object;while(bot.parent&&!bot.userData.maxHp)bot=bot.parent;if(bot.userData.maxHp)damageBot(bot,current.damage)}else{$('crosshair').style.opacity='.45';setTimeout(()=>$('crosshair').style.opacity='.9',70)}}
function hitFlash(){$('hitMarker').classList.remove('show');void $('hitMarker').offsetWidth;$('hitMarker').classList.add('show')}
function nextWave(){if(!running)return;wave++;const count=Math.min(enemyLimit,50);for(let i=0;i<count;i++){const a=(i/count)*Math.PI*2,r=5+Math.random()*7;makeBot(Math.cos(a)*r,-Math.abs(Math.sin(a)*r)-3)}updateWave();toast('NEW WAVE DEPLOYED')}
function damagePlayer(amount=10){health=Math.max(0,health-amount);$('healthText').textContent=health;$('healthBar').style.width=(health/500*100)+'%';if(!health)endGame(false)}
function endGame(win){running=false;show('endPanel');$('endTitle').textContent=win?'MISSION COMPLETE':'MISSION FAILED';$('endCopy').textContent=`Eliminations: ${kills} · Wave reached: ${wave}`}
function setStance(s){stance=s;['runBtn','crouchBtn','proneBtn'].forEach(id=>$(id).classList.remove('active'));if(s==='run')$('runBtn').classList.add('active');if(s==='crouch')$('crouchBtn').classList.add('active');if(s==='prone')$('proneBtn').classList.add('active');camera3d.position.y=s==='crouch'?1.05:s==='prone'?.55:1.65;toast(s.toUpperCase())}
function throwItem(type){if(!running)return;let count=type==='grenade'?grenades:stickies;if(count<=0){toast(`NO ${type.toUpperCase()} LEFT`);return}if(type==='grenade')grenades--;else stickies--;$(type==='grenade'?'grenadeCount':'stickyCount').textContent=type==='grenade'?grenades:stickies;
 const dir=new THREE.Vector3();camera3d.getWorldDirection(dir);const p=camera3d.position.clone().add(dir.multiplyScalar(2.3));const orb=new THREE.Mesh(new THREE.SphereGeometry(.12,10,8),new THREE.MeshStandardMaterial({color:type==='grenade'?0xd4a23b:0x252525,emissive:type==='grenade'?0x332000:0x111111}));orb.position.copy(p);scene.add(orb);const born=performance.now();
 const target=bots.reduce((best,b)=>!best||b.position.distanceTo(p)<best.position.distanceTo(p)?b:best,null);
 const timer=setInterval(()=>{if(!orb.parent){clearInterval(timer);return}if(performance.now()-born>850){scene.remove(orb);clearInterval(timer);if(target&&bots.includes(target)){const d=target.position.distanceTo(p);if(d<9)damageBot(target,type==='grenade'?220:280)}toast(type==='grenade'?'GRENADE DETONATED':'STICKY CHARGE DETONATED')}},100)}
function tick(){if(!renderer)return;const dt=Math.min(clock.getDelta(),.05);
 if(running){
  const forward=new THREE.Vector3();camera3d.getWorldDirection(forward);forward.y=0;forward.normalize();const right=new THREE.Vector3().crossVectors(forward,new THREE.Vector3(0,1,0)).normalize();
  const speed=stance==='run'?3.2:stance==='crouch'?1.1:stance==='prone'?.45:1.8;
  camera3d.position.addScaledVector(forward,-move.y*speed*dt);camera3d.position.addScaledVector(right,move.x*speed*dt);
  bots.forEach(b=>{b.userData.walk+=dt;b.userData.think-=dt;const toPlayer=new THREE.Vector3(camera3d.position.x-b.position.x,0,camera3d.position.z-b.position.z),dist=toPlayer.length();
   if(b.userData.think<=0){b.userData.think=1+Math.random()*2;b.userData.state=dist>3?'advance':(Math.random()>.5?'crouch':'strafe');b.userData.dir=dist>3?toPlayer.normalize():new THREE.Vector3(Math.random()-.5,0,Math.random()-.5).normalize()}
   if(b.userData.state==='advance'&&dist>2.5)b.position.addScaledVector(b.userData.dir,b.userData.speed*dt);
   else if(b.userData.state==='strafe')b.position.x+=Math.sin(b.userData.walk*1.7)*dt*.45;
   b.position.y=b.userData.state==='crouch'?-0.28:0;
   b.rotation.y=Math.atan2(camera3d.position.x-b.position.x,camera3d.position.z-b.position.z);
   b.userData.fire-=dt;if(b.userData.fire<=0){b.userData.fire=2.3+Math.random()*2.5;const diff=$('difficulty').value,prob=diff==='hard'?.62:diff==='medium'?.38:.2;if(Math.random()<prob)damagePlayer(5+Math.floor(Math.random()*8))}
   // Enemies have their own limited throwables; occasional virtual explosive hit.
   if(b.userData.grenades>0&&dist<7&&Math.random()<dt*.012){b.userData.grenades--;damagePlayer(18);toast('ENEMY GRENADE HIT')}
   if(b.userData.stickies>0&&dist<5&&Math.random()<dt*.008){b.userData.stickies--;damagePlayer(22);toast('ENEMY STICKY CHARGE HIT')}
  });
 }
 renderer.render(scene,camera3d)}
function bindMovement(){
 const pad=$('movePad'),knob=$('moveKnob');let active=false,rect;
 const update=e=>{const dx=e.clientX-(rect.left+rect.width/2),dy=e.clientY-(rect.top+rect.height/2),max=rect.width*.34,len=Math.hypot(dx,dy)||1,k=Math.min(1,max/len);move.x=dx/len*k;move.y=dy/len*k;knob.style.transform=`translate(${move.x*max}px,${move.y*max}px)`};
 pad.addEventListener('pointerdown',e=>{active=true;rect=pad.getBoundingClientRect();pad.setPointerCapture(e.pointerId);update(e)});
 pad.addEventListener('pointermove',e=>{if(active)update(e)});
 const stop=()=>{active=false;move.x=move.y=0;knob.style.transform=''};pad.addEventListener('pointerup',stop);pad.addEventListener('pointercancel',stop);
 // Drag the open screen area to look around.
 layer.addEventListener('pointerdown',e=>{if(e.target!==layer)return;dragLook=true;lastPointer={x:e.clientX,y:e.clientY}});
 layer.addEventListener('pointermove',e=>{if(!dragLook||!running)return;const dx=e.clientX-lastPointer.x,dy=e.clientY-lastPointer.y;lastPointer={x:e.clientX,y:e.clientY};camera3d.rotation.order='YXZ';camera3d.rotation.y-=dx*.004;camera3d.rotation.x=Math.max(-1.1,Math.min(1.1,camera3d.rotation.x-dy*.004))});
 layer.addEventListener('pointerup',()=>dragLook=false);layer.addEventListener('pointercancel',()=>dragLook=false);
}
$('enemyCount').addEventListener('input',e=>$('enemyCountValue').textContent=e.target.value);
$('startBtn').addEventListener('click',async()=>{await startCamera();show('scanPanel')});
$('demoBtn').addEventListener('click',()=>setupGame(true));$('beginBattle').addEventListener('click',()=>setupGame(false));$('backMenu').addEventListener('click',()=>show('menu'));
$('fireBtn').addEventListener('pointerdown',e=>{e.preventDefault();fire()});$('reloadBtn').addEventListener('click',reload);
$('switchBtn').addEventListener('click',()=>{const keys=Object.keys(weapons).filter(k=>!['knife','pistol'].includes(k));const next=keys[(keys.indexOf(weaponKey)+1)%keys.length];setWeapon(next,true);toast('GUN: '+current.name)});
$('knifeBtn').addEventListener('click',()=>{setWeapon('knife',true);toast('KNIFE SELECTED')});$('pistolBtn').addEventListener('click',()=>{setWeapon('pistol',true);toast('PISTOL SELECTED')});
$('grenadeBtn').addEventListener('click',()=>throwItem('grenade'));$('stickyBtn').addEventListener('click',()=>throwItem('sticky'));
$('runBtn').addEventListener('click',()=>setStance(stance==='run'?'stand':'run'));$('crouchBtn').addEventListener('click',()=>setStance(stance==='crouch'?'stand':'crouch'));$('proneBtn').addEventListener('click',()=>setStance(stance==='prone'?'stand':'prone'));
$('pauseBtn').addEventListener('click',()=>{running=false;show('pausePanel')});$('resumeBtn').addEventListener('click',()=>{running=true;show('hud')});
$('restartBtn').addEventListener('click',()=>setupGame(demoMode));$('exitBtn').addEventListener('click',()=>{running=false;show('menu')});$('againBtn').addEventListener('click',()=>setupGame(demoMode));$('homeBtn').addEventListener('click',()=>show('menu'));
bindMovement();document.addEventListener('visibilitychange',()=>{if(document.hidden&&running){running=false;show('pausePanel')}});
