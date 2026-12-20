import * as T from 'https://cdn.jsdelivr.net/npm/three@0.170.0/build/three.module.js';
const $=x=>document.getElementById(x),scene=new T.Scene();scene.background=new T.Color(0x9ac9e7);scene.fog=new T.Fog(0x9ac9e7,350,850);const camera=new T.PerspectiveCamera(65,innerWidth/innerHeight,.1,1200),renderer=new T.WebGLRenderer({antialias:true});renderer.setSize(innerWidth,innerHeight);renderer.setPixelRatio(1);document.body.prepend(renderer.domElement);const ambient=new T.HemisphereLight(0xfff6e7,0x627b48,2);scene.add(ambient);const light=new T.DirectionalLight(0xffe7c3,2);light.position.set(80,100,30);scene.add(light);const sceneryClearanceGroups=[];const rescueRailVehicles=[],rescueOperations=[],rescueScrap=[],airDrops=[],aircraftKeys=new Set(),playerAircraftFleet={};let aircraftMode=false,playerAircraft=null,rescueRole=false,rescueAirfield=null,rescueStructureBounds=[],rescueFlightPanel=null,rescueFlightLabel=null,clearanceCraneHeld=false;const materials=new Map();const frontLampMaterial=new T.MeshBasicMaterial({color:0xfff2ca});function mat(c){if(!materials.has(c))materials.set(c,new T.MeshStandardMaterial({color:c}));return materials.get(c)}function box(parent,x,y,z,w,h,d,c){const m=new T.Mesh(new T.BoxGeometry(w,h,d),mat(c));m.position.set(x,y,z);parent.add(m);return m}const ground=box(scene,0,-.3,0,10000,.5,10000,0x739c54);const points=[[-600,-420],[-350,-420],[-100,-460],[180,-450],[460,-320],[650,-100],[680,160],[480,340],[210,380],[-80,320],[-300,440],[-580,380],[-740,180],[-710,-120]].map(([x,z])=>new T.Vector3(x,0,z));const curve=new T.CatmullRomCurve3(points,true,'catmullrom',.4);curve.arcLengthDivisions=2000;const length=curve.getLength();function pose(d){const u=((d%length)+length)%length/length;return [curve.getPointAt(u),curve.getTangentAt(u)]}function railPoint(d,side,y){const [p,t]=pose(d);return new T.Vector3(p.x+t.z*side,y,p.z-t.x*side)}for(const side of [-.85,.85]){const pts=Array.from({length:501},(_,i)=>railPoint(i*length/500,side,.27));scene.add(new T.Mesh(new T.TubeGeometry(new T.CatmullRomCurve3(pts.slice(0,-1),true),500,.075,5,true),mat(0xbac4cb)))}const sleepers=new T.InstancedMesh(new T.BoxGeometry(2.5,.16,.28),mat(0x55473c),Math.floor(length/.75));const dummy=new T.Object3D();for(let i=0;i<sleepers.count;i++){const [p,t]=pose(i*length/sleepers.count);dummy.position.set(p.x,.08,p.z);dummy.rotation.y=Math.atan2(t.x,t.z);dummy.updateMatrix();sleepers.setMatrixAt(i,dummy.matrix)}scene.add(sleepers);function reversePose(d){const [p,t]=pose(-d);p.x+=t.z*4;p.z-=t.x*4;return [p,t.negate()]}for(const side of [3.15,4.85]){const pts=Array.from({length:500},(_,i)=>railPoint(i*length/500,side,.27));scene.add(new T.Mesh(new T.TubeGeometry(new T.CatmullRomCurve3(pts,true),500,.075,5,true),mat(0xbac4cb)))}const secondSleepers=new T.InstancedMesh(new T.BoxGeometry(2.5,.16,.28),mat(0x55473c),sleepers.count);for(let i=0;i<secondSleepers.count;i++){const [p,t]=pose(i*length/secondSleepers.count);dummy.position.set(p.x+t.z*4,.08,p.z-t.x*4);dummy.rotation.y=Math.atan2(t.x,t.z);dummy.updateMatrix();secondSleepers.setMatrixAt(i,dummy.matrix)}scene.add(secondSleepers);const stations=['Central City','West Park','Oakfield','Airport','Harbour Town','Riverside','Hillcrest','North Junction'].map((name,i)=>({name,d:length*i/8}));for(const st of stations){const [p,t]=pose(st.d),g=new T.Group();sceneryClearanceGroups.push(g);g.position.copy(p);g.rotation.y=Math.atan2(t.x,t.z);scene.add(g);box(g,8.8,.35,0,3,.7,34,0xc1c2b9);box(g,-4.8,.35,0,3,.7,34,0xc1c2b9);box(g,8.8,3.6,0,3.5,.25,20,0x36596e);box(g,-4.8,3.6,0,3.5,.25,20,0x36596e);for(const z of [-8,0,8]){box(g,8.8,1.9,z,.2,3,.2,0x46505b);box(g,-4.8,1.9,z,.2,3,.2,0x46505b)};box(g,10,1.8,0,6,3.6,10,0xd3b18a);box(g,10,3.8,0,6.5,.4,10.5,0x875448);const sign=document.createElement('canvas');sign.width=512;sign.height=96;const ctx=sign.getContext('2d');ctx.fillStyle='#17334d';ctx.fillRect(0,0,512,96);ctx.fillStyle='white';ctx.font='bold 42px sans-serif';ctx.textAlign='center';ctx.fillText(st.name,256,62);const mesh=new T.Mesh(new T.PlaneGeometry(7,1.3),new T.MeshBasicMaterial({map:new T.CanvasTexture(sign),side:T.DoubleSide}));mesh.position.set(4,2.6,-9);mesh.rotation.y=Math.PI/2;g.add(mesh);for(let i=0;i<12;i++){const x=16+(i%3)*9,z=-24+Math.floor(i/3)*13,h=3+(i*7%5)*2;box(g,x,h/2,z,6,h,8,[0xc8b29a,0xa4b6bd,0xd5c4aa][i%3]);box(g,x,h+.2,z,6.4,.4,8.4,0x52606b);for(let k=1;k<h;k+=2)box(g,x-3.03,k,z,.08,.8,5,0x496b80)}box(g,14,.03,0,4,.06,60,0x48505a)}for(let i=0;i<130;i++){const x=Math.sin(i*71.7)*170,z=Math.cos(i*39.3)*170;if(Math.abs(x)<135&&Math.abs(z)<100)continue;box(scene,x,1,z,.4,2,.4,0x775238);const m=new T.Mesh(new T.ConeGeometry(2,5,7),mat(0x326b39));m.position.set(x,3.5,z);scene.add(m)}function car(front){const g=new T.Group();scene.add(g);box(g,0,1.55,0,2.7,2.4,9.5,front?0x216e9e:0xe4e8e9);box(g,0,2.85,0,2.8,.25,9.5,0x344b5b);for(const x of [-1.37,1.37]){box(g,x,1.1,0,.06,.25,9.5,0xf0a938)}const windows=new T.InstancedMesh(new T.BoxGeometry(.045,.71,.83),mat(0x284c62),14),wm=new T.Object3D();let wi=0;for(const x of [-1.37,1.37])for(let i=0;i<7;i++){wm.position.set(x,2.05,-3.48+i*1.16);wm.updateMatrix();windows.setMatrixAt(wi++,wm.matrix);}windows.instanceMatrix.needsUpdate=true;g.add(windows);box(g,0,.65,0,2.45,.35,8.7,0x35424a);box(g,0,2.99,-.8,1.45,.16,2.6,0x657680);for(const z of [-4.73,4.73])box(g,0,.72,z,.75,.3,.21,0x48545b);if(front){box(g,0,2.05,4.77,2.2,.9,.05,0x203a4d);for(const x of [-.9,.9]){box(g,x,1.1,4.77,.44,.32,.08,0x26323b);const lamp=new T.Mesh(new T.BoxGeometry(.28,.19,.08),frontLampMaterial);lamp.position.set(x,1.1,4.82);g.add(lamp);}}for(const x of [-.85,.85])for(const z of [-3,3]){const wheel=new T.Mesh(new T.CylinderGeometry(.42,.42,.24,12),mat(0x242b30));wheel.rotation.z=Math.PI/2;wheel.position.set(x,.5,z);g.add(wheel)}stockDetail(g,'standard',front);return g}function maglevBody(front,tail=false){const g=new T.Group(),white=0xe7f4f7,blue=0x087a9e,dark=0x172e42;function ellipsoid(x,y,z,sx,sy,sz,c){const m=new T.Mesh(new T.SphereGeometry(1,18,12),mat(c));m.position.set(x,y,z);m.scale.set(sx,sy,sz);g.add(m);return m;}const end=front?1:tail?-1:0;box(g,0,1.62,-end*.55,2.5,1.65,end?6.7:9.25,white);ellipsoid(0,1.58,end?end*2.55:0,1.28,.88,end?2.1:4.65,white);box(g,0,2.43,-end*.55,2.28,.18,end?6.6:9,0x92c5d3);for(const x of [-1.26,1.26]){box(g,x,1.88,-end*.55,.06,.65,end?5.9:8.5,dark);box(g,x,1.22,-end*.55,.07,.18,end?6.7:9.1,blue);box(g,x*.78,.63,0,.35,.22,8.6,0x1b4054);box(g,x*.78,.49,0,.11,.1,8.1,0x45e9ff);}if(end){ellipsoid(0,1.94,end*3.3,1.08,.5,1.3,dark);for(const x of [-.73,.73])box(g,x,1.06,end*4.08,.32,.12,.08,front?0xc7ffff:0xf54e50);}stockDetail(g,'maglev',front,tail);return g;}function maglevCar(front,tail=false){const g=new T.Group();g.add(maglevBody(front,tail));scene.add(g);return g;}function bulletBody(front,tail=false){const g=new T.Group(),end=front?1:tail?-1:0,white=0xf3f0e7,indigo=0x233d88,glass=0x182e45;function oval(x,y,z,w,h,d,c){const m=new T.Mesh(new T.SphereGeometry(1,20,12),mat(c));m.position.set(x,y,z);m.scale.set(w,h,d);g.add(m);return m;}box(g,0,1.63,-end*.72,2.53,1.83,end?6.1:9.3,white);oval(0,1.62,-end*.6,1.3,1.06,end?3.35:4.7,white);if(end){oval(0,1.29,end*2.9,1.24,.68,1.82,white);oval(0,1.2,end*3.48,1.02,.48,1.24,white);oval(0,2.08,end*1.85,1.08,.38,1.18,glass);for(const x of [-.72,.72])box(g,x,1.2,end*4.16,.28,.12,.08,front?0xfff4c0:0xe45659);}for(const x of [-1.27,1.27]){box(g,x,1.16,-end*.65,.07,.28,end?6.2:9.2,indigo);for(let j=0;j<(end?5:7);j++){const z=-end*.72+(j-((end?5:7)-1)/2)*1.06;box(g,x,1.94,z,.035,.59,.76,glass);}box(g,x,1.38,-end*.65,.045,.06,end?6.1:9.1,0xd6aa61);}for(const x of [-.85,.85])for(const z of [-3,3]){const wheel=new T.Mesh(new T.CylinderGeometry(.39,.39,.22,12),mat(0x263039));wheel.rotation.z=Math.PI/2;wheel.position.set(x,.48,z);g.add(wheel);}box(g,0,.72,0,2.24,.34,8.8,0x59636e);stockDetail(g,'bullet',front,tail);return g;}function bulletCar(front,tail=false){const g=new T.Group();g.add(bulletBody(front,tail));scene.add(g);return g;}const SERVICE_MODELS=['Inspector','SignalTech','Supply'];
const DUTY_MODELS=['Recovery','Clearance','Engineering','Fire','Medical','Recycling',...SERVICE_MODELS];
const DUTY_NAMES={Recovery:'Rail recovery',Clearance:'Debris clearance',Engineering:'Track engineer',Fire:'Fire response',Medical:'Medical response',Recycling:'Recycling transport',Inspector:'Track inspector',SignalTech:'Signal technician',Supply:'Rail supply courier'};
let salvageCargo=[],salvageDelivery=null,recyclingSidingRequested=false,recyclingWorks=null,worksPanel=null,depotRolePanel=null,worksClock=0,worksReceived=0,worksBuilt=0,worksProcessed=0,worksMaterial=0,worksBuild=null,worksScrap=[],worksTrucks=[],hornClock=-100,roleNotice='';
const TRAIN_SPECS={Inspector:{label:'Track survey locomotive',accel:.66,brake:2.05,maxKmh:145,cargo:false},SignalTech:{label:'Signal maintenance locomotive',accel:.72,brake:1.95,maxKmh:125,cargo:false},Supply:{label:'Rail supply courier',accel:.59,brake:1.5,maxKmh:135,cargo:false},Engineering:{label:'Track maintenance locomotive',accel:.58,brake:1.9,maxKmh:100,cargo:false},Fire:{label:'Fire response locomotive',accel:.82,brake:2,maxKmh:135,cargo:false},Medical:{label:'Medical response locomotive',accel:.95,brake:2.1,maxKmh:150,cargo:false},Recycling:{label:'Scrap transport locomotive',accel:.42,brake:1.65,maxKmh:90,cargo:false},Recovery:{label:'Rail recovery locomotive',accel:.62,brake:1.8,maxKmh:120,cargo:false},Clearance:{label:'Debris clearance vehicle',accel:.45,brake:2,maxKmh:85,cargo:false},Standard:{label:'Standard passenger',accel:.85,brake:1.5,maxKmh:160,cargo:false},Freight:{label:'Freight locomotive',accel:.55,brake:1.1,maxKmh:120,cargo:true},Coal:{label:'Heavy coal locomotive',accel:.4,brake:.85,maxKmh:95,cargo:true},Maglev:{label:'Maglev',accel:2.8,brake:2.8,maxKmh:500,cargo:false},Shinkansen:{label:'Shinkansen-inspired bullet train',accel:1.65,brake:2.1,maxKmh:320,cargo:false}};const cars=[car(true),car(false),car(false)];let playerModel='Standard',fleetTrainSelection=null;const trainSpec=()=>fleetTrainSelection?{...FLEET_TRAINS[fleetTrainSelection],label:FLEET_TRAINS[fleetTrainSelection].name}:TRAIN_SPECS[playerModel];const specialized=()=>playerModel==='Maglev'||playerModel==='Shinkansen';const maglevShells=[],bulletShells=[],recoveryShells=[],clearanceShells=[],dutyShells={Engineering:[],Fire:[],Medical:[],Recycling:[],Inspector:[],SignalTech:[],Supply:[]};cars.forEach((g,i)=>{const mag=maglevBody(i===0,i===2),bullet=bulletBody(i===0,i===2);mag.visible=bullet.visible=false;g.add(mag,bullet);maglevShells.push(mag);bulletShells.push(bullet);const rec=dutyRailBody('Recovery',i),clear=dutyRailBody('Clearance',i);rec.visible=clear.visible=false;g.add(rec,clear);recoveryShells.push(rec);clearanceShells.push(clear);for(const role of Object.keys(dutyShells)){const shell=dutyRailBody(role,i);shell.visible=false;g.add(shell);dutyShells[role].push(shell);}});function setPlayerModel(model){fleetTrainSelection=null;playerModel=model;cars.forEach((g,i)=>{for(const m of g.children){if(m.userData.fleetTrainShell)m.visible=false;else if(m===maglevShells[i])m.visible=model==='Maglev';else if(m===bulletShells[i])m.visible=model==='Shinkansen';else if(m===recoveryShells[i])m.visible=model==='Recovery';else if(m===clearanceShells[i])m.visible=model==='Clearance';else if(Object.values(dutyShells).some(list=>list[i]===m))m.visible=dutyShells[model]?.[i]===m;else if(!cargoMeshes.includes(m))m.visible=!specialized()&&!DUTY_MODELS.includes(model)&&(i===0||cargoType==='Passenger');}for(const shell of [maglevShells[i],bulletShells[i],recoveryShells[i],clearanceShells[i],...Object.values(dutyShells).map(x=>x[i])])shell.traverse(m=>{if(m.isMesh)m.visible=true;});});updateTrainSpecs();}let bs=length*0.16,be=length*0.34;const [bp]=pose(bs),[ep]=pose(be);let branch=new T.CubicBezierCurve3(bp,bp.clone().addScaledVector(pose(bs)[1],100),ep.clone().addScaledVector(pose(be)[1],-100),ep);let bl=branch.getLength();for(const side of [-.85,.85]){const pts=Array.from({length:121},(_,i)=>{const p=branch.getPointAt(i/120),t=branch.getTangentAt(i/120);return new T.Vector3(p.x+t.z*side,.27,p.z-t.x*side)});scene.add(new T.Mesh(new T.TubeGeometry(new T.CatmullRomCurve3(pts),120,.075,5,false),mat(0xbac4cb)))}for(let i=0;i<bl;i+=.8){const p=branch.getPointAt(i/bl),t=branch.getTangentAt(i/bl);box(scene,p.x,.08,p.z,2.5,.16,.28,0x55473c).rotation.y=Math.atan2(t.x,t.z)}const switchMarkers=[];for(const q of [bs,be]){const [p,t]=pose(q);const g=new T.Group();g.position.copy(p);g.rotation.y=Math.atan2(t.x,t.z);scene.add(g);box(g,0,.035,0,3.4,.07,9,0x777b78);for(let k=-4;k<=4;k++)box(g,0,.13,k,3.1,.13,.32,0x51473e);box(g,2,.45,0,.8,.9,1.1,0x4b5960);const lamp=box(g,2,1.1,0,.4,.4,.4,0xffbf35);lamp.material=new T.MeshStandardMaterial({color:0xffbf35,emissive:0x775500});switchMarkers.push(lamp)}const originalRoute={start:bs,end:be,path:branch,len:bl};const crossStart=length*.36,crossEnd=length*.72;const [cp,ct]=pose(crossStart),[cq,cu]=pose(crossEnd);const crossPath=new T.CubicBezierCurve3(cp,cp.clone().addScaledVector(ct,160),cq.clone().addScaledVector(cu,-160),cq);const crossRoute={start:crossStart,end:crossEnd,path:crossPath,len:crossPath.getLength()};for(const side of [-.85,.85]){const pts=Array.from({length:161},(_,i)=>{const p=crossPath.getPointAt(i/160),t=crossPath.getTangentAt(i/160);return p.add(new T.Vector3(t.z*side,.27,-t.x*side))});scene.add(new T.Mesh(new T.TubeGeometry(new T.CatmullRomCurve3(pts),160,.075,5,false),mat(0xbac4cb)))}for(let q=0;q<crossRoute.len;q+=.8){const p=crossPath.getPointAt(q/crossRoute.len),t=crossPath.getTangentAt(q/crossRoute.len);box(scene,p.x,.08,p.z,2.5,.16,.28,0x55473c).rotation.y=Math.atan2(t.x,t.z)}const regionalStart=length*.10,regionalEnd=length*.48,[rs,rt]=pose(regionalStart),[re,ru]=pose(regionalEnd);const regionalPath=new T.CatmullRomCurve3([rs,rs.clone().addScaledVector(rt,100),new T.Vector3(-250,0,-850),new T.Vector3(200,0,-1100),new T.Vector3(950,0,-900),new T.Vector3(1250,0,-350),new T.Vector3(1100,0,350),re.clone().addScaledVector(ru,-120),re],false,'catmullrom',.4);regionalPath.arcLengthDivisions=2000;const regionalRoute={start:regionalStart,end:regionalEnd,path:regionalPath,len:regionalPath.getLength()};for(const side of [-.85,.85]){const pts=Array.from({length:801},(_,i)=>{const p=regionalPath.getPointAt(i/800),t=regionalPath.getTangentAt(i/800);return p.add(new T.Vector3(t.z*side,.27,-t.x*side))});scene.add(new T.Mesh(new T.TubeGeometry(new T.CatmullRomCurve3(pts),800,.075,5,false),mat(0xbac4cb)))}const regionalSleepers=new T.InstancedMesh(new T.BoxGeometry(2.5,.16,.28),mat(0x55473c),Math.floor(regionalRoute.len/.8));for(let i=0;i<regionalSleepers.count;i++){const u=i/regionalSleepers.count,p=regionalPath.getPointAt(u),t=regionalPath.getTangentAt(u);dummy.position.set(p.x,.08,p.z);dummy.rotation.y=Math.atan2(t.x,t.z);dummy.updateMatrix();regionalSleepers.setMatrixAt(i,dummy.matrix)}scene.add(regionalSleepers);const regionalStops=[.22,.48,.72].map((u,i)=>({u,name:['Pine Valley','Eastfield','Lake Junction'][i]}));for(const st of regionalStops){const p=regionalPath.getPointAt(st.u),t=regionalPath.getTangentAt(st.u),g=new T.Group();sceneryClearanceGroups.push(g);scene.add(g);g.position.copy(p);g.rotation.y=Math.atan2(t.x,t.z);box(g,-5.3,.35,0,4,.7,65,0xc1c2b9);box(g,-5,4,0,5,.3,40,0x36596e);for(const z of [-16,0,16])box(g,-6,2,z,.3,4,.3,0x46505b);box(g,-12,3,0,10,6,22,0xc8b29a);const c=document.createElement('canvas');c.width=512;c.height=96;const cx=c.getContext('2d');cx.fillStyle='#17334d';cx.fillRect(0,0,512,96);cx.fillStyle='white';cx.font='bold 42px sans-serif';cx.textAlign='center';cx.fillText(st.name,256,62);const sign=new T.Sprite(new T.SpriteMaterial({map:new T.CanvasTexture(c)}));sign.position.set(-5,6,0);sign.scale.set(12,2.25,1);g.add(sign);for(let i=0;i<14;i++)box(g,-25-(i%3)*12,3,-45+Math.floor(i/3)*20,9,6,12,0xb4a48c);}const internationalStart=length*.12,internationalEnd=length*.76,[ip,it]=pose(internationalStart),[iq,iu]=pose(internationalEnd);const internationalPath=new T.CatmullRomCurve3([ip,ip.clone().addScaledVector(it,180),new T.Vector3(0,0,-1500),new T.Vector3(650,0,-1800),new T.Vector3(1100,-25,-1800),new T.Vector3(1900,-25,-1800),new T.Vector3(2400,0,-1800),new T.Vector3(2900,0,-1300),new T.Vector3(3100,12,-400),new T.Vector3(2900,12,500),new T.Vector3(2200,0,1100),new T.Vector3(700,0,1400),iq.clone().addScaledVector(iu,-180),iq],false,'catmullrom',.4);internationalPath.arcLengthDivisions=4000;const internationalRoute={start:internationalStart,end:internationalEnd,path:internationalPath,len:internationalPath.getLength()};const sea=box(scene,1500,-.12,-1800,1100,.12,1800,0x287da6);for(const side of [-.85,.85]){const pts=Array.from({length:1601},(_,i)=>{const p=internationalPath.getPointAt(i/1600),t=internationalPath.getTangentAt(i/1600);return p.add(new T.Vector3(t.z*side,.27,-t.x*side))});scene.add(new T.Mesh(new T.TubeGeometry(new T.CatmullRomCurve3(pts),1600,.075,5,false),mat(0xbac4cb)))}const intlSleepers=new T.InstancedMesh(new T.BoxGeometry(2.5,.16,.28),mat(0x55473c),Math.floor(internationalRoute.len/.8));for(let i=0;i<intlSleepers.count;i++){const u=i/intlSleepers.count,p=internationalPath.getPointAt(u),t=internationalPath.getTangentAt(u);dummy.position.copy(p);dummy.position.y+=.08;dummy.rotation.y=Math.atan2(t.x,t.z);dummy.updateMatrix();intlSleepers.setMatrixAt(i,dummy.matrix)}scene.add(intlSleepers);for(let q=0;q<internationalRoute.len;q+=8){const p=internationalPath.getPointAt(q/internationalRoute.len),t=internationalPath.getTangentAt(q/internationalRoute.len);if(p.y< -2){const g=new T.Group();scene.add(g);g.position.copy(p);g.rotation.y=Math.atan2(t.x,t.z);box(g,-3,2,0,.4,5,8.5,0x64696d);box(g,3,2,0,.4,5,8.5,0x64696d);box(g,0,5,0,6.4,.4,8.5,0x64696d);box(g,0,4.7,0,.6,.15,1.5,0xffedb0);}else if(p.y>3){const g=new T.Group();scene.add(g);g.position.copy(p);g.rotation.y=Math.atan2(t.x,t.z);box(g,0,-.4,0,5,.8,8.5,0x777e85);for(const x of [-2.4,2.4])box(g,x,.65,0,.2,1.3,8.5,0x8c959d);if(Math.round(q/8)%4===0)box(g,0,-p.y/2,0,2,p.y,2,0x777e85);}}const internationalStops=[];for(const [name,x,z] of [['London St Pancras',0,-1500],['Calais',2400,-1800],['Paris Gare du Nord',2900,-1300]]){let u=0,best=Infinity;for(let j=0;j<=1000;j++){const p=internationalPath.getPointAt(j/1000),dist=(p.x-x)**2+(p.z-z)**2;if(dist<best){best=dist;u=j/1000}}internationalStops.push({name,u});const p=internationalPath.getPointAt(u),t=internationalPath.getTangentAt(u),g=new T.Group();sceneryClearanceGroups.push(g);scene.add(g);g.position.copy(p);g.rotation.y=Math.atan2(t.x,t.z);box(g,-6,.35,0,5,.7,90,0xbfc4c6);box(g,-5,5,0,6,.4,70,0x536c7b);for(let z=-30;z<=30;z+=15)box(g,-7,2.5,z,.4,5,.4,0x43505a);box(g,-17,5,0,15,10,40,0xc3b5a3);const c=document.createElement('canvas');c.width=512;c.height=96;const cx=c.getContext('2d');cx.fillStyle='#17334d';cx.fillRect(0,0,512,96);cx.fillStyle='white';cx.font='bold 34px sans-serif';cx.textAlign='center';cx.fillText(name,256,62);const sign=new T.Sprite(new T.SpriteMaterial({map:new T.CanvasTexture(c)}));sign.position.set(-5,7,0);sign.scale.set(16,3,1);g.add(sign);for(let j=0;j<30;j++){const h=8+(j%7)*4;box(g,-35-(j%5)*18,h/2,-65+Math.floor(j/5)*24,14,h,18,0xa6a9aa);}}let sw=false,bt=-1,routeChoice=0,careerNetwork=0,cargoType='Passenger',cargoLoaded=false,cargoTrips=0;const cargoMeshes=[];const coalStart=length*.87,coalEnd=length*.06,[csp,cst]=pose(coalStart),[cep,cet]=pose(coalEnd);const coalPath=new T.CatmullRomCurve3([csp,csp.clone().addScaledVector(cst,100),new T.Vector3(-1050,0,200),new T.Vector3(-1550,0,100),new T.Vector3(-1950,0,-250),new T.Vector3(-1950,0,-850),new T.Vector3(-1400,0,-1050),new T.Vector3(-900,0,-750),cep.clone().addScaledVector(cet,-100),cep],false,'catmullrom',.4);coalPath.arcLengthDivisions=3000;const coalRoute={start:coalStart,end:coalEnd,path:coalPath,len:coalPath.getLength()};for(const side of [-.85,.85]){const pts=Array.from({length:1001},(_,i)=>{const p=coalPath.getPointAt(i/1000),t=coalPath.getTangentAt(i/1000);return p.add(new T.Vector3(t.z*side,.27,-t.x*side))});scene.add(new T.Mesh(new T.TubeGeometry(new T.CatmullRomCurve3(pts),1000,.075,5,false),mat(0xbac4cb)));}const coalSleepers=new T.InstancedMesh(new T.BoxGeometry(2.5,.16,.28),mat(0x55473c),Math.floor(coalRoute.len/.8));for(let i=0;i<coalSleepers.count;i++){const u=i/coalSleepers.count,p=coalPath.getPointAt(u),t=coalPath.getTangentAt(u);dummy.position.set(p.x,.08,p.z);dummy.rotation.y=Math.atan2(t.x,t.z);dummy.updateMatrix();coalSleepers.setMatrixAt(i,dummy.matrix);}scene.add(coalSleepers);const cargoSites=[{name:'Pine Valley Coal Mine',route:5,u:.28,type:'Coal'},{name:'Lake Junction Power Station',route:5,u:.67,type:'Coal'},{name:'Calais Container Port',route:4,u:internationalStops[1].u,type:'Freight'},{name:'Paris Freight Terminal',route:4,u:internationalStops[2].u,type:'Freight'}];const industrialHooks=[],industrialBelts=[],portHoists=[];let cargoJob=null;function industrialCylinder(g,x,y,z,r,h,c,r2=r){const m=new T.Mesh(new T.CylinderGeometry(r2,r,h,16),mat(c));m.position.set(x,y,z);g.add(m);return m}function conveyor(g,a,b){const p=new T.Vector3(...a),q=new T.Vector3(...b),mid=p.clone().lerp(q,.5),m=box(g,mid.x,mid.y,mid.z,2.8,.8,p.distanceTo(q),0x414a4e);m.quaternion.setFromUnitVectors(new T.Vector3(0,0,1),q.clone().sub(p).normalize());industrialBelts.push({site:g.industrySite,m,len:p.distanceTo(q)});for(const u of [.25,.65]){const v=p.clone().lerp(q,u);box(g,v.x,v.y/2,v.z,.6,v.y,.6,0x777d80)}}function gantry(g,z){for(const x of [-2.7,9]){box(g,x,7,z,.7,14,.9,0xe4aa36);box(g,x,.25,z,2,.5,3,0x41494d)}for(const x of [-2.7,9])box(g,x,13.5,z,.8,.8,5,0xe4aa36);box(g,3.2,14,z,13,.9,1.4,0xe4aa36);const trolley=new T.Group();g.add(trolley);trolley.position.set(5,13,z);box(trolley,0,0,0,1.8,.8,1.5,0x41494d);const cable=box(trolley,0,-4,0,.09,8,.09,0x292d30);const spreader=box(trolley,0,-8,0,2.5,.35,5,0xe4aa36);industrialHooks.push({trolley,cable,spreader,site:g.industrySite,z});}for(const site of cargoSites){const path=site.route===5?coalPath:internationalPath,p=path.getPointAt(site.u),t=path.getTangentAt(site.u),g=new T.Group();sceneryClearanceGroups.push(g);scene.add(g);g.position.copy(p);g.rotation.y=Math.atan2(t.x,t.z);site.group=g;site.kind=site.type==='Coal'?(site.name.includes('Mine')?'mine':'power'):(site.name.includes('Port')?'port':'freight');g.industrySite=site;box(g,35,.08,0,64,.16,115,0x777e82);box(g,58,.18,0,7,.06,112,0x454b50);for(let z=-50;z<55;z+=10)box(g,58,.22,z,.12,.02,4,0xe4d9a1);const c=document.createElement('canvas');c.width=768;c.height=100;const cx=c.getContext('2d');cx.fillStyle='#263842';cx.fillRect(0,0,768,100);cx.fillStyle='white';cx.font='bold 40px sans-serif';cx.textAlign='center';cx.fillText(site.name,384,65);const sign=new T.Sprite(new T.SpriteMaterial({map:new T.CanvasTexture(c)}));sign.position.set(12,9,0);sign.scale.set(18,2.4,1);g.add(sign);if(site.type==='Coal'){const mine=site.name.includes('Mine');for(let j=0;j<3;j++){industrialCylinder(g,18,8,-22+j*17,4,10,0x92999a);industrialCylinder(g,18,2.2,-22+j*17,1.2,2.5,0x70787b,4);for(const x of [14,22])box(g,x,2.5,-22+j*17,.45,5,.45,0x444c50);}for(let j=0;j<6;j++){const m=new T.Mesh(new T.ConeGeometry(5+j%2,4+j%3,9),mat(0x303235));m.position.set(36+j%2*12,2,-24+Math.floor(j/2)*19);g.add(m);}conveyor(g,[42,3,-20],[18,14,-22]);conveyor(g,[18,11,0],[0,7,0]);for(const x of [-2.6,2.6])box(g,x,3.5,0,.5,7,.5,0x697276);box(g,0,7,0,6,2,8,0x838b8d);box(g,0,5.4,0,2,1.2,2,0x444b50);if(mine){for(let j=0;j<4;j++)box(g,49+j*3,-.1+j*.15,-38,10,.5+j*.3,28,0x655e52);box(g,46,5,32,13,10,17,0x8a8172);box(g,46,12,32,5,4,5,0x4c5357);conveyor(g,[46,10,32],[36,3,10]);}else{box(g,42,8,28,28,16,26,0x9a9b94);for(let j=0;j<2;j++){industrialCylinder(g,35+j*14,18,40,2.2,36,0x8b8580,1.6);industrialCylinder(g,35+j*14,34,40,1.7,3,0xc1bcb4);const tower=new T.Mesh(new T.LatheGeometry([new T.Vector2(7,0),new T.Vector2(6,5),new T.Vector2(4,13),new T.Vector2(4.5,20)],24),mat(0xb5b6b0));tower.position.set(36+j*18,0,-42);g.add(tower);}}}else{for(let j=0;j<24;j++){const x=17+(j%4)*7,z=-43+Math.floor(j/4)*15;for(let k=0;k<1+j%3;k++){box(g,x,1.4+k*2.8,z,2.6,2.7,12,[0xb64c35,0x3474a1,0xd4a54a,0x567b61][(j+k)%4]);for(let n=-5;n<=5;n++)box(g,x-1.32,1.4+k*2.8,z+n,.08,2.5,.09,0x626a6e);}}gantry(g,-18);gantry(g,18);box(g,43,5,30,20,10,30,0x9da5a9);for(let j=0;j<4;j++)box(g,32.9,2.2,20+j*6,.15,4,4,0x45545e);if(site.name.includes('Port')){box(g,100,.01,0,72,.12,160,0x287da6);box(g,64,.5,0,8,1,145,0x9da2a3);const hull=new T.Group();site.ship=hull;g.add(hull);hull.position.set(90,0,0);box(hull,0,1,0,15,3,82,0x343e49);box(hull,0,2.6,0,15,.6,82,0xa04437);const bow=new T.Mesh(new T.ConeGeometry(8,12,4),mat(0x343e49));bow.rotation.x=Math.PI/2;bow.position.set(0,1,46);hull.add(bow);box(hull,0,7,-32,13,9,12,0xe1e5e5);box(hull,0,10,-26,12,1.5,.3,0x344d60);industrialCylinder(hull,3,13,-35,1.2,5,0x424b50);for(let j=0;j<18;j++)box(hull,-4+j%3*4,4.5+Math.floor(j/9)*2.8,-18+Math.floor(j%9/3)*15,3.5,2.7,12,[0xb64c35,0x3474a1,0xd4a54a][j%3]);for(const z of [-30,30]){box(g,65,11,z,1.5,22,1.5,0xd9a23c);box(g,78,22,z,28,1.3,1.3,0xd9a23c);portHoists.push({site,z});}}}}function selectRoute(n){if(n===5&&!recyclingSidingRequested){sidingRequested=false;sidingButton.textContent='Select siding (X)';}routeChoice=n;sw=n!==0;const a=n===4?internationalRoute:n===5?coalRoute:n===3?regionalRoute:n===2?crossRoute:originalRoute;bs=a.start;be=a.end;branch=a.path;bl=a.len;}const ROUTE_LABELS=['Local','Express','Cross-country','Regional railway','International railway','Coal mainline'];
function routeButtonLabel(){return 'Route: '+(ROUTE_LABELS[routeChoice]||'Local');}
function toggle(){
 if(aircraftMode||playerSiding||bt>=0)return;
 if(!freeDrive){$('status').textContent='Choose a career in the depot or use Recycling track (Z)';return;}
 if(recyclingSidingRequested){cancelRecyclingTrack();selectRoute(0);}
 else if(routeChoice===5&&recyclingWorks){selectRoute(0);requestRecyclingTrack();return;}
 else selectRoute((routeChoice+1)%6);
 $('junction').textContent=routeButtonLabel();
 switchMarkers.forEach(m=>m.material.color.setHex(sw?0x35eaff:0xffbf35));
 $('status').textContent=ROUTE_LABELS[routeChoice]+' route selected';
}$('junction').onclick=toggle;addEventListener('keydown',e=>{if(e.code==='KeyJ'&&!e.repeat)toggle()});function trainPose(offset){if(depotRide)return depotPose(depotRide,offset);if(playerSiding)return sidingPose(playerSiding,offset);if(turn)return turnPose(offset);if(bt<0)return reverse?reversePose(d-offset):pose(d-offset);const q=bt-offset;if(q<0)return pose(bs+q);if(q>bl)return pose(be+q-bl);return [branch.getPointAt(q/bl),branch.getTangentAt(q/bl)]}const signals=[];let completed=0,delivered=0,mission=0;const missions=[{name:'Local service',stops:3,reward:300},{name:'Commuter service',stops:5,reward:750},{name:'Full network tour',stops:8,reward:1500}];let health=100,crashed=false,impactCooldown=0;function aiCars(type){if(type==='Maglev')return [maglevCar(true),maglevCar(false,true)];if(type==='Shinkansen')return [bulletCar(true),bulletCar(false,true)];const lead=car(true),wagon=car(false);if(type==='Coal'||type==='Freight'){wagon.clear();box(wagon,0,.65,0,2.7,.4,9.5,0x41484b);for(const x of [-.85,.85])for(const z of [-3,3])box(wagon,x,.35,z,.45,.7,.8,0x25292c);if(type==='Coal'){for(const x of [-1.2,1.2])box(wagon,x,1.5,0,.2,1.5,9,0x45484a);for(const z of [-4.4,4.4])box(wagon,0,1.5,z,2.5,1.5,.2,0x45484a);for(let i=0;i<4;i++){const m=new T.Mesh(new T.ConeGeometry(1.25,1.2,7),mat(0x242628));m.position.set(0,1.6,-3+i*2);wagon.add(m);}}else{box(wagon,0,1.85,0,2.5,2,8.8,0xb64c35);for(let z=-4;z<4.5;z+=.5)box(wagon,1.27,1.85,z,.08,1.9,.08,0x783d31);}stockDetail(wagon,type.toLowerCase());}if(type==='Express'||type==='International'){const paint=type==='Express'?0xe36836:0x7864bd;lead.children[0].material=mat(paint);wagon.children[0].material=mat(paint);}return [lead,wagon]}const MAX_AI=80,mainFleet=Math.min(24,Math.max(8,Math.floor(length/190)));const allRoles=['Passenger','Express','International','Freight','Coal','Maglev','Shinkansen'];const pickRole=roles=>roles[Math.floor(Math.random()*roles.length)];const roleSpec=type=>TRAIN_SPECS[type]||TRAIN_SPECS.Standard;const roleSpeed=type=>Math.min(roleSpec(type).maxKmh/3.6,({Passenger:16,Express:28,International:33,Freight:17,Coal:12,Maglev:112,Shinkansen:76}[type])*(.85+Math.random()*.3));function makeBot(roles,settings){const type=pickRole(roles);return {...settings,v:roleSpeed(type),speed:0,type,cars:aiCars(type),wait:0,lastStop:-1};}const bots=Array.from({length:mainFleet},(_,i)=>makeBot(allRoles,{d:length*(i+1)/(mainFleet+1),reverse:i%2===1}));const sparks=[],wrecks=[],playerDebris=[],originalPaint=new Map();cars.forEach(g=>g.traverse(m=>{if(m.isMesh)originalPaint.set(m,m.material)}));let rescueJob=null;function restoreTrain(){health=100;crashed=false;clearCrashSmoke(playerSignalOwner);clearCrashOverlays(playerSignalOwner);collisionNotice=null;for(const g of cars){g.rotation.z=0;g.rotation.x=0;g.traverse(m=>{if(originalPaint.has(m))m.material=originalPaint.get(m)})}for(const m of playerDebris.splice(0)){scene.remove(m);const i=wrecks.indexOf(m);if(i>=0)wrecks.splice(i,1);m.geometry.dispose();}}
function wreckTrain(list,owner=playerSignalOwner){return addWreckDebris(list,owner);}
function wreckBot(bot,point=bot.cars[0].position,speed=16){if(bot.wrecked)return;bot.recoveryPaint=new Map();bot.cars.forEach(g=>g.traverse(m=>{if(m.isMesh)bot.recoveryPaint.set(m,m.material)}));bot.wrecked=true;bot.speed=0;bot.debris=wreckTrain(bot.cars,bot);refreshEmergencyProtection();crashBurst(point,speed);$('status').textContent='AI train wreck: railway obstructed';}
function impact(speed,point=cars[0].position,car=cars[0]){if(impactCooldown>0||crashed)return;impactCooldown=3;health=Math.max(0,health-Math.max(8,Math.round(speed*4)));v=0;stop();crashed=health===0;collisionNotice={speed:Math.round(speed*3.6),time:3,point:point.clone()};$('status').textContent=health?'Collision! Train damaged.':'Train wrecked. Call AI crew ($300) or choose free self-recovery.';if(crashed){wreckTrain(cars);refreshEmergencyProtection();}else{markCrashCar(car,playerSignalOwner,false,reverseGear?-1:1);attachCrashSmoke(car,playerSignalOwner,.55);}crashBurst(point,speed);}
$('repair').textContent='Call AI rescue crew ($300)';$('repair').onclick=requestPaidRecovery;let reverse=false,turnRequested=false,turn=null;const turnAt=length*.5625;const [tp,tt]=pose(turnAt),[rp]=reversePose(length-turnAt);const n=new T.Vector3(tt.z,0,-tt.x),center=tp.clone().lerp(rp,.5).addScaledVector(tt,48);const table=new T.Group();scene.add(table);table.position.copy(center);const pit=new T.Mesh(new T.CylinderGeometry(18,18,.35,64),mat(0x444b50));pit.position.copy(center);pit.position.y=-.1;scene.add(pit);box(table,0,.12,0,3.5,.25,34,0x777d82);for(const x of [-.85,.85])box(table,x,.28,0,.13,.14,34,0xc4cbd0);for(let z=-16;z<=16;z+=.8)box(table,0,.08,z,2.7,.16,.28,0x55473c);const heading=Math.atan2(tt.x,tt.z);table.rotation.y=heading;const approach=[tp,rp].map((p,i)=>new T.CubicBezierCurve3(p,p.clone().addScaledVector(tt,15),center.clone().addScaledVector(tt,-28),center.clone().addScaledVector(tt,-17)));const tl=100;for(const path of approach)for(const side of [-.85,.85]){const pts=Array.from({length:65},(_,i)=>{const p=path.getPointAt(i/64),t=path.getTangentAt(i/64);return p.add(new T.Vector3(t.z*side,.27,-t.x*side))});scene.add(new T.Mesh(new T.TubeGeometry(new T.CatmullRomCurve3(pts),64,.075,5,false),mat(0xbac4cb)))}function tablePose(a,offset){const q=a.travel,entry=a.fromReverse?length-turnAt:turnAt,exit=length-entry,base=a.fromReverse?heading+Math.PI:heading;if(q<34){const u=Math.max(0,(q-offset)/34);if(q<offset)return a.fromReverse?reversePose(entry+q-offset):pose(entry+q-offset);const path=approach[a.fromReverse?1:0],p=path.getPointAt(Math.min(1,u)),t=path.getTangentAt(Math.min(1,u));return [p,t]}if(q<66){const ang=base+Math.PI*(q-34)/32,t=new T.Vector3(Math.sin(ang),0,Math.cos(ang));return [center.clone().addScaledVector(t,10.5-offset),t]}const path=approach[a.fromReverse?0:1],u=Math.max(0,1-(q-66-offset)/34);if(q-66<offset){const t=new T.Vector3(Math.sin(base+Math.PI),0,Math.cos(base+Math.PI));return [center.clone().addScaledVector(t,10.5+q-66-offset),t]}if(q-66-offset>34)return a.fromReverse?pose(exit+q-100-offset):reversePose(exit+q-100-offset);return [path.getPointAt(u),path.getTangentAt(u).negate()]}const tc=approach[0];$('direction').onclick=()=>{if(turn||playerSiding||depotRide)return;turnRequested=!turnRequested;$('status').textContent=turnRequested?'Turnaround selected beyond Harbour Town':'Continue on current track'};function turnPose(offset){return tablePose(turn,offset)} const sidings=[.025,.275,.40,.65,.90].flatMap(fr=>[false,true].map(reverse=>({fr,reverse}))).map(({fr,reverse})=>{const start=reverse?length*(1-fr)-65:length*fr,end=start+65;function at(q){const [p,t]=(reverse?reversePose:pose)(start+q);const off=-8*Math.sin(Math.PI*Math.max(0,Math.min(1,q/65)))**2;p.x+=t.z*off;p.z-=t.x*off;return p}const path=new T.CatmullRomCurve3(Array.from({length:66},(_,i)=>at(i)));const len=path.getLength();for(const side of [-.85,.85]){const pts=Array.from({length:101},(_,i)=>{const p=path.getPointAt(i/100),t=path.getTangentAt(i/100);return new T.Vector3(p.x+t.z*side,.27,p.z-t.x*side)});scene.add(new T.Mesh(new T.TubeGeometry(new T.CatmullRomCurve3(pts),100,.075,5,false),mat(0xbac4cb)))}for(let i=0;i<len;i+=.8){const p=path.getPointAt(i/len),t=path.getTangentAt(i/len);box(scene,p.x,.08,p.z,2.5,.16,.28,0x55473c).rotation.y=Math.atan2(t.x,t.z)}return {start,end,path,len,reverse}});function aiTurnPose(bot,offset){return tablePose(bot.turn,offset)}function sidingPose(bot,offset){const a=bot.siding,q=bot.progress-offset;if(q<0)return (a.reverse?reversePose:pose)(a.start+q);if(q>a.len)return (a.reverse?reversePose:pose)(a.end+q-a.len);return [a.path.getPointAt(q/a.len),a.path.getTangentAt(q/a.len)]}let playerSiding=null,sidingRequested=false;const sidingButton=document.createElement('button');sidingButton.textContent='Select siding (X)';$('direction').after(sidingButton);let recyclingTrackButton=null,recyclingDepotButton=null;
function onRecyclingTrack(){return !!recyclingWorks&&playerSiding?.siding===recyclingWorks.a;}
function updateRecyclingRouteButtons(){
 const label=onRecyclingTrack()?'On recycling track':recyclingSidingRequested?'Cancel recycling track (Z)':'Recycling track (Z)';
 for(const b of [recyclingTrackButton,recyclingDepotButton])if(b){if(b.textContent!==label)b.textContent=label;b.disabled=!recyclingWorks||aircraftMode||onRecyclingTrack();b.setAttribute('aria-pressed',String(recyclingSidingRequested||onRecyclingTrack()));}
}
function requestRecyclingTrack(){
 if(!recyclingWorks){$('status').textContent='Recycling works unavailable on this map';return false;}
 if(aircraftMode){$('status').textContent='Return to the rail cab to select a track';return false;}
 if(onRecyclingTrack()){$('status').textContent='Already on recycling track. Stop at the works marker.';return false;}
 if(recyclingSidingRequested){cancelRecyclingTrack();return false;}
 recyclingSidingRequested=true;sidingRequested=true;
 // Do not change a moving train's current path. After a branch, depot or other
 // siding is cleared, the selected recycling junction will be taken on the forward local line.
 if(!depotRide&&depotChoice>=0){depotChoice=-1;depotButton.textContent='Depot route (D): off';}
 if(!playerSiding)sidingButton.textContent='Recycling track selected (X cancels)';
 $('junction').textContent='Route: Recycling works';
 $('status').textContent=reverse?'Recycling track selected — use the turnaround junction to return to forward local':bt>=0||depotRide||playerSiding?'Recycling track queued — rejoin the forward local line':'Recycling track selected — follow signals to the works';
 updateRecyclingRouteButtons();return true;
}
function cancelRecyclingTrack(){
 recyclingSidingRequested=false;sidingRequested=false;
 if(!playerSiding)sidingButton.textContent='Select siding (X)';
 $('junction').textContent=routeButtonLabel();
 $('status').textContent='Recycling track cancelled — normal route restored';
 updateRecyclingRouteButtons();
}
function selectSiding(){
 if(recyclingSidingRequested){cancelRecyclingTrack();return;}
 if(cargoType==='Coal'&&!playerSiding){$('status').textContent='Coal mainline selected — passing siding not required';return;}
 if(playerSiding){$('status').textContent='Already on siding. Drive forward to exit.';return;}
 if(!sidingRequested&&salvageCargo.length&&recyclingWorks){requestRecyclingTrack();return;}
 sidingRequested=!sidingRequested;
 sidingButton.textContent=sidingRequested?'Cancel siding (X)':'Select siding (X)';
 $('status').textContent=sidingRequested?'Next passing siding selected':'Main track selected';
}
sidingButton.onclick=selectSiding;addEventListener('keydown',e=>{if(e.code==='KeyX'&&!e.repeat)selectSiding()});let d=0,v=0,power=0,brake=1,money=0,passengers=0,next=0,view=0,doors=false,last=performance.now();const heldDriveKeys=new Set();let driveHoldTime=0,driveHoldDirection=0,trafficHold='';function driverBlockReason(){return paused?'Game paused — press P':activeWorksite?.roadFreeDrive?'Road vehicle selected — use W/S and A/D':rescueOperations.some(o=>o.manualWorksite&&!o.finished)?'Rescue equipment deployed — resume with R':aircraftMode?'Piloting rescue aircraft':crashed?'Train damaged — call rescue':rescueJob?'Rescue crew working':depotJob?'Depot service running':cargoJob?'Cargo transfer in progress':taskPanel.style.display==='block'?'Finish the emergency task':parkingBrake?'Parking brake ON — press K':doors?'Doors open — press E to close':fuel<=0?'Out of fuel — refuel at a station':'';}function applyLever(value,announce=true){const reason=driverBlockReason();if(value>0&&reason){if(announce)$('status').textContent=reason;return false;}const lever=Math.max(-1,Math.min(1,value));power=Math.max(0,lever);brake=Math.max(0,-lever);return true;}function setPower(step=.2,announce=true){return applyLever(Math.min(1,power+step),announce)}function setBrake(step=.2){return applyLever(-Math.min(1,brake+step))}function setCoast(){applyLever(0)}function stop(){power=0;brake=1}function updateHeldDrive(dt){const up=heldDriveKeys.has('KeyW')||heldDriveKeys.has('ArrowUp'),down=heldDriveKeys.has('KeyS')||heldDriveKeys.has('ArrowDown');const direction=down?-1:up?1:0;if(direction!==driveHoldDirection){driveHoldTime=0;driveHoldDirection=direction;}if(!direction)return;driveHoldTime+=dt;if(driveHoldTime>=.22){if(direction>0)setPower(dt*1.25,false);else setBrake(dt*1.25);}}function driveKeyDown(e){if(['INPUT','SELECT','TEXTAREA'].includes(e.target?.tagName))return false;if(!['KeyW','ArrowUp','KeyS','ArrowDown','KeyQ','Space'].includes(e.code))return false;e.preventDefault();if(e.code==='Space'){heldDriveKeys.clear();stop();return true;}if(e.code==='KeyQ'){heldDriveKeys.clear();if(!e.repeat)setCoast();return true;}if(!e.repeat&&!heldDriveKeys.has(e.code)){heldDriveKeys.add(e.code);if(e.code==='KeyS'||e.code==='ArrowDown')setBrake();else setPower();}return true;}function distance(a,b){return Math.abs(((a-b+length/2)%length+length)%length-length/2)}function openDoors(){if(SERVICE_MODELS.includes(playerModel)){serviceInteract();return;}if(cargoType!=='Passenger'){handleCargo();return;}if(doors){if(dwell>0){$('status').textContent='Passengers still boarding: '+Math.ceil(dwell)+' s';return}doors=false;$('status').textContent='Doors closed. Ready to depart.';return}if((freeDrive||careerNetwork!==0)&&bt>=0&&(routeChoice===3||routeChoice===4)&&v<=.25&&(routeChoice===4?internationalStops:regionalStops).some(st=>Math.abs(bt-st.u*bl)<15)){if(cargoType!=='Passenger'){handleCargo();return;}doors=true;dwell=5;stop();if(!freeDrive){const st=(routeChoice===4?internationalStops:regionalStops).find(st=>Math.abs(bt-st.u*bl)<15);if(st&&!st.served){st.served=true;money+=250;careerXP+=40;careerStops++;saveCareer();}}$('status').textContent='Intercity platform — boarding';return;}if(careerNetwork===4&&!freeDrive&&bt<0){$('status').textContent='Local stations are optional for international service. Continue to the international junction.';return;}if(depotRide||playerSiding||turn||bt>=0||v>.25||(freeDrive?!stations.some(st=>distance(reverse?-d:d,st.d)<=9):distance(reverse?-d:d,stations[next].d)>9)){$('status').textContent='Stop at the next platform first.';return}doors=true;dwell=5;if(freeDrive){stop();$('status').textContent='Doors open — optional station stop';return;}careerStops++;careerXP+=25;const accuracy=distance(reverse?-d:d,stations[next].d);if(accuracy<3){money+=75;careerXP+=15;perfectStops++;}saveCareer();stop();money+=passengers*12;if(passengers){delivered+=passengers;completed++;if(completed>=missions[mission].stops){money+=missions[mission].reward;mission=(mission+1)%missions.length;completed=0;}}passengers=passengerDemand(next);dwell=Math.min(9,3+Math.ceil(passengers/18));$('status').textContent='Passengers boarded: '+passengers+' · '+dwell+' s dwell';next=(next+(reverse?-1:1)+stations.length)%stations.length}const viewNames=['Chase','Cab / FPV','Overhead','Side'];function changeView(){view=(view+1)%viewNames.length;$('view').textContent='Camera: '+viewNames[view]+' (C)';}$('power').onclick=()=>setPower();$('brake').onclick=()=>setBrake();$('coast').onclick=setCoast;const leverPanel=document.createElement('div');leverPanel.style.cssText='margin:6px 0 10px;padding:8px;background:#20394a;border-radius:6px;font:12px system-ui';const leverReadout=document.createElement('div');const driveLever=document.createElement('input');driveLever.type='range';driveLever.min=-100;driveLever.max=100;driveLever.step=1;driveLever.value=-100;driveLever.setAttribute('aria-label','Combined throttle and brake lever');driveLever.style.cssText='width:100%;accent-color:#56c8ef;cursor:pointer';const leverLabels=document.createElement('div');leverLabels.style.cssText='display:flex;justify-content:space-between;color:#b9d5e4';for(const label of ['BRAKE','COAST','POWER']){const span=document.createElement('span');span.textContent=label;leverLabels.append(span);}const leverStatus=document.createElement('div');leverStatus.style.cssText='margin-top:5px;color:#ffca78';leverPanel.append(leverReadout,driveLever,leverLabels,leverStatus);$('coast').after(leverPanel);driveLever.oninput=()=>{heldDriveKeys.clear();applyLever(Number(driveLever.value)/100);};function updateDriveDisplay(){const percent=Math.round((power-brake)*100);driveLever.value=percent;leverReadout.textContent=power>0?'Throttle '+Math.round(power*100)+'%':brake>0?'Brake '+Math.round(brake*100)+'%':'Coasting';const reason=driverBlockReason();leverStatus.textContent=reason||trafficHold||(depotRide||playerSiding?'Track limit: 30 km/h':'Manual driving · Q: coast');}$('doors').onclick=openDoors;$('view').onclick=changeView;$('reset').onclick=()=>location.reload();addEventListener('keydown',e=>{if(driveKeyDown(e))return;if(!e.repeat&&e.code==='KeyE')openDoors();if(!e.repeat&&e.code==='KeyC')changeView()});addEventListener('keyup',e=>heldDriveKeys.delete(e.code));addEventListener('blur',()=>{heldDriveKeys.clear();driveHoldTime=0;driveHoldDirection=0;});document.addEventListener('visibilitychange',()=>{if(document.hidden)heldDriveKeys.clear();});addEventListener('resize',()=>{renderer.setSize(innerWidth,innerHeight);camera.aspect=innerWidth/innerHeight;camera.updateProjectionMatrix()});let emergency=null,incidentClock=9,rescues=0,incidentsEnabled=true,lastIncidentTrack=null;const emergencyPanel=document.createElement('div');emergencyPanel.style.cssText='margin:8px 0;color:#ffca78;font-size:13px';$('status').after(emergencyPanel);const dispatch=document.createElement('button');dispatch.textContent='Respond / request recovery (R)';emergencyPanel.after(dispatch);const taskPanel=document.createElement('div');taskPanel.style.cssText='display:none;position:fixed;left:50%;top:18%;transform:translateX(-50%);z-index:1100;background:#14232c;color:white;border:2px solid #ffba55;border-radius:12px;padding:18px;width:290px';document.body.append(taskPanel);let taskIncident=null,taskStep=0,taskWork=null;function openIncidentTasks(e){if(e.remaining>0)return;if(taskIncident!==e){taskIncident=e;taskStep=0;taskWork=null;}renderIncidentTasks();}function renderIncidentTasks(){const e=taskIncident;if(!e||e!==emergency){taskPanel.style.display='none';return;}taskPanel.style.display='block';taskPanel.style.width='min(520px,85vw)';taskPanel.replaceChildren();const title=document.createElement('h3');title.textContent=e.kind+' — hands-on response';taskPanel.append(title);const hint=document.createElement('p');taskPanel.append(hint);const c=document.createElement('canvas');c.width=480;c.height=260;c.style.cssText='width:100%;touch-action:none;background:#24343d;border-radius:6px';taskPanel.append(c);const ctx=c.getContext('2d');if(!taskWork){taskWork={secured:false,items:Array.from({length:e.major?12:e.kind==='Fallen tree'?4:6},(_,i)=>({x:e.major?166+(i%3)*61:190+(i%2)*65,y:e.major?42+Math.floor(i/3)*57:65+Math.floor(i/2)*60,done:false,cut:0})),wires:[2,0,1],connected:[],patient:0,drag:null};}const w=taskWork;w.fireHeat??=Array.from({length:6},()=>1);function finish(){if(!canRespondToIncident(e))return;e.remaining=12;e.automatic=false;startRescueOperation('incident',e,false,isDutyVehicle()?'player-rail':'dispatch');taskPanel.style.display='none';taskIncident=null;taskWork=null;}function draw(){ctx.clearRect(0,0,480,260);ctx.fillStyle='#24343d';ctx.fillRect(0,0,480,260);ctx.font='15px sans-serif';ctx.textAlign='center';function rect(x,y,ww,hh,color,label){ctx.fillStyle=color;ctx.fillRect(x,y,ww,hh);ctx.fillStyle='white';if(label)ctx.fillText(label,x+ww/2,y+hh/2+5);}if(!w.secured){hint.textContent='Drag the red protection marker into the marked safety zone.';rect(30,100,70,60,'#b43838','STOP');ctx.strokeStyle='#ffca78';ctx.lineWidth=3;ctx.strokeRect(345,85,100,90);ctx.fillStyle='white';ctx.fillText('Safety zone',395,75);if(w.drag)rect(w.drag.x-35,w.drag.y-30,70,60,'#b43838','STOP');return;}if(fireIncident(e)){hint.textContent='Hold and drag the hose across every flame until it is extinguished.';rect(90,172,300,40,'#545c5f','Equipment');for(let i=0;i<6;i++){const x=120+i*48,h=w.fireHeat[i];if(h<=0)continue;ctx.fillStyle='#fa6835';ctx.fillRect(x,170-h*85,27,h*85);ctx.fillStyle='#ffd063';ctx.fillRect(x+7,170-h*54,13,h*54);}if(w.drag){ctx.strokeStyle='#82d7fa';ctx.lineWidth=7;ctx.beginPath();ctx.moveTo(40,230);ctx.lineTo(w.drag.x,w.drag.y);ctx.stroke();}return;}if(signalIncident(e)){hint.textContent='Reconnect each coloured wire to its matching terminal by dragging.';const colors=['#ed6262','#65baff','#f1cf58'];for(let i=0;i<3;i++){rect(25,40+i*75,65,36,colors[i],'');rect(390,40+i*75,65,36,colors[w.wires[i]],'');if(w.connected.includes(i)){ctx.strokeStyle=colors[i];ctx.lineWidth=5;ctx.beginPath();ctx.moveTo(90,58+i*75);ctx.lineTo(390,58+w.wires.indexOf(i)*75);ctx.stroke();}}if(w.drag){ctx.strokeStyle=colors[w.drag.i];ctx.lineWidth=5;ctx.beginPath();ctx.moveTo(90,58+w.drag.i*75);ctx.lineTo(w.drag.x,w.drag.y);ctx.stroke();}return;}if(medicalIncident(e)){hint.textContent='Drag the passenger transport marker along the marked route to the medical crew.';rect(20,95,85,65,'#526b80','Train');rect(375,95,90,65,'#347d68','Medical');ctx.strokeStyle='#9cb1bd';ctx.setLineDash([7,7]);ctx.beginPath();ctx.moveTo(105,130);ctx.lineTo(375,130);ctx.stroke();ctx.setLineDash([]);rect(w.drag?w.drag.x-25:115,w.drag?w.drag.y-18:112,50,36,'#d69d46','Crew');return;}hint.textContent=e.kind==='Damaged rail'?'Drag the damaged rail sections into the repair collection zone.':e.kind==='Fallen tree'?'Saw each log by dragging across it three times, then drag it into the clearance zone.':'Drag every piece of debris off the rails into the clearance zone.';for(const x of [155,285])rect(x,0,5,260,'#a8b4ba','');for(let y=10;y<260;y+=25)rect(145,y,155,4,'#675a4c','');ctx.strokeStyle='#80c7a4';ctx.strokeRect(350,15,120,230);ctx.fillStyle='white';ctx.fillText('Clearance',410,35);for(const [i,o] of w.items.entries()){if(o.done)continue;const drag=w.drag?.i===i&&w.drag.mode==='move';const x=drag?w.drag.x:o.x,y=drag?w.drag.y:o.y;rect(x-24,y-15,48,30,e.kind==='Fallen tree'?'#795333':'#777f83',e.kind==='Fallen tree'?o.cut+'/3':'');}}function point(ev){const r=c.getBoundingClientRect();return {x:(ev.clientX-r.left)*480/r.width,y:(ev.clientY-r.top)*260/r.height};}c.onpointerdown=ev=>{const p=point(ev);if(!w.secured){if(p.x<115&&p.y>80&&p.y<180)w.drag={...p};}else if(fireIncident(e)){w.drag={...p,mode:'hose'};}else if(signalIncident(e)){const i=Math.round((p.y-58)/75);if(p.x<100&&i>=0&&i<3&&!w.connected.includes(i))w.drag={...p,i};}else if(medicalIncident(e)){if(p.x>95&&p.x<180&&Math.abs(p.y-130)<40)w.drag={...p};}else{const i=w.items.findIndex(o=>!o.done&&Math.abs(p.x-o.x)<30&&Math.abs(p.y-o.y)<22);if(i>=0)w.drag={...p,i,start:p.x,mode:e.kind==='Fallen tree'&&w.items[i].cut<3?'saw':'move'};}if(w.drag)c.setPointerCapture(ev.pointerId);draw();};c.onpointermove=ev=>{if(!w.drag)return;const p=point(ev);if(w.drag.mode==='saw'&&Math.abs(p.x-w.drag.start)>30){const o=w.items[w.drag.i];o.cut=Math.min(3,o.cut+1);w.drag.start=p.x;}if(w.drag.mode==='hose'){for(let i=0;i<6;i++){if(Math.abs(p.x-(133+i*48))<26&&p.y>65&&p.y<184)w.fireHeat[i]=Math.max(0,w.fireHeat[i]-.17);}if(w.fireHeat.every(h=>h<=0)){finish();return;}}Object.assign(w.drag,p);draw();};c.onpointerup=ev=>{if(!w.drag)return;const p=point(ev),d0=w.drag;w.drag=null;if(!w.secured){if(p.x>345&&p.y>85&&p.y<175)w.secured=true;}else if(fireIncident(e)){if(w.fireHeat.every(h=>h<=0)){finish();return;}}else if(signalIncident(e)){const i=Math.round((p.y-58)/75);if(p.x>380&&w.wires[i]===d0.i)w.connected.push(d0.i);if(w.connected.length===3){finish();return;}}else if(medicalIncident(e)){if(p.x>375&&Math.abs(p.y-130)<45){finish();return;}}else if(d0.mode==='move'&&p.x>350&&p.y>15&&p.y<245){const o=w.items[d0.i];o.done=true;if(w.items.every(o=>o.done)){finish();return;}}draw();};c.onpointercancel=()=>{w.drag=null;draw();};const close=document.createElement('button');close.textContent='Return to cab';close.onclick=()=>taskPanel.style.display='none';taskPanel.append(close);draw();}function respond(){
 if(activeWorksite?.roadFreeDrive)return roadFreeRespond(activeWorksite);
 if(activeWorksite)return;if(resumeManualWorksite())return;
 if(aircraftMode){aircraftResponse();return;}if(v>.25){$('status').textContent='Stop at the protecting red signal before deploying rescue equipment';return;}if(salvageDelivery){$('status').textContent='Finish unloading recovered material first';return;}
 const incident=canRespondToIncident(emergency)?emergency:incidentList().filter(canRespondToIncident).sort((a,b)=>a.g.position.distanceTo(cars[0].position)-b.g.position.distanceTo(cars[0].position))[0];if(incident){focusIncident(incident);if(isDutyVehicle()){incident.remaining=1;incident.automatic=false;incident.playerClaim=true;startRescueOperation('incident',incident,false,'player-worksite');}else openIncidentTasks(incident);return;}
 const red=signalRed(playerSignalOwner),bot=bots.find(b=>b.wrecked&&!b.rescueOperation&&(b.cars[0].position.distanceTo(cars[0].position)<65||red&&red.dist<24&&isProtectedBy(red.block,b)&&b.cars[0].position.distanceTo(cars[0].position)<410));
 if(bot){bot.recovery=1;bot.autoRecovery=false;bot.playerClaim=true;startRescueOperation('bot',bot,false,isDutyVehicle()?'player-worksite':'dispatch');return;}
 $('status').textContent='Stop at the protecting red signal and press R. Select a rescue role at the depot for direct control.';
}dispatch.onclick=respond;addEventListener('keydown',e=>{if(e.code==='KeyR'&&!e.repeat)respond()});function updateEmergency(dt){updateRouteIncident(dt);for(const b of bots){if(!b.wrecked)continue;if(!b.recovery){b.wreckAge=(b.wreckAge||0)+dt;if(!updatePlayerClaim(b,dt)&&b.wreckAge>=45){b.recovery=12;b.autoRecovery=true;}}if(b.recovery>0&&!b.rescueOperation)startRescueOperation('bot',b,!!b.autoRecovery);}}let fuel=100,upgrade=0,clock=8,weather='Clear',weatherTimer=55,trip=0;const dashboard=document.createElement('div');dashboard.style.cssText='font-size:12px;margin:6px 0;color:#b9e2ff';emergencyPanel.after(dashboard);const service=document.createElement('button');service.textContent='Refuel / upgrade (F / U)';dashboard.after(service);function atStation(){return !turn&&!playerSiding&&bt<0&&stations.some(st=>distance(reverse?-d:d,st.d)<14)&&v<.25}function refuel(){if(!atStation()){ $('status').textContent='Stop at a station to refuel';return}const cost=Math.ceil((100-fuel)*2);if(money<cost){$('status').textContent='Refuel costs $'+cost;return}money-=cost;fuel=100;$('status').textContent='Fuel replenished'}function improve(){if(!atStation()||money<800||upgrade>=3){$('status').textContent='Upgrade: stop at station, $800, max level 3';return}money-=800;upgrade++;$('status').textContent='Engine upgraded to level '+upgrade}service.onclick=refuel;const up=document.createElement('button');up.textContent='Upgrade engine $800 (U)';service.after(up);up.onclick=improve;addEventListener('keydown',e=>{if(e.repeat)return;if(e.code==='KeyF')refuel();if(e.code==='KeyU')improve()});const map=document.createElement('canvas');map.width=240;map.height=190;map.style.cssText='position:fixed;right:12px;top:12px;width:240px;height:190px;background:#14232cdd;border:1px solid #7996a5;border-radius:8px;pointer-events:none';document.body.append(map);const ctx=map.getContext('2d');let localMap=true;const trafficPanel=document.createElement('div');trafficPanel.style.cssText='position:fixed;left:12px;bottom:105px;background:#172a38;color:white;padding:8px;border-radius:6px;font:12px sans-serif;white-space:pre-line';document.body.append(trafficPanel);const headlight=new T.SpotLight(0xfff2d0,65,90,.35,.5,1);scene.add(headlight,headlight.target);const skyDay=new T.Color(0x9ac9e7),skyNight=new T.Color(0x101b38),skyFog=new T.Color(0x9ba9ae);let mapTimer=0;function environment(dt){clock=(clock+dt*.035)%24;weatherTimer-=dt;if(weatherTimer<=0&&!weatherLock){weather=['Clear','Fog','Rain'][Math.floor(Math.random()*3)];weatherTimer=65+Math.random()*60}const sun=Math.max(.08,Math.sin((clock-6)/24*Math.PI*2));updateVisualLighting(sun);const [p,t]=trainPose(reverseGear?21:0),dir=reverseGear?-1:1;headlight.position.set(p.x+t.x*4.5*dir,p.y+2.2,p.z+t.z*4.5*dir);headlight.target.position.set(p.x+t.x*40*dir,p.y+t.y*40*dir,p.z+t.z*40*dir);headlight.intensity=manualLights||sun<.35||cars[0].position.y< -2?65:0;fuel=freeDrive?100:Math.max(0,fuel-dt*(power*.055+v*.001));odometer+=v*dt;if(fuel===0)power=0;trip+=v*dt;dashboard.textContent=String(Math.floor(clock)).padStart(2,'0')+':'+String(Math.floor(clock%1*60)).padStart(2,'0')+' | '+weather+' | Fuel '+fuel.toFixed(0)+'% | '+(specialized()?playerModel.toUpperCase():'Engine L'+upgrade)+' | '+(trip/1000).toFixed(2)+' km';mapTimer-=dt;if(mapTimer<=0){drawMap();mapTimer=.2}}const depotStart=length*.79,depotEnd=length*.85;const [dp,dtan]=pose(depotStart),[ep2,etan]=pose(depotEnd);const depotHeading=ep2.clone().sub(dp).normalize(),normal=new T.Vector3(-depotHeading.z,0,depotHeading.x),DEPOT_MERGE_MAIN=depotEnd-90,DEPOT_MERGE_RELEASE=depotEnd+48;const depotTracks=[0,1,2].map(i=>{const offset=34+i*18,mid=dp.clone().lerp(ep2,.5).addScaledVector(normal,offset),doorIn=mid.clone().addScaledVector(depotHeading,-27),doorOut=mid.clone().addScaledVector(depotHeading,27);const path=new T.CurvePath();path.add(new T.CubicBezierCurve3(dp,dp.clone().addScaledVector(dtan,36),doorIn.clone().addScaledVector(depotHeading,-30),doorIn));path.add(new T.LineCurve3(doorIn,doorOut));path.add(new T.CubicBezierCurve3(doorOut,doorOut.clone().addScaledVector(depotHeading,30),ep2.clone().addScaledVector(etan,-36),ep2));const len=path.getLength(),bayQ=path.curves[0].getLength()+27,mergeStop=len-65;for(const side of [-.85,.85]){const pts=Array.from({length:101},(_,j)=>{const u=j/100,p=path.getPointAt(u),t=path.getTangentAt(u);return p.add(new T.Vector3(t.z*side,.27,-t.x*side))});scene.add(new T.Mesh(new T.TubeGeometry(new T.CatmullRomCurve3(pts),100,.075,5,false),mat(0xbac4cb)))}for(let q=0;q<len;q+=.8){const p=path.getPointAt(q/len),t=path.getTangentAt(q/len);box(scene,p.x,.08,p.z,2.5,.16,.28,0x55473c).rotation.y=Math.atan2(t.x,t.z)}const shed=new T.Group();scene.add(shed);shed.position.copy(mid);shed.rotation.y=Math.atan2(depotHeading.x,depotHeading.z);for(const x of [-4.15,4.15])for(const z of [-12,0,12])box(shed,x,3,z,.35,6,.35,0x52606a);box(shed,0,7,0,10,.55,34,i===2?0x9b7839:0x667e8d);for(const side of [-1,1]){box(shed,side*4.8,1.6,0,.35,3.2,34,0x8c969e);box(shed,side*4.8,5.8,0,.35,2.4,34,0x8c969e);for(let z=-15;z<=15;z+=5){box(shed,side*4.8,4,z,.4,1.6,4.5,0x8db5c8);box(shed,side*4.8,4,z+2.4,.5,2,.3,0x46545e);}for(const z of [-16.8,16.8]){box(shed,side*4.3,3,z,1.1,6,.5,0x697780);if(side===1)box(shed,0,6.55,z,10,.8,.5,0x697780);}}for(const side of [-1,1])box(shed,side*3.65,.015,0,2.4,.03,33,0x777b7c);for(let z=-12;z<=12;z+=6){box(shed,0,6.7,z,5,.15,.45,0xffedc1);if(i===2){box(shed,-3.7,1,z,1.2,2,1.4,0x356d48);box(shed,3.7,.7,z,1.1,1.4,1.5,0xc7a33b);box(shed,-3.9,5.4,z,.6,.45,1.9,0xf2bb4c);for(const x of [-3.8,3.8])box(shed,x,.035,z,1.3,.035,.15,0xf6c65c);}if(i===1){box(shed,3.6,1.5,z,1.1,3,1.2,0xd3a34a);}if(i===0){box(shed,-3.5,.8,z,1.2,.3,2.5,0x455f76);}}const board=document.createElement('canvas');board.width=512;board.height=128;const bc=board.getContext('2d');bc.fillStyle=['#17658c','#9a641d','#326b49'][i];bc.fillRect(0,0,512,128);bc.fillStyle='white';bc.font='bold 34px sans-serif';bc.textAlign='center';bc.fillText(['1 PASSENGER TERMINAL','2 REFUELLING BAY','3 RESCUE SHED'][i],256,52);bc.font='25px sans-serif';bc.fillText(i===2?'RESCUE FLEET  •  SERVICE B':'STOP HERE - PRESS B',256,99);const marker=new T.Sprite(new T.SpriteMaterial({map:new T.CanvasTexture(board)}));marker.position.set(0,8,0);marker.scale.set(16,4,1);shed.add(marker);for(const side of [-1,1]){box(shed,side*3.9,.35,0,1.6,.7,24,0x9da6a9);for(let j=-10;j<=10;j+=5)box(shed,side*3.9,1.2,j,.65,1.7,.65,[0x17658c,0xe2a336,0x43845b][i]);}return {path,len,bayQ,mergeStop,shed,start:depotStart,end:depotEnd,name:['Passenger terminal','Refuelling bay','Rescue & maintenance shed'][i]}});const depotSign=new T.Group();scene.add(depotSign);depotSign.position.copy(dp.clone().addScaledVector(normal,12));box(depotSign,0,3,0,.5,6,.5,0x334455);const signCanvas=document.createElement('canvas');signCanvas.width=512;signCanvas.height=128;const sc=signCanvas.getContext('2d');sc.fillStyle='#123c65';sc.fillRect(0,0,512,128);sc.fillStyle='#ffffff';sc.font='bold 44px sans-serif';sc.textAlign='center';sc.fillText('CENTRAL DEPOT',256,55);sc.font='26px sans-serif';sc.fillText('ENTRANCE - PRESS D',256,100);const signTexture=new T.CanvasTexture(signCanvas);const signSprite=new T.Sprite(new T.SpriteMaterial({map:signTexture,depthTest:false}));signSprite.position.y=7;signSprite.scale.set(19,4.75,1);depotSign.add(signSprite);const depotHUD=document.createElement('div');depotHUD.style.cssText='position:fixed;right:12px;top:210px;background:#123c65;color:white;padding:9px;border-radius:6px;font:13px sans-serif;max-width:240px';document.body.append(depotHUD);let depotRide={track:depotTracks[0],progress:depotTracks[0].bayQ},depotChoice=0,dispatchClock=20;d=depotStart;next=7;const depotButton=document.createElement('button');depotButton.textContent='On depot track';$('direction').after(depotButton);function chooseDepot(){if(depotRide||reverse)return;depotChoice=(depotChoice+2)%4-1;depotButton.textContent='Depot route (D): '+(depotChoice<0?'off':depotTracks[depotChoice].name)}depotButton.onclick=chooseDepot;addEventListener('keydown',e=>{if(e.code==='KeyD'&&!e.repeat)chooseDepot()});function depotPose(a,offset){const q=a.progress-offset;if(q<0)return pose(depotStart+q);if(q>a.track.len)return pose(depotEnd+q-a.track.len);return [a.track.path.getPointAt(q/a.track.len),a.track.path.getTangentAt(q/a.track.len)]}function depotClear(owner=playerSignalOwner){return mergePermission(owner)&&!signalConflict(signalBlockAt(signalMain(false),depotEnd+.01),owner);}let depotJob=null;function serviceDepot(){if(!depotRide||v>.25||Math.abs(depotRide.progress-depotRide.track.bayQ)>15||depotJob){$('status').textContent='Stop at the centre of a depot bay before pressing B';return}const i=depotTracks.indexOf(depotRide.track);depotJob={i,time:[5,8,12][i]};stop();$('status').textContent='Depot service in progress';}const serviceButton=document.createElement('button');serviceButton.textContent='Depot service (B)';serviceButton.onclick=serviceDepot;depotButton.after(serviceButton);addEventListener('keydown',e=>{if(e.code==='KeyB'&&!e.repeat)serviceDepot()});function updateDepot(dt){if(depotJob){v=0;stop();depotJob.time-=dt;if(depotJob.time<=0){const i=depotJob.i;if(i===0){passengers=Math.max(passengers,30);$('status').textContent='Passenger boarding complete';}else if(i===1){fuel=100;$('status').textContent='Depot refuelling complete';}else{restoreTrain();$('status').textContent='Depot maintenance complete';}depotJob=null;}}depotHUD.textContent=depotJob?'DEPOT SERVICE | '+Math.ceil(depotJob.time)+' s remaining':depotRide?'CENTRAL DEPOT | '+depotRide.track.name+' | B: service | '+Math.round(depotRide.track.bayQ-depotRide.progress)+' m to bay':reverse?'CENTRAL DEPOT | Forward track only':'CENTRAL DEPOT | '+Math.round((depotStart-d+length)%length)+' m ahead | D: select track';dispatchClock-=dt;if(dispatchClock<=0&&bots.length+branchServiceQueue.length<Math.min(MAX_AI,mainFleet+branchFleet+2)&&!depotRide&&!bots.some(b=>b.depot)&&(!reverse?distance(d,depotStart)>55:true)){const track=depotTracks[0],b=makeBot(allRoles,{d:depotStart,reverse:false,depot:{track,progress:track.bayQ}});b.cars.forEach((g,i)=>{const [p,t]=depotPose(b.depot,i*10.5);g.position.copy(p);g.rotation.y=Math.atan2(t.x,t.z);});if(!blocked(b.cars,[...cars,...bots.flatMap(o=>o.cars)])){bots.push(b);dispatchClock=75;}else{for(const g of b.cars){scene.remove(g);g.traverse(m=>{if(m.isMesh){m.geometry.dispose();if(m.isInstancedMesh)m.dispose();}});}dispatchClock=5;}} }let stationServed=0,delaySeconds=0,overshoots=0;const ops=document.createElement('div');ops.style.cssText='position:fixed;right:12px;top:255px;background:#172a38;color:white;padding:10px;border-radius:6px;font:13px sans-serif;white-space:pre-line';document.body.append(ops);addEventListener('keydown',e=>{if(e.code==='KeyH'&&!e.repeat){requestHornYield();try{const ac=new (window.AudioContext||window.webkitAudioContext)(),o=ac.createOscillator(),g=ac.createGain();o.frequency.value=220;g.gain.value=.12;o.connect(g);g.connect(ac.destination);o.start();o.stop(ac.currentTime+.65);o.onended=()=>ac.close()}catch{}}});function overlap(p,y,q,z){if(Math.abs(p.y-q.y)>3.5)return false;const dx=q.x-p.x,dz=q.z-p.z;if(dx*dx+dz*dz>122)return false;for(const a of [y,y+Math.PI/2,z,z+Math.PI/2]){const x=Math.sin(a),w=Math.cos(a),extent=b=>4.75*Math.abs(Math.cos(a-b))+1.35*Math.abs(Math.sin(a-b));if(Math.abs(dx*x+dz*w)>=extent(y)+extent(z))return false}return true}function snapshot(list){return list.map(g=>({p:g.position.clone(),y:g.rotation.y}))}function blocked(list,others){return list.some(g=>others.some(h=>overlap(g.position,g.rotation.y,h.position,h.rotation.y)))}function restore(list,snap){list.forEach((g,i)=>{g.position.copy(snap[i].p);g.rotation.y=snap[i].y})}let reverseGear=false;const gearButton=document.createElement('button');gearButton.textContent='Gear: Forward (G)';gearButton.style.cssText='position:fixed;bottom:58px;left:50%;transform:translateX(-50%);z-index:1000;padding:14px 26px;background:#17658c;color:white;border:2px solid #9edcff;border-radius:8px;font:bold 16px sans-serif;cursor:pointer;';document.body.append(gearButton);function toggleGear(){if(v>.25||doors||turn||cargoJob){$('status').textContent='Stop and close doors before changing gear';return}reverseGear=!reverseGear;stop();gearButton.textContent='Gear: '+(reverseGear?'Reverse':'Forward')+' (G)';gearButton.style.background=reverseGear?'#a34c21':'#17658c';}gearButton.onclick=toggleGear;addEventListener('keydown',e=>{if(e.code==='KeyG'&&!e.repeat)toggleGear()});let freeDrive=false,trafficEnabled=true,weatherLock=false,odometer=0;const modeButton=document.createElement('button');modeButton.textContent='Mode: Career';modeButton.style.cssText='position:fixed;top:12px;left:50%;transform:translateX(-50%);z-index:1000;background:#17658c;color:white;padding:12px 20px;font-weight:bold';document.body.append(modeButton);const networkSelect=document.createElement('select');networkSelect.style.cssText='position:fixed;top:60px;left:50%;transform:translateX(-50%);z-index:1000;padding:9px;background:#17334d;color:white';for(const [n,label] of [[0,'Local career'],[3,'Cross-country career'],[4,'International career']]){const o=document.createElement('option');o.value=n;o.textContent=label;networkSelect.append(o);}document.body.append(networkSelect);networkSelect.onchange=()=>{if(v>.25||bt>=0||reverse||turn||rescueJob){networkSelect.value=careerNetwork;$('status').textContent='Stop on forward main line or depot to change network';return;}careerNetwork=Number(networkSelect.value);freeDrive=false;modeButton.textContent='Mode: Career';selectRoute(careerNetwork);for(const st of [...regionalStops,...internationalStops])st.served=false;};const cargoSelect=document.createElement('select');for(const name of ['Passenger','Freight','Coal']){const o=document.createElement('option');o.value=name;o.textContent=name+' train';cargoSelect.append(o);} $('repair').after(cargoSelect);cargoSelect.onchange=()=>{if(v>.25||!depotRide||cargoLoaded){cargoSelect.value=cargoType;$('status').textContent='Change train type at depot while stopped and empty';return;}cargoType=cargoSelect.value;for(const m of cargoMeshes.splice(0))m.parent.remove(m);for(const g of cars.slice(1)){g.traverse(m=>{if(m.isMesh)m.visible=cargoType==='Passenger';});if(cargoType!=='Passenger'){cargoMeshes.push(box(g,0,.65,0,2.7,.7,9.5,0x454c50));cargoMeshes.push(box(g,0,1.5,0,2.6,1.2,9,cargoType==='Coal'?0x343638:0xb64c35));for(const x of [-.85,.85])for(const z of [-3,3])cargoMeshes.push(box(g,x,.35,z,.4,.7,.7,0x25292c));}}if(cargoType!=='Passenger'){doors=false;dwell=0;passengers=0;careerNetwork=cargoType==='Coal'?5:4;networkSelect.value=careerNetwork;selectRoute(careerNetwork);}setPlayerModel(cargoType==='Passenger'?'Standard':cargoType);};const cargoButton=document.createElement('button');cargoButton.textContent='Load / unload cargo (O)';cargoSelect.after(cargoButton);cargoButton.onclick=handleCargo;const routeMenu=document.createElement('div');routeMenu.className='routeMenu';routeMenu.style.cssText='position:fixed;top:58px;left:50%;transform:translateX(-50%);z-index:1001;background:#13232eee;padding:8px;border-radius:8px;display:flex;flex-wrap:wrap;justify-content:center;width:min(650px,60vw)';document.body.append(routeMenu);networkSelect.style.display='none';cargoSelect.style.display='none';const routeButtons=[];for(const [label,n,type] of [['Local',0,'Passenger'],['Express',1,'Passenger'],['Cross-country',3,'Passenger'],['International',4,'Passenger'],['Maglev',4,'Passenger'],['Shinkansen',4,'Passenger'],['Freight',4,'Freight'],['Coal',5,'Coal']]){const b=document.createElement('button');b.textContent=label;b.style.cssText='padding:10px 14px;background:#36566b;color:white;border:1px solid #7394a8;border-radius:6px;cursor:pointer';routeMenu.append(b);routeButtons.push(b);b.onclick=()=>{const model=label==='Maglev'||label==='Shinkansen'?label:type==='Passenger'?'Standard':type;if(!depotRide||aircraftMode||v>.25||bt>=0||playerSiding||reverse||turn||rescueJob||depotJob||cargoLoaded||salvageCargo.length||salvageDelivery||rescueOperations.some(o=>o.source==='player-rail'&&!o.finished)){$('status').textContent='Return to the depot, stop, and unload cargo before selecting a role';return;}if(cargoType!==type){cargoSelect.value=type;cargoSelect.onchange();if(cargoType!==type)return;}setPlayerModel(model);rescueRole=false;careerNetwork=n;networkSelect.value=String(n);selectRoute(n);if(n===5){freeDrive=false;modeButton.textContent='Mode: Career';}for(const st of [...regionalStops,...internationalStops])st.served=false;routeButtons.forEach(x=>x.style.background=x===b?'#176e91':'#36566b');$('status').textContent=label+' service selected';};}routeButtons[0].style.background='#176e91';const specsPanel=document.createElement('div');specsPanel.style.cssText='font:12px system-ui;color:#c7dce7;border-top:1px solid #456172;padding:8px 0;line-height:1.45;white-space:pre-line';$('speed').after(specsPanel);function updateTrainSpecs(){const a=trainSpec();specsPanel.textContent=a.label+'\nTraction '+a.accel.toFixed(2)+' m/s² | Brakes '+a.brake.toFixed(2)+' m/s²\nVehicle max '+a.maxKmh+' km/h | '+(a.cargo?'Cargo capable':isDutyVehicle()?'Rescue / salvage':SERVICE_MODELS.includes(playerModel)?'Service equipment':'Passenger only');cargoButton.disabled=!a.cargo&&!DUTY_MODELS.includes(playerModel);cargoButton.style.opacity=a.cargo||DUTY_MODELS.includes(playerModel)?'1':'.45';cargoButton.title=SERVICE_MODELS.includes(playerModel)?'Operate service equipment':a.cargo?'Load and unload goods':'Vehicle equipment';}updateTrainSpecs();addEventListener('keydown',e=>{if(e.code==='KeyO'&&!e.repeat)handleCargo()});function handleCargo(){if(SERVICE_MODELS.includes(playerModel)){serviceInteract();return;}if(isDutyVehicle()||salvageCargo.length){beginSalvageDelivery();return;}if(cargoJob){$('status').textContent='Cargo transfer in progress — '+Math.ceil(cargoJob.remaining)+' s';return;}if(!trainSpec().cargo){$('status').textContent=trainSpec().label+' is passenger-only. Switch to a cargo locomotive at the depot.';return;}if(cargoType==='Passenger'||v>.25||bt<0){$('status').textContent='Stop freight train at cargo terminal';return;}const sites=cargoSites.filter(a=>a.type===cargoType);const site=sites[cargoLoaded?1:0];if(!site){$('status').textContent='Cargo destination unavailable — select another route';return;}if(routeChoice!==site.route||Math.abs(bt-site.u*bl)>25){$('status').textContent='Cargo destination: '+site.name;return;}stop();cargoJob={site,loading:!cargoLoaded,remaining:6,destination:sites[1]};$('status').textContent=(cargoJob.loading?'Loading':'Unloading')+' at '+site.name+' · 6 s';}modeButton.onclick=()=>{if(SERVICE_MODELS.includes(playerModel)){freeDrive=true;modeButton.textContent='Mode: Service';return;}if(rescueRole&&isDutyVehicle()){freeDrive=true;modeButton.textContent='Mode: Rescue';return;}freeDrive=!freeDrive;modeButton.textContent='Mode: '+(freeDrive?'Just Drive':'Career');if(freeDrive){fuel=100;}else {if(bt<0)selectRoute(careerNetwork);next=stations.reduce((best,st,i)=>((reverse?-st.d:st.d)-d+length*2)%length<((reverse?-stations[best].d:stations[best].d)-d+length*2)%length?i:best,0);}$('status').textContent=freeDrive?'Just Drive: explore freely':'Career: passenger service resumed';};let dwell=0,careerStops=0,careerXP=0,perfectStops=0,parkingBrake=false,paused=false,manualLights=false;try{const c=JSON.parse(localStorage.getItem('railworks-career-v25')||'{}');careerStops=Number(c.stops)||0;careerXP=Number(c.xp)||0;perfectStops=Number(c.perfect)||0;cargoTrips=Number(c.cargoTrips)||0}catch{}function saveCareer(){try{localStorage.setItem('railworks-career-v25',JSON.stringify({stops:careerStops,xp:careerXP,perfect:perfectStops,cargoTrips}))}catch{}if(progressReady)saveGameProgress();}const careerPanel=document.createElement('div');careerPanel.style.cssText='position:fixed;right:12px;top:355px;background:#172a38;color:white;padding:10px;border-radius:6px;font:12px sans-serif;white-space:pre-line';document.body.append(careerPanel);function controlButton(label,fn){const b=document.createElement('button');b.textContent=label;b.onclick=fn;careerPanel.before(b);b.style.cssText='position:relative;z-index:2;margin:2px';return b}function toggleParking(){parkingBrake=!parkingBrake;if(parkingBrake){stop()}$('status').textContent=parkingBrake?'Parking brake applied':'Parking brake released'}addEventListener('keydown',e=>{if(e.repeat)return;if(e.code==='KeyP')paused=!paused;if(e.code==='KeyY'){weatherLock=true;weather=['Clear','Rain','Fog'][(['Clear','Rain','Fog'].indexOf(weather)+1)%3];}if(e.code==='KeyN'){clock=(clock+6)%24;}if(e.code==='KeyL')manualLights=!manualLights;if(e.code==='KeyK')toggleParking();});let trackVisualsReady=false;function frame(now){requestAnimationFrame(frame);const elapsed=Math.max(0,Math.min(.2,(now-last)/1000));last=now;if(paused){careerPanel.textContent='PAUSED — press P to resume';updateSirens(0);updateWorksiteUI();updateWorksiteCamera();updateDepotRoleUI();updateDriveDisplay();updateInstrumentation(0);updateCabWarning();renderV58(0);return;}const steps=Math.max(1,Math.ceil(elapsed/.05));for(let i=0;i<steps;i++){simulate(elapsed/steps);updateServiceContract(elapsed/steps);}updateDriveDisplay();updateInstrumentation(elapsed);updateRain(elapsed);updateIndustrialMotion(elapsed);updateAircraft(elapsed);updateAirCargo(elapsed);updateFleetShop(elapsed);updateWorksiteCamera();updateRescueUI();updateWorksiteUI();updateSirens(elapsed);updateDepotRoleUI();updateCabWarning();renderV58(elapsed);}function simulate(dt){signalDispatchTime+=dt;trafficHold='';updateHeldDrive(dt);dwell=Math.max(0,dwell-dt);completeCargoJob(dt);if(rescueJob||aircraftMode||rescueOperations.some(o=>o.manualWorksite&&!o.finished)){v=0;stop();}if(parkingBrake||doors||depotJob||cargoJob||rescueJob||aircraftMode||taskPanel.style.display==='block'){stop();}v=Math.max(0,Math.min(depotRide||playerSiding?8.333:Infinity,trainSpec().maxKmh/3.6,v+(power*(trainSpec().accel+upgrade*.12)-brake*trainSpec().brake*(weather==='Rain'&&!specialized()?.7:1)-.035-v*.003)*dt));impactCooldown=Math.max(0,impactCooldown-dt);updateEmergency(dt);dispatchBranchServices(dt);signalRefresh();clearSelfRecoveryTraffic(dt);roadFreePriority(dt);const redPass=!crashed&&v>.1?signalJourney(playerSignalOwner).find(x=>x.dist<=v*dt+1e-6&&signalConflict(x.block,playerSignalOwner)):null;if(crashed)v=0;const old=d,oldRide=depotRide&&{...depotRide},oldSiding=playerSiding&&{...playerSiding},oldTurn=turn&&{...turn},oldBt=bt,oldReverse=reverse,oldNext=next,oldCars=snapshot(cars);updateDepot(dt);if(reverseGear&&!turn){const step=v*dt;if(depotRide){depotRide.progress-=step;if(depotRide.progress<0){d=(depotStart+depotRide.progress+length)%length;depotRide=null;}}else if(playerSiding){playerSiding.progress-=step;if(playerSiding.progress<0){d=(playerSiding.siding.start+playerSiding.progress+length)%length;playerSiding=null;sidingButton.textContent=recyclingSidingRequested?'Recycling track selected (X cancels)':'Select siding (X)';$('junction').textContent=recyclingSidingRequested?'Route: Recycling works':routeButtonLabel();updateRecyclingRouteButtons();}}else if(bt>=0){bt-=step;if(bt<0){d=(bs+bt+length)%length;bt=-1;}}else d=(d-step+length)%length;}else if(depotRide){const a=depotRide;a.progress+=v*dt;if(a.progress>a.track.len+22){d=(depotEnd+a.progress-a.track.len)%length;depotRide=null;depotChoice=-1;depotButton.textContent='Depot route (D): off';}}else if(playerSiding){const a=playerSiding.siding;playerSiding.progress+=v*dt;if(playerSiding.progress>a.len+22){d=(a.end+playerSiding.progress-a.len)%length;playerSiding=null;sidingButton.textContent=recyclingSidingRequested?'Recycling track selected (X cancels)':'Select siding (X)';$('junction').textContent=recyclingSidingRequested?'Route: Recycling works':routeButtonLabel();$('status').textContent=recyclingSidingRequested?'Main track rejoined — recycling track selected':'Main track rejoined';updateRecyclingRouteButtons();}}else if(turn){if(turn.travel>=34&&turn.travel<66){turn.travel+=4*dt;v=0;stop();trafficHold='Turntable rotating automatically';}else turn.travel+=v*dt;if(turn.travel>tl+22){reverse=!turn.fromReverse;d=((reverse?length-turnAt:turnAt)+turn.travel-tl)%length;turn=null;next=stations.reduce((best,st,i)=>((reverse?-st.d:st.d)-d+length*2)%length<((reverse?-stations[best].d:stations[best].d)-d+length*2)%length?i:best,0);}}else if(bt>=0){bt+=v*dt;if(bt>bl+22){d=(be+bt-bl)%length;bt=-1;selectRoute(freeDrive?0:careerNetwork);next=stations.reduce((best,st,i)=>((st.d-d+length)%length)<((stations[best].d-d+length)%length)?i:best,0);$('junction').textContent=recyclingSidingRequested?'Route: Recycling works':routeButtonLabel()}else d=bt<bl?bs:be+bt-bl;}else{const stationAhead=((reverse?-stations[next].d:stations[next].d)-d+length*2)%length;if(cargoType==='Passenger'&&careerNetwork!==4&&!freeDrive&&stationAhead<v*dt&&!doors)overshoots++;d=(d+v*dt)%length;const chosen=sidingRequested&&(cargoType!=='Coal'||recyclingSidingRequested)?sidings.find(a=>a.reverse===reverse&&(!recyclingSidingRequested||a===recyclingWorks?.a)&&old<=a.start&&d>a.start):null;if(depotChoice>=0&&!reverse&&old<=depotStart&&d>depotStart){depotRide={track:depotTracks[depotChoice],progress:d-depotStart};}else if(chosen){playerSiding={siding:chosen,progress:d-chosen.start};sidingRequested=false;recyclingSidingRequested=false;const recycling=onRecyclingTrack();sidingButton.textContent=recycling?'On recycling track':'On siding';if(recycling)$('junction').textContent='On recycling track';$('status').textContent=recycling?'Entering Rail Recycling Works — stop at the unloading marker':'Entering passing siding';updateRecyclingRouteButtons();}else if(turnRequested&&old<=(reverse?length-turnAt:turnAt)&&d>(reverse?length-turnAt:turnAt)){if(bots.some(bot=>bot.turn)||bots.some(bot=>!bot.branchRoute&&bot.reverse!==reverse&&distance(bot.d,reverse?turnAt:length-turnAt)<65)){turnRequested=false;$('status').textContent='Turntable locked — junction remains on main track';}else{turn={travel:d-(reverse?length-turnAt:turnAt),fromReverse:reverse};turnRequested=false;}}else if(!reverse&&!recyclingSidingRequested&&sw&&(freeDrive||careerNetwork===routeChoice||routeChoice===1&&next!==1&&next!==2)&&old<=bs&&d>bs){bt=d-bs;sw=false;$('junction').textContent='On '+(routeChoice===4?'international':routeChoice===3?'regional':routeChoice===2?'cross-country':'express')+' line';if(next===1||next===2)next=3;}}if(!crashed)cars.forEach((g,i)=>{const [p,t]=trainPose(i*10.5);g.position.copy(p);g.rotation.y=Math.atan2(t.x,t.z)});const contact=!crashed?playerCollisionPair():null;if(contact){const hit=v,otherSpeed=contact.bot.speed||0;const ourDir=new T.Vector3(Math.sin(contact.a.rotation.y),0,Math.cos(contact.a.rotation.y)).multiplyScalar(reverseGear?-hit:hit),theirDir=new T.Vector3(Math.sin(contact.b.rotation.y),0,Math.cos(contact.b.rotation.y)).multiplyScalar(otherSpeed),relative=ourDir.sub(theirDir).length();d=old;depotRide=oldRide;playerSiding=oldSiding;turn=oldTurn;bt=oldBt;reverse=oldReverse;next=oldNext;restore(cars,oldCars);v=0;if(Math.max(hit,relative)>2){if(relative>12&&!contact.bot.wrecked)wreckBot(contact.bot,contact.point,relative);impact(Math.max(hit,relative),contact.point,contact.a);}else{stop();trafficHold='Physical contact — train ahead';}}else if(redPass&&!crashed&&cars[0].position.distanceTo(oldCars[0].p)>.001){signalViolations++;$('status').textContent='Red signal passed — route not protected';}const allBotCars=[...bots.flatMap(b=>b.cars),...rescueRailVehicles.flatMap(r=>r.cars)];for(const bot of bots){const nearbyCars=[...cars,...allBotCars.filter(g=>!bot.cars.includes(g))];const saved={d:bot.d,reverse:bot.reverse,turn:bot.turn&&{...bot.turn},siding:bot.siding,progress:bot.progress,depot:bot.depot&&{...bot.depot}},before=snapshot(bot.cars);const protect=()=>{if(blocked(bot.cars,nearbyCars)){Object.assign(bot,saved);restore(bot.cars,before);bot.speed=0;}};if(bot.branchRoute&&!bot.wrecked){const a=bot.branchRoute;const old=bot.q,oldDir=bot.dir;bot.wait=Math.max(0,bot.wait-dt);if(bot.hornUntil>signalDispatchTime)bot.wait=Math.min(bot.wait,1.5);let gap=Infinity;for(const o of bots){if(o!==bot&&!o.finished&&o.branchRoute===a){const delta=(o.q-bot.q)*bot.dir;if(delta>0)gap=Math.min(gap,delta-25);}}if(bt>=0&&branch===a.path){const delta=(bt-bot.q)*bot.dir;if(delta>0)gap=Math.min(gap,delta-30);}bot.speed=bot.wait>0?0:Math.min(bot.v,bot.speed+roleSpec(bot.type).accel*dt,Math.sqrt(2*roleSpec(bot.type).brake*Math.max(0,gap-10)));bot.speed=signalLimit(bot,bot.speed,roleSpec(bot.type).brake,dt).speed;bot.q+=bot.dir*bot.speed*dt;if(bot.q>=a.aiEnd){bot.q=a.aiEnd;bot.speed=0;bot.finished=true;branchServiceQueue.push({route:a,roles:bot.roles,delay:3+Math.random()*4});for(const g of bot.cars){scene.remove(g);g.position.set(0,-2000,0);g.traverse(m=>{if(m.isMesh){m.geometry.dispose();if(m.isInstancedMesh)m.dispose();}});}continue;}const stops=bot.type==='Coal'||bot.type==='Freight'?cargoSites.filter(x=>x.type===bot.type&&((x.route===5&&a===coalRoute)||(x.route===4&&a===internationalRoute))):a===regionalRoute?regionalStops:a===internationalRoute?internationalStops:[];const st=stops.findIndex(x=>Math.abs(x.u*a.len-bot.q)<8);if(st>=0&&st!==bot.lastStop){bot.wait=bot.type==='Coal'||bot.type==='Freight'?12:5;bot.lastStop=st;}else if(st<0)bot.lastStop=-1;placeBranchBot(bot);if(blocked(bot.cars,nearbyCars)){bot.q=old;bot.dir=oldDir;restore(bot.cars,before);bot.speed=0;}continue;}if(bot.depot&&!bot.wrecked){const a=bot.depot;if(a.progress<a.track.mergeStop-SIGNAL_STOP||depotClear(bot)){bot.speed=signalLimit(bot,7,roleSpec(bot.type).brake,dt).speed;if(!depotClear(bot))bot.speed=Math.min(bot.speed,Math.max(0,a.track.mergeStop-SIGNAL_STOP-a.progress)/Math.max(.001,dt));a.progress+=bot.speed*dt;}else bot.speed=0;bot.cars.forEach((g,i)=>{const [p,t]=depotPose(a,i*10.5);g.position.copy(p);g.rotation.y=Math.atan2(t.x,t.z)});if(a.progress>a.track.len+12){bot.d=(depotEnd+a.progress-a.track.len)%length;bot.depot=null;}protect();continue;}if(bot.wrecked){for(const a of cars)for(const b of bot.cars)if(a.position.distanceTo(b.position)<3.1&&v>1)impact(v);continue;}const previous=bot.d;const routeEmergency=incidentList().filter(e=>incidentTrack(e)===signalMain(bot.reverse)).sort((a,b)=>((a.at-bot.d+length)%length)-((b.at-bot.d+length)%length))[0];const following=!reverse&&!bot.reverse&&!playerSiding&&((bot.d-d+length)%length)<220&&v>bot.v*.65;const st=stations.findIndex(st=>distance(bot.reverse?-bot.d:bot.d,st.d)<2);if((bot.type==='Passenger'||bot.type==='Express'&&st%2===0)&&st>=0&&st!==bot.lastStop){bot.wait=5;bot.speed=0;bot.lastStop=st}let gap=Infinity;const ahead=q=>((q-bot.d)%length+length)%length;if(routeEmergency){const diversion=!bot.reverse&&sidings.find(a=>ahead(a.start)<ahead(routeEmergency.at)&&routeEmergency.at>a.start+12&&routeEmergency.at<a.end-12&&!bots.some(o=>o.siding===a)&&playerSiding?.siding!==a);gap=Math.min(gap,ahead(routeEmergency.at)-(diversion?0:25));}for(const other of bots){if(other!==bot&&!other.branchRoute&&!other.depot&&(!other.siding||other.progress<22||other.progress>other.siding.len-12)&&other.reverse===bot.reverse)gap=Math.min(gap,ahead(other.d)-16)}if(turn||bots.some(o=>o!==bot&&o.turn)){const q=bot.reverse?length-turnAt:turnAt;gap=Math.min(gap,ahead(q)-30)}else if(!depotRide&&!playerSiding&&bt<0&&reverse===bot.reverse)gap=Math.min(gap,ahead(d)-27);else if(!bot.reverse&&bt>=0&&bt>=bl)gap=Math.min(gap,ahead(d)-27);if(bot.hornUntil>signalDispatchTime)bot.wait=Math.min(bot.wait,1.5);if(bot.wait>0)bot.wait-=dt;const targetSpeed=bot.wait>0?0:Math.min(following?Math.max(bot.v,18):bot.v,Math.sqrt(2*roleSpec(bot.type).brake*Math.max(0,gap-14)));bot.speed=signalLimit(bot,Math.max(0,Math.min(targetSpeed,bot.speed+roleSpec(bot.type).accel*dt)),roleSpec(bot.type).brake,dt).speed;if(bot.turn){bot.speed=emergencyNearby(bot.cars[0].position,12)?0:bot.turn.travel>=34&&bot.turn.travel<66?4:7;bot.turn.travel+=bot.speed*dt;if(bot.turn.travel>tl+12){bot.reverse=!bot.turn.fromReverse;bot.d=((bot.reverse?length-turnAt:turnAt)+bot.turn.travel-tl)%length;bot.turn=null;}}else if(bot.siding){const a=bot.siding;const hold=a.len*.55;const playerBehind=reverse===bot.reverse&&!depotRide&&bt<0&&!playerSiding&&((a.end-d+length)%length)<220;const blockedExit=routeEmergency&&distance(routeEmergency.at,a.end)<55;const mergeClear=playerSiding?.siding!==a&&!bots.some(o=>o!==bot&&!o.branchRoute&&o.reverse===bot.reverse&&!o.siding&&distance(o.d,a.end)<35)&&(reverse!==bot.reverse||distance(d,a.end)>40);bot.speed=bot.progress<hold||(!playerBehind&&mergeClear&&!blockedExit)?signalLimit(bot,Math.min(8,bot.v),roleSpec(bot.type).brake,dt).speed:0;bot.progress+=bot.speed*dt;if(bot.progress>a.len+12){bot.d=(a.end+bot.progress-a.len)%length;bot.siding=null}}else{bot.d=(bot.d+Math.min(bot.speed*dt,Math.max(0,gap-14)))%length;const entry=bot.reverse?length-turnAt:turnAt;if(previous<=entry&&bot.d>entry&&!turn&&!bots.some(o=>o.turn)&&!bots.some(o=>o!==bot&&!o.branchRoute&&o.reverse!==bot.reverse&&distance(o.d,length-entry)<65)&&(reverse===bot.reverse?distance(d,entry)>35:distance(d,length-entry)>65)&&(!incidentList().some(e=>incidentTrack(e)===signalMain(!bot.reverse)&&distance(e.at,length-entry)<100))&&(following||Math.random()<.06||(routeEmergency&&ahead(routeEmergency.at)<350))){bot.turn={travel:bot.d-entry,fromReverse:bot.reverse};}if(!bot.turn){const a=sidings.find(a=>a!==recyclingWorks?.a&&a.reverse===bot.reverse&&previous<=a.start&&bot.d>a.start&&(bot.hornSiding===a&&bot.hornUntil>signalDispatchTime||(reverse===bot.reverse&&((previous-d+length)%length)<240)||(routeEmergency&&routeEmergency.at>a.start+12&&routeEmergency.at<a.end-12))&&playerSiding?.siding!==a&&!bots.some(o=>o.siding===a));if(a){bot.siding=a;bot.progress=bot.d-a.start;bot.hornSiding=null;}}}bot.cars.forEach((g,i)=>{const [p,t]=bot.turn?aiTurnPose(bot,i*10.5):bot.siding?sidingPose(bot,i*10.5):bot.reverse?reversePose(bot.d-i*10.5):pose(bot.d-i*10.5);g.position.copy(p);g.rotation.y=Math.atan2(t.x,t.z)});protect();for(const a of cars)for(const b of bot.cars){if(a.position.distanceTo(b.position)<3.1&&v>1){const hit=v+bot.speed*.3;if(hit>12)wreckBot(bot);impact(hit)}}}for(let i=bots.length-1;i>=0;i--)if(bots[i].finished)bots.splice(i,1);resolveTrafficGridlock(dt);for(let i=0;i<bots.length;i++)for(let j=i+1;j<bots.length;j++){const a=bots[i],b=bots[j];if(a.wrecked||b.wrecked)continue;if((a.speed+b.speed)>3&&a.cars.some(g=>b.cars.some(h=>g.position.distanceTo(h.position)<2.2))){wreckBot(a);wreckBot(b)}}updateCrashEffects(dt);updateRescueOps(dt);updateRecyclingWorks(dt);$('damage').textContent='Wrecked AI: '+bots.filter(b=>b.wrecked).length+' | Condition '+health+'% | '+(depotRide||playerSiding?'Limit 30 km/h':'No track speed limit')+' | AI trains '+bots.length+'/'+MAX_AI;const [p,t]=trainPose(0);if(reverseGear&&view===1){const [tail,dir]=trainPose(21);camera.position.set(tail.x-dir.x*4.9,tail.y+2.45,tail.z-dir.z*4.9);camera.lookAt(tail.x-dir.x*40,tail.y+2.1,tail.z-dir.z*40)}else if(view===1||p.y< -2){camera.position.set(p.x+t.x*4.9,p.y+2.45,p.z+t.z*4.9);camera.lookAt(p.x+t.x*40,p.y+2.1,p.z+t.z*40)}else if(view===2){camera.position.set(p.x,p.y+65,p.z+35);camera.lookAt(p)}else if(view===3){camera.position.set(p.x-t.x*9+t.z*19,p.y+4.8,p.z-t.z*9-t.x*19);camera.lookAt(p.x-t.x*9,p.y+1.5,p.z-t.z*9)}else{const dir=reverseGear?-1:1;const [focus,heading]=reverseGear?trainPose(21):[p,t];camera.position.set(focus.x-heading.x*25*dir+heading.z*12,focus.y+12,focus.z-heading.z*25*dir-heading.x*12);camera.lookAt(focus.x,focus.y+2,focus.z)}$('speed').textContent=(reverseGear?'R · ':'F · ')+Math.round(v*3.6)+' km/h';$('info').textContent=cargoType==='Passenger'&&careerNetwork===4&&!freeDrive?'Throttle '+Math.round(power*100)+'% | Brake '+Math.round(brake*100)+'% | International: '+(bt>=0?(internationalStops.find(st=>!st.served&&st.u*bl>=bt-15)?.name||'Return to main line'):'Proceed to international junction')+' | Revenue: $'+money:cargoType!=='Passenger'?'Throttle '+Math.round(power*100)+'% | Brake '+Math.round(brake*100)+'% | Destination: '+(cargoSites.filter(a=>a.type===cargoType)[cargoLoaded?1:0]?.name||'Select a cargo terminal')+' | Revenue: $'+money:'Throttle '+Math.round(power*100)+'% | Brake '+Math.round(brake*100)+'% | Next: '+stations[next].name+' · '+Math.round(((reverse?-stations[next].d:stations[next].d)-d+length*2)%length)+' m | Passengers: '+passengers+' | Revenue: $'+money;$('mission').textContent=cargoType!=='Passenger'?'Cargo: '+cargoType+' | '+(cargoLoaded?'Loaded — deliver':'Empty — collect')+' | Deliveries '+cargoTrips:isDutyVehicle()?DUTY_NAMES[playerModel]+' — respond to emergencies (R)':freeDrive?'JUST DRIVE — no required stops':careerNetwork===4?(specialized()?playerModel+' service · ':'International service · ')+internationalStops.filter(st=>st.served).length+'/3 city stops · Local stations not required':missions[mission].name+' · '+completed+'/'+missions[mission].stops+' stops · Bonus $'+missions[mission].reward+' · Delivered '+delivered;$('junction').textContent=(bt>=0?'On: ':'Route: ')+['Local','Express','Cross-country','Regional railway','International railway','Coal mainline'][routeChoice];$('doors').textContent=SERVICE_MODELS.includes(playerModel)?'Service equipment (I)':cargoJob?(cargoJob.loading?'Loading ':'Unloading ')+Math.ceil(cargoJob.remaining)+' s':cargoType!=='Passenger'?'Load / unload cargo':doors?'Close doors':'Open doors';cargoButton.textContent=SERVICE_MODELS.includes(playerModel)?'Service equipment (I)':isDutyVehicle()?'Unload recovered material (O)':cargoJob?(cargoJob.loading?'Loading ':'Unloading ')+Math.ceil(cargoJob.remaining)+' s':'Load / unload cargo (O)';delaySeconds+=v<.1&&!doors?dt:0;ops.textContent='Manual driving · obey red / green signals\nRed signals passed: '+signalViolations+'\nStopped time: '+Math.floor(delaySeconds)+' s | Missed stops: '+overshoots+'\nH: horn / request AI to yield';careerPanel.textContent='DRIVER CAREER · Level '+(1+Math.floor(careerXP/200))+'\nXP '+careerXP+' | Stops '+careerStops+' | Perfect '+perfectStops+'\n'+(doors?'Boarding: '+Math.ceil(dwell)+' s':parkingBrake?'Parking brake ON':'Manual driving')+'\nP pause · K parking brake · L lights\nY weather · N time of day\nDistance '+(odometer/1000).toFixed(2)+' km';const activeTurn=turn||bots.find(b=>b.turn)?.turn;if(activeTurn)table.rotation.y=heading+(activeTurn.fromReverse?Math.PI:0)+Math.PI*Math.max(0,Math.min(1,(activeTurn.travel-34)/32));environment(dt);}cars.forEach((g,i)=>{const [p,t]=depotPose(depotRide,i*10.5);g.position.copy(p);g.rotation.y=Math.atan2(t.x,t.z)});for(let i=0;i<bots.length;i++){const bot=bots[i];let found=false;for(let k=0;k<80;k++){const q=(length*(i+1)/(mainFleet+1)+k*length/80)%length;if(!bot.reverse&&distance(q,0)<45)continue;if(bots.slice(0,i).some(o=>o.reverse===bot.reverse&&distance(q,o.d)<38))continue;bot.d=q;bot.cars.forEach((g,j)=>{const [p,t]=bot.reverse?reversePose(q-j*10.5):pose(q-j*10.5);g.position.copy(p);g.rotation.y=Math.atan2(t.x,t.z)});if(blocked(bot.cars,[...cars,...bots.slice(0,i).flatMap(o=>o.cars)]))continue;found=true;break}if(!found){for(const g of bot.cars)scene.remove(g);bots.splice(i--,1)}}for(const bot of bots)bot.cars.forEach((g,i)=>{const [p,t]=bot.reverse?reversePose(bot.d-i*10.5):pose(bot.d-i*10.5);g.position.copy(p);g.rotation.y=Math.atan2(t.x,t.z)});cars.forEach((g,i)=>{const [p,t]=depotPose(depotRide,i*10.5);g.position.copy(p);g.rotation.y=Math.atan2(t.x,t.z)});$('status').textContent='Depart Central Depot. First required stop: North Junction. Stop and press E at every platform.';function placeBranchBot(bot){const a=bot.branchRoute;bot.cars.forEach((g,i)=>{const q=Math.max(0,Math.min(a.len,bot.q-i*10.5*bot.dir)),p=a.path.getPointAt(q/a.len),t=a.path.getTangentAt(q/a.len).multiplyScalar(bot.dir);g.position.copy(p);g.rotation.y=Math.atan2(t.x,t.z);});}const branchServiceQueue=[];
const AI_WAIT_CLEAR_SECONDS=30;
let trafficRecoveries=0,playerRedWait=0,playerWaitBlock=null;
function stageTrafficTrain(bot){
 const index=bots.indexOf(bot);if(index<0||bot.wrecked||bot.rescueOperation||bot.finished)return false;
 if(bot.branchRoute){if(!bot.roles?.length)bot.roles=allRoles;stageBranchBot(bot,7+Math.random()*5);}
 else{
  branchServiceQueue.push({route:null,roles:allRoles,reverse:bot.reverse,delay:7+Math.random()*5});
  for(const g of bot.cars){scene.remove(g);g.traverse(m=>{if(m.isMesh){m.geometry.dispose();if(m.isInstancedMesh)m.dispose();}});}
 }
 bot.finished=true;bot.signalRequest=null;bots.splice(index,1);trafficRecoveries++;return true;
}
// During a self-recovery operation, reserve the maintenance corridor and
// move ordinary obstructing services to the existing off-map redispatch queue.
const SELF_ACCESS_RADIUS=24;
function selfRecoveryNearAccess(w,p,margin=0){
 const radius=SELF_ACCESS_RADIUS+margin;
 return w.accessPoints.some(q=>Math.abs(q.y-p.y)<4.2&&Math.hypot(q.x-p.x,q.z-p.z)<radius);
}
function buildSelfRecoveryAccess(w){
 const blocks=new Set(),intervals=new Map();
 for(const p of w.accessPoints){
  const area=buildProtectionArea(p,SELF_ACCESS_RADIUS);
  for(const b of area.blocks)blocks.add(b);
  for(const [track,ranges] of area.intervals){
   if(!intervals.has(track))intervals.set(track,[]);
   intervals.get(track).push(...ranges);
  }
 }
 for(const [track,ranges] of intervals){
  ranges.sort((a,b)=>a.start-b.start);const merged=[];
  for(const r of ranges){const last=merged[merged.length-1];if(last&&r.start<=last.end+2)last.end=Math.max(last.end,r.end);else merged.push({...r});}
  intervals.set(track,merged);
 }
 return {point:w.site.anchor.clone(),radius:SELF_ACCESS_RADIUS,blocks,intervals,corridor:w.accessPoints};
}
function clearSelfRecoveryTraffic(dt=0,force=false){
 let total=0;
 for(const w of roadActiveAccess()){
 w.priorityAudit-=Math.max(0,dt);if(!force&&w.priorityAudit>0)continue;w.priorityAudit=.25;
 const access=w.rig.g.position,area=protectionCache.get(w.accessKey),cleared=[];
 const owns=b=>isProtectedBy(b,w.accessKey)||isProtectedBy(b,w)||isProtectedBy(b,w.selfRecovery?playerSignalOwner:w.op.target);
 for(const b of bots){
  if(b.wrecked||b.rescueOperation||b.finished)continue;
  // Clear vehicles physically obstructing access, including any carriages or a
  // train turning across the service path. Actual wrecks are never removed.
  const obstructing=b.cars.some(c=>selfRecoveryNearAccess(w,c.position,5)||
   (Math.abs(c.position.y-access.y)<4.2&&Math.hypot(c.position.x-access.x,c.position.z-access.z)<30));
  if(obstructing){cleared.push(b);continue;}
  const loc=signalPosition(b),red=signalRed(b);
  const inPossession=loc&&area&&protectionIntervalDistance(area,loc)<1;
  // A stopped service queuing for this possession is withdrawn as well, so it
  // cannot build a traffic jam at the worksite entrance. Other services keep
  // their normal 30 second gridlock policy and scheduled stops.
  if(inPossession||red&&red.dist<100&&b.speed<.35&&!(b.wait>0)&&owns(red.block))cleared.push(b);
 }
 let count=0;for(const b of cleared)if(stageTrafficTrain(b))count++;
 if(count){w.priorityCleared+=count;total+=count;signalRefresh();}
 }return total;
}
function resolveTrafficGridlock(dt){
 const approaching=signalRed(playerSignalOwner),blockedAtRed=!!(approaching&&approaching.dist<65&&v<.35&&!doors&&!parkingBrake&&!crashed&&!rescueJob&&!depotJob&&!cargoJob);
 if(blockedAtRed){if(playerWaitBlock!==approaching.block){playerRedWait=0;playerWaitBlock=approaching.block;}playerRedWait+=dt;}
 else{playerRedWait=0;playerWaitBlock=null;}
 const expired=[];
 for(const b of bots){
  const p=b.cars[0]?.position,prior=b.trafficWaitPosition;
  if(!p)continue;
  // Check actual world-space movement, not the requested throttle/speed:
  // junction interlocking and collision protection can halt a train with a nonzero target.
  const moving=prior?p.distanceToSquared(prior)>Math.max(.001,.20*dt)**2:b.speed>=.2;
  if(prior)prior.copy(p);else b.trafficWaitPosition=p.clone();
  const rotating=!!(b.turn&&b.turn.travel>=34&&b.turn.travel<66&&b.speed>.2);
  const stopped=!moving&&!rotating;
  // A normal 5 s passenger stop or 12 s freight/coal load is scheduled dwell,
  // not a traffic wait. An ordinary train held by a red signal (including an
  // incident cordon) may be withdrawn, but the incident/wreck itself never is.
  if(!b.wrecked&&!b.finished&&!b.rescueOperation&&!(b.wait>0)&&stopped)b.stalled=(b.stalled||0)+Math.max(0,dt);
  else b.stalled=0;
  if(b.stalled+1e-7>=AI_WAIT_CLEAR_SECONDS)expired.push(b);
 }
 if(!expired.length)return;
 let cleared=0;
 for(const b of expired)if(stageTrafficTrain(b))cleared++;
 if(cleared){
  // Recalculate real occupancy and reservations after removing the train models.
  // A protected site still holds red, and the player is never auto-braked.
  signalRefresh();
  $('status').textContent='Rail control: '+cleared+' AI '+(cleared===1?'train':'trains')+' cleared after 30 seconds waiting · redispatch queued';
 }
}

function stageBranchBot(bot,delay=4){branchServiceQueue.push({route:bot.branchRoute,roles:bot.roles,delay});for(const g of bot.cars){scene.remove(g);g.traverse(m=>{if(m.isMesh){m.geometry.dispose();if(m.isInstancedMesh)m.dispose();}});}}function prepareBranchDispatch(){for(let i=bots.length-1;i>=0;i--){const b=bots[i];if(!b.branchRoute)continue;const a=b.branchRoute;if(b.q<a.aiStart||b.q>=a.aiEnd){stageBranchBot(b,1+Math.random()*4);bots.splice(i,1);}}}function dispatchBranchServices(dt){for(const service of branchServiceQueue)service.delay=Math.max(0,service.delay-dt);for(let i=branchServiceQueue.length-1;i>=0;i--){const job=branchServiceQueue[i],a=job.route;if(job.delay>0||bots.length>=MAX_AI)continue;if(!a){const track=signalMain(job.reverse);let chosen=null;for(let j=0;j<24;j++){const q=length*((j*.61803398875+Math.random()*.08)%1),block=signalBlockAt(track,q);if(block.junction||signalConflict(block,null,true)||bots.some(o=>!o.branchRoute&&!o.depot&&!o.siding&&o.reverse===job.reverse&&distance(o.d,q)<125))continue;const [point]=track.sample(q);if(point.distanceTo(cars[0].position)<160||roadActiveAccess().some(w=>selfRecoveryNearAccess(w,point,45)))continue;chosen=q;break;}if(chosen===null){job.delay=3;continue;}const bot=makeBot(job.roles,{d:chosen,reverse:job.reverse});bot.cars.forEach((g,k)=>{const [p,t]=(bot.reverse?reversePose:pose)(chosen-k*10.5);g.position.copy(p);g.rotation.y=Math.atan2(t.x,t.z)});if(blocked(bot.cars,[...cars,...bots.flatMap(o=>o.cars)])){for(const g of bot.cars){scene.remove(g);g.traverse(m=>{if(m.isMesh){m.geometry.dispose();if(m.isInstancedMesh)m.dispose();}});}job.delay=3;continue;}bots.push(bot);branchServiceQueue.splice(i,1);continue;}if(bots.some(o=>!o.finished&&o.branchRoute===a&&Math.abs(o.q-a.aiStart)<95)||bt>=0&&branch===a.path&&Math.abs(bt-a.aiStart)<100)continue;const entry=signalBlockAt(a.signalTrack,a.aiStart);if(signalConflict(entry,null,true)||roadActiveAccess().some(w=>selfRecoveryNearAccess(w,a.signalTrack.sample(a.aiStart)[0],45)))continue;const bot=makeBot(job.roles,{roles:job.roles,branchRoute:a,q:a.aiStart,dir:1,d:a.start,reverse:false});placeBranchBot(bot);if(blocked(bot.cars,[...cars,...bots.flatMap(o=>o.cars)])){for(const g of bot.cars){scene.remove(g);g.traverse(m=>{if(m.isMesh){m.geometry.dispose();if(m.isInstancedMesh)m.dispose();}});}job.delay=2;continue;}bots.push(bot);branchServiceQueue.splice(i,1);job.delay=0;}}let branchFleet=0;for(const [a,roles] of [[originalRoute,allRoles],[crossRoute,allRoles],[regionalRoute,['Passenger','Express','Freight','Maglev','Shinkansen']],[coalRoute,['Coal','Freight']],[internationalRoute,['Freight','Passenger','Express','International','Maglev','Shinkansen']]]){const count=Math.min(18,Math.max(2,Math.floor(a.len/300)));for(let i=0;i<count&&bots.length<MAX_AI;i++){const bot=makeBot(roles,{roles,branchRoute:a,q:Math.max(45,Math.min(a.len-45,a.len*(i+1)/(count+1))),dir:1,d:a.start,reverse:false});placeBranchBot(bot);if(blocked(bot.cars,[...cars,...bots.flatMap(o=>o.cars)])){bot.cars.forEach(g=>scene.remove(g));continue;}bots.push(bot);branchFleet++;}}function stationClearanceRepair(cells,size){function canFit(center,t,w,depth){const r=Math.hypot(w/2,depth/2)+2.3,h=Math.max(.001,Math.hypot(t.x,t.z)),tx=t.x/h,tz=t.z/h;for(let x=Math.floor((center.x-r)/size);x<=Math.floor((center.x+r)/size);x++)for(let z=Math.floor((center.z-r)/size);z<=Math.floor((center.z+r)/size);z++)for(const p of cells.get(x+','+z)||[]){if(Math.abs(p.y-center.y)>3.8)continue;const dx=p.x-center.x,dz=p.z-center.z;if(Math.abs(dx*tz-dz*tx)<w/2+2.0&&Math.abs(dx*tx+dz*tz)<depth/2+2.0)return false;}return true;}let rebuilt=0;const configs=[...stations.map((st,i)=>({st,g:sceneryClearanceGroups[i],len:length,q:st.d,sample:pose,main:true})),...regionalStops.map((st,i)=>({st,g:sceneryClearanceGroups[stations.length+i],len:regionalRoute.len,q:st.u*regionalRoute.len,sample:q=>[regionalPath.getPointAt(Math.min(1,q/regionalRoute.len)),regionalPath.getTangentAt(Math.min(1,q/regionalRoute.len))]})),...internationalStops.map((st,i)=>({st,g:sceneryClearanceGroups[stations.length+regionalStops.length+i],len:internationalRoute.len,q:st.u*internationalRoute.len,sample:q=>[internationalPath.getPointAt(Math.min(1,q/internationalRoute.len)),internationalPath.getTangentAt(Math.min(1,q/internationalRoute.len))]}))];const platforms=new Set([0xc1c2b9,0xbfc4c6]);for(const cfg of configs){const {st,g,len,sample,main}=cfg;if(!g)continue;g.userData.stationName=st.name;const existing=g.children.filter(m=>m.isMesh&&platforms.has(m.material?.color?.getHex()));if(existing.length>=(main?2:1))continue;let best=null;for(const depth of [30,24,18]){for(const shift of [0,12,-12,24,-24,38,-38,55,-55,75,-75,100,-100,130,-130,165,-165,200,-200]){const q=main?((cfg.q+shift+len)%len):Math.max(25,Math.min(len-25,cfg.q+shift)),[p,t]=sample(q),options=main?[[-5,-6,-7],[9,10,11]]:[[-4.9,-6,-7.5],[4.9,6,7.5]],sides=[];for(const choices of options){for(const offset of choices){const center=new T.Vector3(p.x+t.z*offset,p.y,p.z-t.x*offset);if(canFit(center,t,3,depth)){sides.push({center,t,offset});break;}}}if(sides.length&&(!best||sides.length>best.sides.length))best={q,depth,sides};if(sides.length>=(main?2:1))break;}if(best?.sides.length>=(main?2:1))break;}if(!best){console.warn('Unable to find clear station platform:',st.name);continue;}for(const m of [...g.children]){if(m.isSprite||m.geometry?.type==='PlaneGeometry'||(m.isMesh&&[0xc1c2b9,0xbfc4c6,0x36596e,0x536c7b,0x46505a,0x43505a].includes(m.material?.color?.getHex())))m.removeFromParent();}if(main)st.d=best.q;else st.u=best.q/len;const choices=main?best.sides:best.sides.slice(0,1);for(const item of choices){const platform=new T.Group();platform.position.copy(item.center);platform.rotation.y=Math.atan2(item.t.x,item.t.z);scene.add(platform);box(platform,0,.35,0,3,.7,best.depth,main?0xc1c2b9:0xbfc4c6);box(platform,0,3.7,0,3,.25,Math.min(18,best.depth-3),0x36596e);for(const z of [-6,6])box(platform,item.offset>0?1.12:-1.12,2,z,.15,3.25,.15,0x43505a);const far=item.offset>0?1:-1;box(platform,far*.65,1.35,best.depth/2-3,1.5,1.3,3,0xc9b592);const c=document.createElement('canvas');c.width=512;c.height=96;const ctx=c.getContext('2d');ctx.fillStyle='#17334d';ctx.fillRect(0,0,512,96);ctx.fillStyle='#fff';ctx.font='bold 37px sans-serif';ctx.textAlign='center';ctx.fillText(st.name,256,61);const label=new T.Sprite(new T.SpriteMaterial({map:new T.CanvasTexture(c)}));label.position.set(0,4.6,0);label.scale.set(8,1.5,1);platform.add(label);g.attach(platform);}rebuilt++;}console.info('Station clearance: '+rebuilt+' locations rebuilt with clear platforms');}

function clearRailCorridors(){const cells=new Map(),size=16;function add(p){const k=Math.floor(p.x/size)+','+Math.floor(p.z/size);if(!cells.has(k))cells.set(k,[]);cells.get(k).push(p);}function sample(len,fn){for(let q=0;q<len;q+=1.25)add(fn(q));add(fn(len));}sample(length,q=>pose(q)[0]);sample(length,q=>reversePose(q)[0]);for(const path of approach)sample(path.getLength(),q=>path.getPointAt(Math.min(1,q/path.getLength())));for(const a of [originalRoute,crossRoute,regionalRoute,internationalRoute,coalRoute,...sidings,...depotTracks])sample(a.len,q=>a.path.getPointAt(Math.min(1,q/a.len)));scene.updateMatrixWorld(true);let removed=0;for(const g of [...sceneryClearanceGroups,...depotTracks.map(a=>a.shed)]){const list=[];g.traverse(m=>{if(m.isMesh)list.push(m)});for(const m of list){if(!m.geometry)continue;const bounds=new T.Box3().setFromObject(m);if(bounds.max.y-bounds.min.y<.045)continue;m.geometry.computeBoundingBox();const local=m.geometry.boundingBox,inv=m.matrixWorld.clone().invert(),candidate=new T.Vector3();let hit=false;for(let x=Math.floor((bounds.min.x-2.15)/size);x<=Math.floor((bounds.max.x+2.15)/size)&&!hit;x++)for(let z=Math.floor((bounds.min.z-2.15)/size);z<=Math.floor((bounds.max.z+2.15)/size)&&!hit;z++)for(const p of cells.get(x+','+z)||[]){if(bounds.max.y<=p.y+.24||bounds.min.y>=p.y+3.8)continue;candidate.copy(p).applyMatrix4(inv);if(candidate.x>=local.min.x-1.95&&candidate.x<=local.max.x+1.95&&candidate.z>=local.min.z-1.95&&candidate.z<=local.max.z+1.95){hit=true;break;}}if(hit){m.removeFromParent();removed++;}}}console.info('Rail corridor clearance: '+removed+' conflicting scenery meshes removed');stationClearanceRepair(cells,size);}clearRailCorridors();function batchStaticSleepers(){const groups=new Map();for(const m of scene.children){if(!m.isMesh||m.isInstancedMesh||m.geometry?.type!=='BoxGeometry')continue;const {width,height,depth}=m.geometry.parameters;if(width!==2.5||height!==.16||depth!==.28||m.material!==mat(0x55473c))continue;const key=m.material.uuid;if(!groups.has(key))groups.set(key,[]);groups.get(key).push(m);}for(const meshes of groups.values()){if(meshes.length<2)continue;const batch=new T.InstancedMesh(new T.BoxGeometry(2.5,.16,.28),meshes[0].material,meshes.length);meshes.forEach((m,i)=>{m.updateMatrix();batch.setMatrixAt(i,m.matrix);scene.remove(m);m.geometry.dispose();});batch.instanceMatrix.needsUpdate=true;batch.computeBoundingSphere();scene.add(batch);}}try{batchStaticSleepers();}catch(error){console.warn('Sleeper batching skipped:',error);}const SIGNAL_STOP=8,signalTracks=[],signalBlocks=[],signalGrid=new Map(),SIGNAL_CELL=8,playerSignalOwner={player:true};let signalInfo=null,signalPanel=null,signalRefreshClock=0,mergeGrant=null,signalDispatchTime=0;const mergeOccupants=new Set();
const signalCell=(x,z)=>Math.floor(x/SIGNAL_CELL)+','+Math.floor(z/SIGNAL_CELL);
function signalNearby(p,fn){const x=Math.floor(p.x/SIGNAL_CELL),z=Math.floor(p.z/SIGNAL_CELL);for(let i=x-1;i<=x+1;i++)for(let j=z-1;j<=z+1;j++)for(const sample of signalGrid.get(i+','+j)||[])fn(sample);}
function signalTrack(id,len,sample,loop=false,route=null,zones=[]){const track={id,len,sample,loop,route,blocks:[],zones};signalTracks.push(track);const required=id==='forward'?[depotStart-45,DEPOT_MERGE_MAIN,DEPOT_MERGE_RELEASE,Math.max(0,turnAt-28)]:id==='reverse'?[Math.max(0,length-turnAt-28)]:route?.shed?[route.mergeStop]:[];const mandatory=[...required,...zones.flatMap(z=>[z.start,z.end]).filter(q=>q>1&&q<len-1&&!required.some(x=>Math.abs(x-q)<15))];const count=Math.max(1,Math.ceil(len/155)),edges=[0,len,...mandatory];if(!route?.shed)for(let i=1;i<count;i++){const q=i*len/count;if(!mandatory.some(x=>Math.abs(x-q)<28)&&!zones.some(z=>q>z.start&&q<z.end))edges.push(q);}edges.sort((a,b)=>a-b);for(let i=edges.length-1;i>0;i--)if(edges[i]-edges[i-1]<1e-4)edges.splice(i,1);for(let i=0;i<edges.length-1;i++){const start=edges[i],end=edges[i+1],[p,t]=sample(start);const mergeGate=(id==='forward'&&Math.abs(start-DEPOT_MERGE_MAIN)<.001)||!!(route?.shed&&Math.abs(start-route.mergeStop)<.001);const junction=mergeGate||(id==='forward'&&Math.abs(start-Math.max(0,turnAt-28))<.001)||(id==='reverse'&&Math.abs(start-Math.max(0,length-turnAt-28))<.001)||zones.some(z=>start>=z.start-15&&end<=z.end+15);const block={track,start,end,mergeGate,junction,occupants:new Set(),conflicts:new Set(),reserved:null,p,lamps:[]};track.blocks.push(block);signalBlocks.push(block);const horizontal=Math.max(.001,Math.hypot(t.x,t.z)),nx=t.z/horizontal,nz=-t.x/horizontal;const side=track.id==='reverse'?-1:1;const g=new T.Group();g.position.copy(p);g.position.x+=nx*side*2;g.position.z+=nz*side*2;g.rotation.y=Math.atan2(t.x,t.z);scene.add(g);box(g,0,1.45,0,.14,2.9,.14,0x35424a);box(g,0,3.15,0,.73,1.28,.43,0x20262a);const red=box(g,0,3.43,-.235,.46,.36,.1,0x5e1718),green=box(g,0,2.87,-.235,.46,.36,.1,0x134821);for(const lamp of [red,green]){lamp.geometry.dispose();lamp.geometry=new T.CylinderGeometry(.203,.203,.10,16);lamp.rotation.x=Math.PI/2;}for(const y of [3.64,3.09])box(g,0,y,-.26,.59,.09,.27,0x20262a);red.material=new T.MeshStandardMaterial({color:0xe62931,emissive:0x9b1013});green.material=new T.MeshStandardMaterial({color:0x134821,emissive:0x061008});block.lamps=[red,green];if(junction){const c=document.createElement('canvas');c.width=512;c.height=128;const ctx=c.getContext('2d');ctx.fillStyle='#192b36';ctx.fillRect(0,0,512,128);ctx.fillStyle='#ffffff';ctx.font='bold 43px sans-serif';ctx.textAlign='center';ctx.fillText(mergeGate?(id==='forward'?'DEPOT MERGE':'DEPOT EXIT'):'JUNCTION',256,80);const board=new T.Sprite(new T.SpriteMaterial({map:new T.CanvasTexture(c)}));board.position.set(0,4.15,0);board.scale.set(4.8,1.2,1);g.add(board);}signals.push(block);const n=Math.max(1,Math.ceil((end-start)/3));for(let k=0;k<=n;k++){const q=k===n?end:start+(end-start)*k/n,[pos,dir]=sample(q);const entry={block,p:pos,t:dir,q};const key=signalCell(pos.x,pos.z);if(!signalGrid.has(key))signalGrid.set(key,[]);signalGrid.get(key).push(entry);}}return track;}
function discoverJunctionZones(specs){const grid=new Map(),cell=7;const key=(x,z)=>Math.floor(x/cell)+','+Math.floor(z/cell);for(const spec of specs){spec.crossings=[];const count=Math.max(1,Math.ceil(spec.len/3.5));for(let i=0;i<=count;i++){const q=i===count?spec.len:i*spec.len/count,[p]=spec.sample(q),entry={spec,q,p};const k=key(p.x,p.z);if(!grid.has(k))grid.set(k,[]);grid.get(k).push(entry);}}for(const list of grid.values())for(const a of list){const x=Math.floor(a.p.x/cell),z=Math.floor(a.p.z/cell);for(let i=x-1;i<=x+1;i++)for(let j=z-1;j<=z+1;j++)for(const b of grid.get(i+','+j)||[]){if(a.spec===b.spec||Math.abs(a.p.y-b.p.y)>3.3)continue;const dx=a.p.x-b.p.x,dz=a.p.z-b.p.z;if(dx*dx+dz*dz<3.15*3.15)a.spec.crossings.push(a.q);}}for(const spec of specs){const intervals=[];for(const q of [...new Set(spec.crossings)].sort((a,b)=>a-b)){const lo=Math.max(0,q-24),hi=Math.min(spec.len,q+40),prev=intervals[intervals.length-1];if(prev&&lo<=prev.end+12)prev.end=Math.max(prev.end,hi);else intervals.push({start:lo,end:hi});}if(spec.id==='forward'){for(const [start,end] of [[depotStart-45,depotStart+45],[DEPOT_MERGE_MAIN,DEPOT_MERGE_RELEASE]])intervals.push({start,end,special:true});}if(spec.route?.shed)intervals.push({start:spec.route.mergeStop,end:spec.len,special:true});intervals.sort((a,b)=>a.start-b.start);const merged=[];for(const z of intervals){const prev=merged[merged.length-1];if(prev&&z.start<=prev.end+8){prev.end=Math.max(prev.end,z.end);prev.start=Math.min(prev.start,z.start);}else merged.push({...z});}spec.zones=merged;}}
function signalBuild(){const safe=(a,q)=>{const u=Math.max(0,Math.min(1,q/a.len));return [a.path.getPointAt(u),a.path.getTangentAt(u)];},branchRoutes=[originalRoute,crossRoute,regionalRoute,internationalRoute,coalRoute];const specs=[{id:'forward',len:length,sample:pose,loop:true},{id:'reverse',len:length,sample:reversePose,loop:true},...[...branchRoutes,...sidings,...depotTracks].map((a,i)=>({id:'route'+i,len:a.len,sample:q=>safe(a,q),route:a}))];discoverJunctionZones(specs);for(const spec of specs){const t=signalTrack(spec.id,spec.len,spec.sample,!!spec.loop,spec.route,spec.zones);if(spec.route)spec.route.signalTrack=t;}for(const a of branchRoutes){const zones=a.signalTrack.zones,margin=Math.min(270,a.len*.24),begin=zones.filter(z=>z.start<margin),end=zones.filter(z=>z.end>a.len-margin);a.aiStart=Math.min(a.len*.35,Math.max(65,...begin.map(z=>z.end+22)));a.aiEnd=Math.max(a.len*.65,Math.min(a.len-55,...end.map(z=>z.start-18)));}for(const list of signalGrid.values())for(const a of list)signalNearby(a.p,b=>{if(a.block.track===b.block.track||Math.abs(a.p.y-b.p.y)>3.3)return;const dx=a.p.x-b.p.x,dz=a.p.z-b.p.z;if(dx*dx+dz*dz<2.9*2.9){a.block.conflicts.add(b.block);b.block.conflicts.add(a.block);}});signalPanel=document.createElement('div');signalPanel.style.cssText='margin:8px 0;padding:9px;background:#20394a;border-radius:6px;font:13px system-ui;white-space:pre-line';$('speed').after(signalPanel);}
function signalMain(rev){return signalTracks[rev?1:0];}
function signalNorm(track,q){return track.loop?((q%track.len)+track.len)%track.len:Math.max(0,Math.min(track.len-1e-7,q));}
function signalBlockAt(track,q){q=signalNorm(track,q);let low=0,high=track.blocks.length-1;while(low<high){const mid=Math.floor((low+high+1)/2);if(track.blocks[mid].start<=q)low=mid;else high=mid-1;}return track.blocks[low];}
function signalPosition(owner){if(owner.rescueRail)return {track:owner.track,q:owner.q,dir:owner.dir};if(owner===playerSignalOwner){let track,q,dir=reverseGear?-1:1;if(turn)return null;if(depotRide){track=depotRide.track.signalTrack;q=depotRide.progress;}else if(playerSiding){track=playerSiding.siding.signalTrack;q=playerSiding.progress;}else if(bt>=0){track=[originalRoute,crossRoute,regionalRoute,internationalRoute,coalRoute].find(a=>a.path===branch)?.signalTrack;q=bt;}else{track=signalMain(reverse);q=d;}if(!track)return null;if(dir<0)q-=21;return {track,q,dir};}if(owner.turn)return null;if(owner.branchRoute)return {track:owner.branchRoute.signalTrack,q:owner.q,dir:owner.dir};if(owner.depot)return {track:owner.depot.track.signalTrack,q:owner.depot.progress,dir:1};if(owner.siding)return {track:owner.siding.signalTrack,q:owner.progress,dir:1};return {track:signalMain(owner.reverse),q:owner.d,dir:1};}
function signalAhead(track,q,dir=1){const result=[];for(const b of track.blocks){let dist=(dir>0?b.start-q:q-b.end);if(track.loop)dist=((dist%track.len)+track.len)%track.len;if(dist>1e-5)result.push({block:b,dist});}return result.sort((a,b)=>a.dist-b.dist);}
function signalJourney(owner){if(owner.finished)return [];const loc=signalPosition(owner);if(!loc)return [];const {track,q,dir}=loc;let ahead=signalAhead(track,q,dir);if(owner.branchRoute&&Number.isFinite(owner.branchRoute.aiEnd))ahead=ahead.filter(x=>q+x.dist<owner.branchRoute.aiEnd);if(owner===playerSignalOwner&&dir>0){if(track.loop){let a=null;if(!reverse&&depotChoice>=0)a={...depotTracks[depotChoice],start:depotStart};else if(sidingRequested&&(cargoType!=='Coal'||recyclingSidingRequested))a=sidings.filter(x=>x.reverse===reverse&&(!recyclingSidingRequested||x===recyclingWorks?.a)).sort((x,y)=>((x.start-q+length)%length)-((y.start-q+length)%length))[0];else if(!reverse&&!recyclingSidingRequested&&sw&&(freeDrive||careerNetwork===routeChoice||routeChoice===1&&next!==1&&next!==2))a=[originalRoute,crossRoute,regionalRoute,internationalRoute,coalRoute][routeChoice-1];if(a?.signalTrack){const dist=((a.start-q)%length+length)%length;ahead=ahead.filter(x=>x.dist<dist);ahead.push({block:a.signalTrack.blocks[0],dist});}}else if(track.route){const a=track.route,end=depotRide?depotEnd:a.end;if(Number.isFinite(end)){const out=signalMain(depotRide?false:!!a.reverse),remaining=track.len-q;if(remaining>0){ahead.push({block:signalBlockAt(out,end+.01),dist:remaining,merge:true});for(const x of signalAhead(out,end,1).slice(0,3))ahead.push({...x,dist:x.dist+remaining});}else if(remaining<=0)ahead.push(...signalAhead(out,end-remaining,1).slice(0,3));}}}if(owner!==playerSignalOwner&&track.loop&&owner.hornSiding&&owner.hornUntil>signalDispatchTime&&!owner.turn){const a=owner.hornSiding,dist=incidentTravelDistance(track,q,a.start,dir);if(dist<1250){ahead=ahead.filter(x=>x.dist<dist);ahead.push({block:a.signalTrack.blocks[0],dist});}}if(owner!==playerSignalOwner&&dir>0&&!track.loop&&(owner.depot||owner.siding)&&q<track.len){const a=track.route,end=owner.depot?depotEnd:a.end;const out=signalMain(owner.depot?false:!!a.reverse);ahead.push({block:signalBlockAt(out,end+.01),dist:track.len-q,merge:true});}return ahead.sort((a,b)=>a.dist-b.dist);}
function mergeLocation(owner){if(owner===playerSignalOwner){if(turn||playerSiding||bt>=0)return null;if(depotRide)return {track:depotRide.track.signalTrack,q:depotRide.progress,speed:v,reverse:reverseGear};if(!reverse)return {track:signalMain(false),q:d,speed:v,reverse:reverseGear};return null;}if(owner.turn||owner.siding||owner.branchRoute)return null;if(owner.depot)return {track:owner.depot.track.signalTrack,q:owner.depot.progress,speed:owner.speed,reverse:false};if(!owner.reverse)return {track:signalMain(false),q:owner.d,speed:owner.speed,reverse:false};return null;}
function mergeState(owner){const loc=mergeLocation(owner);if(!loc?.track)return null;const main=loc.track.loop,stop=main?DEPOT_MERGE_MAIN:loc.track.route.mergeStop,end=main?DEPOT_MERGE_RELEASE:loc.track.len+26,q=main?signalNorm(loc.track,loc.q):loc.q,tail=owner===playerSignalOwner?26:15.5;const inside=q+5>=stop&&q-tail<=end;const dist=main?((stop-q+length)%length):stop-q;return {...loc,inside,dist};}
function refreshMergeInterlocking(){mergeOccupants.clear();const all=[playerSignalOwner,...bots];const candidates=[];for(const owner of all){const state=mergeState(owner);if(!state)continue;if(state.inside){mergeOccupants.add(owner);continue;}if(owner.wrecked||state.reverse||state.dist<0)continue;const decel=owner===playerSignalOwner?trainSpec().brake:roleSpec(owner.type).brake,reach=Math.max(state.track.loop?85:95,state.speed*state.speed/(2*Math.max(.1,decel))+45);if(state.dist<=reach)candidates.push({owner,track:state.track,dist:state.dist,eta:state.dist/Math.max(2,state.speed)});}if(mergeGrant&&mergeOccupants.has(mergeGrant.owner))return;if(mergeOccupants.size){const owner=mergeOccupants.values().next().value;mergeGrant={owner,track:mergeState(owner).track};return;}const held=candidates.find(x=>x.owner===mergeGrant?.owner&&x.track===mergeGrant.track);if(held&&(!held.owner.wrecked)&&!(mergeState(held.owner).speed<.3&&candidates.some(c=>c.owner!==held.owner&&((held.dist>40&&c.dist<30)||(c.owner===playerSignalOwner&&playerRedWait>=12&&held.owner!==playerSignalOwner&&(held.owner.stalled||0)>10))))){mergeGrant=held;return;}candidates.sort((a,b)=>(Number(sirenPriority(b.owner))-Number(sirenPriority(a.owner)))||(playerRedWait>=12?Number(b.owner===playerSignalOwner)-Number(a.owner===playerSignalOwner):0)||a.eta-b.eta||a.dist-b.dist);mergeGrant=candidates[0]||null;}
function mergePermission(owner){if(!mergeGrant||mergeGrant.owner!==owner)return false;for(const occupant of mergeOccupants)if(occupant!==owner)return false;return true;}
// A rescue authorisation permits approach through the possession assigned to
// that vehicle. It never grants priority over physical trains or locked merges.
function emergencyPassTarget(owner){
 if(owner===playerSignalOwner){if(!sirenOn||!isDutyVehicle()||aircraftMode||activeWorksite||crashed)return null;return activeIncident(emergency)?emergency:assignedWreck?.wrecked?assignedWreck:null;}
 return owner?.rescueRail&&!owner.wrecked&&!owner.finished&&owner.op&&!owner.op.finished?owner.op.target:null;
}
function emergencyPassAuthority(block,owner){
 const target=emergencyPassTarget(owner);if(!target||block.mergeGate)return null;
 const sources=protectedBlockSources(block);return sources.size&&[...sources].every(x=>x===target)?target:null;
}
function signalConflict(block,owner,request=false){
 const protectedBlock=isEmergencyProtected(block),permit=protectedBlock?emergencyPassAuthority(block,owner):null;
 if(protectedBlock&&!permit)return 'EMERGENCY PROTECTION — track closed';
 if(block.mergeGate&&!mergePermission(owner))return 'Depot merge locked — wait for green';
 for(const x of [block,...block.conflicts]){for(const occupant of x.occupants)if(occupant!==owner&&!(permit===occupant&&activeIncident(occupant)))return 'Occupied track or junction';if(x.reserved&&x.reserved!==owner)return 'Route reserved for another train';}
 if(block.junction&&!block.mergeGate&&block.conflicts.size&&!request&&(!owner||block.reserved!==owner)&&!block.occupants.has(owner))return 'Junction route not cleared';return '';
}
function signalMark(owner,car){signalNearby(car.position,s=>{const dx=car.position.x-s.p.x,dz=car.position.z-s.p.z;if(Math.abs(car.position.y-s.p.y)>3.4)return;const h=Math.max(.001,Math.hypot(s.t.x,s.t.z)),lat=Math.abs(dx*s.t.z-dz*s.t.x)/h,long=Math.abs(dx*s.t.x+dz*s.t.z)/h;if(lat<1.9&&long<6.5)s.block.occupants.add(owner);});}
function signalRefresh(){if(!signalBlocks.length)return;refreshEmergencyProtection();for(const b of signalBlocks){b.occupants.clear();b.previous=b.reserved;b.reserved=null;}for(const g of cars)signalMark(playerSignalOwner,g);for(const bot of [...bots,...rescueRailVehicles])for(const g of bot.cars)signalMark(bot,g);for(const e of incidentList()){const t=incidentTrack(e);if(t)signalBlockAt(t,e.at).occupants.add(e);}const turningOwner=turn?playerSignalOwner:bots.find(b=>b.turn);if(turningOwner){signalBlockAt(signalMain(false),Math.max(0,turnAt-28)+.01).occupants.add(turningOwner);signalBlockAt(signalMain(true),Math.max(0,length-turnAt-28)+.01).occupants.add(turningOwner);}refreshMergeInterlocking();const requests=[];for(const owner of [playerSignalOwner,...bots,...rescueRailVehicles]){if(owner.wrecked||owner.finished)continue;const next=signalJourney(owner)[0];if(!next){owner.signalRequest=null;continue;}const speed=owner===playerSignalOwner?v:owner.speed,decel=owner===playerSignalOwner?trainSpec().brake:roleSpec(owner.type).brake,reach=Math.max(42,Math.min(owner===playerSignalOwner?520:245,speed*speed/(2*decel)+40));if(next.dist>reach){owner.signalRequest=null;continue;}if(owner.signalRequest?.block!==next.block)owner.signalRequest={block:next.block,since:signalDispatchTime};const age=Math.max(0,signalDispatchTime-owner.signalRequest.since);requests.push({...next,owner,age,reach,speed,priority:next.block.previous===owner&&next.dist<75?0:sirenPriority(owner)||owner===playerSignalOwner&&playerRedWait>=8?1:2});}
requests.sort((a,b)=>a.priority-b.priority||(a.dist-Math.min(110,a.age*2.2))-(b.dist-Math.min(110,b.age*2.2)));for(const request of requests){const b=request.block;if(signalConflict(b,request.owner,true))continue;b.reserved=request.owner;}for(const request of requests){if(request.speed<7||request.block.reserved!==request.owner)continue;const following=signalJourney(request.owner)[1];if(!following||!following.block.junction||following.dist>request.reach||signalConflict(following.block,request.owner,true))continue;following.block.reserved=request.owner;}for(const b of signalBlocks){const permitted=b.mergeGate&&mergeGrant?.track===b.track?mergeGrant.owner:b.reserved;const entered=permitted&&b.occupants.has(permitted)&&(()=>{const p=signalPosition(permitted);return p?.track===b.track&&p.q>=b.start&&p.q<b.end;})();const red=isEmergencyProtected(b)||(b.mergeGate?(mergeGrant?.track!==b.track||!!signalConflict(b,permitted)||!!entered):!!signalConflict(b,permitted)||!!entered);if(red===b.red)continue;b.red=red;b.lamps[0].material.color.setHex(red?0xff3038:0x491719);b.lamps[0].material.emissive.setHex(red?0xc71019:0x090000);b.lamps[1].material.color.setHex(red?0x153d20:0x37f66a);b.lamps[1].material.emissive.setHex(red?0x001007:0x09a02a);}const journey=signalJourney(playerSignalOwner),first=journey[0],red=journey.find(x=>signalConflict(x.block,playerSignalOwner));signalInfo={first,red};if(signalPanel){const authorised=first&&isEmergencyProtected(first.block)&&!signalConflict(first.block,playerSignalOwner);const isRed=first&&(authorised||!!signalConflict(first.block,playerSignalOwner));const mergeAhead=journey.find(x=>x.block.junction&&x.dist<450);signalPanel.textContent=first?(authorised?'🔴 RED — RESCUE AUTHORIZED':isRed?'🔴 RED — STOP':'🟢 GREEN — GO')+' • '+Math.round(first.dist)+' m'+(red&&red!==first?'\nRed signal ahead: '+Math.round(red.dist)+' m':'')+(mergeAhead?'\n'+(mergeAhead.block.mergeGate?'DEPOT MERGE':'JUNCTION')+': '+(signalConflict(mergeAhead.block,playerSignalOwner)?'RED — wait':'GREEN — clear')+' · '+Math.round(mergeAhead.dist)+' m':'')+(authorised?'\nRestricted approach · proceed cautiously':isRed?'\n'+signalConflict(first.block,playerSignalOwner)+(playerRedWait>=6?'\nDispatch monitoring · '+Math.floor(playerRedWait)+' s waiting':''):''):'Signal: shunting / turnaround';signalPanel.style.color=authorised?'#ffc66f':isRed?'#ff8585':'#c1ffcf';}}
function signalRed(owner){return signalJourney(owner).find(x=>signalConflict(x.block,owner));}
function signalLimit(owner,speed,decel,dt){const red=signalRed(owner);if(owner===playerSignalOwner)return {speed,red:red||null};const boundary=emergencyBoundaryDistance(owner);if(!red&&!Number.isFinite(boundary))return {speed,red:null};const remaining=Math.max(0,Math.min(red?.dist??Infinity,boundary)-SIGNAL_STOP);const limit=Math.sqrt(2*Math.max(.1,decel)*remaining);return {speed:Math.max(0,Math.min(speed,limit,remaining/Math.max(.001,dt))),red};}

// V50 visual scenery and cab tools. Keep new meshes outside railway corridors.
let sceneryTrees=[],treeTotal=0,rainFx=null,rainDrops=[],quality='Standard',tripPanel=null,speedFill=null,peakSpeed=0,tripElapsed=0;
function visualRng(seed){let state=seed>>>0;return ()=>{state=(Math.imul(state,1664525)+1013904223)>>>0;return state/4294967296;};}
function passengerDemand(i){const rush=(clock>=7&&clock<10)||(clock>=16&&clock<19);const base=[47,29,24,43,34,28,31,37][i]||30;return Math.min(100,Math.max(12,Math.round(base*(rush?1.55:.92)+9*Math.sin(clock*.8+i*1.7)+7)));}
function sceneryTerrain(){
  const rand=visualRng(1024),n=128,pixels=new Uint8Array(n*n*4),grid=Array.from({length:16*16},()=>rand());
  const smooth=t=>t*t*(3-2*t);
  function noise(x,z){const a=Math.floor(x),b=Math.floor(z),u=smooth(x-a),v=smooth(z-b),at=(i,j)=>grid[((j+16)%16)*16+(i+16)%16];return T.MathUtils.lerp(T.MathUtils.lerp(at(a,b),at(a+1,b),u),T.MathUtils.lerp(at(a,b+1),at(a+1,b+1),u),v);}
  for(let z=0;z<n;z++)for(let x=0;x<n;x++){const shade=noise(x/8,z/8)*22+rand()*6-14,i=(z*n+x)*4;pixels[i]=112+shade;pixels[i+1]=146+shade;pixels[i+2]=82+shade*.7;pixels[i+3]=255;}
  const tex=new T.DataTexture(pixels,n,n,T.RGBAFormat);tex.wrapS=tex.wrapT=T.RepeatWrapping;tex.repeat.set(56,56);tex.generateMipmaps=true;tex.minFilter=T.LinearMipmapLinearFilter;tex.magFilter=T.LinearFilter;tex.colorSpace=T.SRGBColorSpace;tex.needsUpdate=true;
  ground.material=new T.MeshStandardMaterial({color:0xffffff,map:tex,roughness:1});
}
function sceneryForest(){
  const CELL=25,cells=new Map(),samples=[],keys=(x,z)=>Math.floor(x/CELL)+','+Math.floor(z/CELL);
  function sample(len,fn){for(let q=0;q<=len;q+=5){const p=fn(q);samples.push(p);const k=keys(p.x,p.z);if(!cells.has(k))cells.set(k,[]);cells.get(k).push(p);}}
  sample(length,q=>pose(q)[0]);sample(length,q=>reversePose(q)[0]);for(const a of [originalRoute,crossRoute,regionalRoute,internationalRoute,coalRoute,...sidings,...depotTracks])sample(a.len,q=>a.path.getPointAt(q/a.len));for(const path of approach)sample(path.getLength(),q=>path.getPointAt(q/path.getLength()));
  scene.updateMatrixWorld(true);const structures=[...sceneryClearanceGroups,...depotTracks.map(a=>a.shed)].map(g=>new T.Box3().setFromObject(g)).filter(b=>!b.isEmpty());
  const rand=visualRng(6217),trees=[],occupied=new Map();
  function safe(x,z){
    if(Math.hypot(x-center.x,z-center.z)<44)return false;
    const i=Math.floor(x/CELL),j=Math.floor(z/CELL);for(let a=i-1;a<=i+1;a++)for(let b=j-1;b<=j+1;b++)for(const p of cells.get(a+','+b)||[])if((p.x-x)**2+(p.z-z)**2<18**2)return false;
    for(const b of structures)if(x>b.min.x-9&&x<b.max.x+9&&z>b.min.z-9&&z<b.max.z+9)return false;
    for(let a=i-1;a<=i+1;a++)for(let b=j-1;b<=j+1;b++)for(const p of occupied.get(a+','+b)||[])if((p.x-x)**2+(p.z-z)**2<11**2)return false;
    return true;
  }
  for(let i=0;i<8500&&trees.length<1450;i++){const p=samples[Math.floor(rand()*samples.length)],angle=rand()*Math.PI*2,dist=25+rand()*115,x=p.x+Math.cos(angle)*dist,z=p.z+Math.sin(angle)*dist;if(!safe(x,z))continue;const height=3.8+rand()*5.5,pine=rand()<.6,t={x,z,height,pine,shade:rand(),angle:rand()*6.28};trees.push(t);const k=keys(x,z);if(!occupied.has(k))occupied.set(k,[]);occupied.get(k).push(t);}
  const trunk=new T.InstancedMesh(new T.CylinderGeometry(.13,.25,1,6),new T.MeshStandardMaterial({color:0x775a42,roughness:1}),trees.length);
  const pine=new T.InstancedMesh(new T.ConeGeometry(1,1,9),new T.MeshStandardMaterial({color:0xffffff,roughness:1}),trees.length*2);
  const leafy=new T.InstancedMesh(new T.IcosahedronGeometry(1,1),new T.MeshStandardMaterial({color:0xffffff,roughness:1}),trees.length);
  const obj=new T.Object3D(),c=new T.Color();let pi=0,li=0;
  function matrix(x,y,z,sx,sy,sz,angle){obj.position.set(x,y,z);obj.scale.set(sx,sy,sz);obj.rotation.set(0,angle,0);obj.updateMatrix();return obj.matrix;}
  for(let i=0;i<trees.length;i++){const t=trees[i],h=t.height;trunk.setMatrixAt(i,matrix(t.x,h*.24,t.z,1,h*.48,1,t.angle));if(t.pine){c.setHSL(.30+t.shade*.045,.38,.24+t.shade*.12);pine.setColorAt(pi,c);pine.setMatrixAt(pi++,matrix(t.x,h*.61,t.z,h*.28,h*.65,h*.28,t.angle));c.multiplyScalar(.89);pine.setColorAt(pi,c);pine.setMatrixAt(pi++,matrix(t.x,h*.87,t.z,h*.21,h*.47,h*.21,t.angle+.45));}else{c.setHSL(.23+t.shade*.10,.39,.32+t.shade*.13);leafy.setColorAt(li,c);leafy.setMatrixAt(li++,matrix(t.x,h*.69,t.z,h*.32,h*.39,h*.31,t.angle));}}
  trunk.count=trees.length;pine.count=pi;leafy.count=li;sceneryTrees=[trunk,pine,leafy];treeTotal=trees.length;for(const m of sceneryTrees){m.instanceMatrix.needsUpdate=true;if(m.instanceColor)m.instanceColor.needsUpdate=true;m.computeBoundingSphere();scene.add(m);}
}
function initRain(){const rand=visualRng(972),count=640;rainDrops=Array.from({length:count},()=>({x:(rand()-.5)*65,z:(rand()-.5)*65,y:rand()*21,fall:17+rand()*10}));const geo=new T.BufferGeometry();geo.setAttribute('position',new T.BufferAttribute(new Float32Array(count*6),3));rainFx=new T.LineSegments(geo,new T.LineBasicMaterial({color:0xa8c8df,transparent:true,opacity:.36,depthWrite:false}));rainFx.visible=false;rainFx.frustumCulled=false;scene.add(rainFx);}
function updateRain(dt){if(!rainFx)return;rainFx.visible=weather==='Rain'&&quality!=='Performance'&&cars[0].position.y>=-2&&!depotRide;if(!rainFx.visible)return;const a=rainFx.geometry.attributes.position.array,origin=camera.position;for(let i=0;i<rainDrops.length;i++){const r=rainDrops[i];r.y-=r.fall*dt;if(r.y<0)r.y+=21;const x=origin.x+r.x,z=origin.z+r.z,y=origin.y+r.y-9,j=i*6;a[j]=x;a[j+1]=y;a[j+2]=z;a[j+3]=x+.10;a[j+4]=y+.42+r.fall*.014;a[j+5]=z+.06;}rainFx.geometry.attributes.position.needsUpdate=true;}
function setQuality(value){quality=value;graphicsQuality(value);const dpr=window.devicePixelRatio||1;renderer.setPixelRatio(value==='Performance'?Math.min(1,dpr):value==='High'?Math.min(1.75,dpr):Math.min(1.25,dpr));for(const m of sceneryTrees)m.visible=value!=='Performance';if(rainFx&&value==='Performance')rainFx.visible=false;try{localStorage.setItem('railworks-quality',value)}catch{}}
function updateInstrumentation(dt){
  tripElapsed+=dt;peakSpeed=Math.max(peakSpeed,v*3.6);const road=activeWorksite?.roadFreeDrive||activeWorksite?.roadRecovery,kmh=road?Math.abs(activeWorksite.speed)*3.6:v*3.6,spec=road?{maxKmh:activeWorksite.roadSpec.speed*3.6}:trainSpec();
  $('speed').textContent=(road?'ROAD · ':reverseGear?'R · ':'F · ')+Math.round(kmh)+' km/h';
  if(speedFill)speedFill.style.width=Math.min(100,kmh/spec.maxKmh*100)+'%';
  if(tripPanel){const t=Math.floor(tripElapsed);tripPanel.textContent='Trip '+(trip/1000).toFixed(2)+' km • '+Math.floor(t/60)+':'+String(t%60).padStart(2,'0')+'\nTop speed '+Math.round(peakSpeed)+' km/h • Avg '+Math.round(tripElapsed?trip/tripElapsed*3.6:0)+' km/h';}
}
function initV50(){
  try{initIndustrialMotion();}catch(error){console.warn('Optional industrial animation skipped:',error);}
  initCabWarnings();
  try{initRescueUI();}catch(error){console.warn('Rescue UI unavailable:',error);}
  try{sceneryTerrain();sceneryForest();initRain();}catch(error){console.warn('Optional scenery skipped:',error);}try{initGraphics();}catch(error){console.warn('Enhanced graphics skipped:',error);}
  const bar=document.createElement('div');bar.className='speedTrack';speedFill=document.createElement('div');bar.append(speedFill);$('speed').after(bar);
  tripPanel=document.createElement('div');tripPanel.className='tripStats';bar.after(tripPanel);
  $('view').textContent='Camera: '+viewNames[view]+' (C)';
  initRailMap();const right=document.createElement('div');right.className='railRight';document.body.append(right);for(const el of [mapCard,depotHUD,ops,careerPanel,trafficPanel]){el.style.position='relative';el.style.left='auto';el.style.right='auto';el.style.top='auto';el.style.bottom='auto';el.style.maxWidth='none';el.style.boxSizing='border-box';right.append(el);}
  const settings=document.createElement('details');settings.className='railSettings';const summary=document.createElement('summary');summary.textContent='Display & driving tools';settings.append(summary);industryPanel=document.createElement('div');industryPanel.className='industryPanel';industryPanel.style.display='none';right.append(settings,industryPanel,depotHUD,ops,careerPanel,trafficPanel);
  const makeBtn=(name,fn)=>{const b=document.createElement('button');b.textContent=name;b.onclick=fn;settings.append(b);return b;};
  const label=document.createElement('label');label.textContent='Graphics quality';const select=document.createElement('select');select.setAttribute('aria-label','Graphics quality');for(const val of ['Performance','Standard','High']){const option=document.createElement('option');option.value=option.textContent=val;select.append(option);}label.append(select);settings.append(label);let saved='Standard';try{saved=localStorage.getItem('railworks-quality')||'Standard';}catch{}if(!['Performance','Standard','High'].includes(saved))saved='Standard';select.value=saved;setQuality(saved);select.onchange=()=>setQuality(select.value);
  const incidentToggle=makeBtn('Route emergencies: ON',()=>{incidentsEnabled=!incidentsEnabled;incidentToggle.textContent='Route emergencies: '+(incidentsEnabled?'ON':'OFF');if(!incidentsEnabled)for(const e of incidentList())dispatchIncidentCrew(e,5);if(incidentsEnabled)incidentClock=Math.min(incidentClock,8);});makeBtn('Weather: cycle (Y)',()=>{weatherLock=true;weather=['Clear','Rain','Fog'][(['Clear','Rain','Fog'].indexOf(weather)+1)%3];});makeBtn('Weather: automatic',()=>{weatherLock=false;weatherTimer=0;});makeBtn('Time of day (N)',()=>{clock=(clock+6)%24;});makeBtn('Lights (L)',()=>{manualLights=!manualLights;});makeBtn('Pause / resume (P)',()=>{paused=!paused;});
  updateInstrumentation(0);
}

// V51: working industries, site-local motion and the FPV emergency windscreen.
let industrialClock=0,industryPanel=null,industryNoticeTimer=0,industryTrackSamples=[],industryWheels=[],industryFans=[],industryPlumes=[],industryShipRigs=[],cabWarning=null,cabTitle=null,cabDetail=null,cabAction=null,cabMarker=null;
const industryDummy=new T.Object3D(),industryProbe=new T.Vector3();
function industrialClearance(){
  industryTrackSamples=[];
  const sample=(len,fn)=>{for(let q=0;q<len;q+=2.5)industryTrackSamples.push(fn(q));industryTrackSamples.push(fn(len));};
  sample(length,q=>pose(q)[0]);sample(length,q=>reversePose(q)[0]);for(const a of [originalRoute,crossRoute,regionalRoute,internationalRoute,coalRoute,...sidings,...depotTracks])sample(a.len,q=>a.path.getPointAt(q/a.len));for(const path of approach)sample(path.getLength(),q=>path.getPointAt(q/path.getLength()));
}
// All moving solid parts are tested against the complete swept envelope, not just
// their initial positions. The railway itself remains unchanged.
function industryBoxClear(object,min,max){
  object.updateWorldMatrix(true,false);
  const world=new T.Box3(new T.Vector3(...min),new T.Vector3(...max)).applyMatrix4(object.matrixWorld);
  return !industryTrackSamples.some(p=>p.y+4.3>world.min.y&&p.y-.15<world.max.y&&p.x>world.min.x-2.3&&p.x<world.max.x+2.3&&p.z>world.min.z-2.3&&p.z<world.max.z+2.3);
}
function initIndustrialMotion(){
  industrialClearance();scene.updateMatrixWorld(true);
  const stoneMaterial=new T.MeshStandardMaterial({color:0x29282a,roughness:1});
  const cleatMaterial=new T.MeshStandardMaterial({color:0x8a969c,roughness:.8});
  for(const belt of industrialBelts){
    const {m,len}=belt;if(!m.parent||!industryBoxClear(m,[-1.55,.4,-len/2],[1.55,1.5,len/2]))continue;
    belt.cleats=new T.InstancedMesh(new T.BoxGeometry(2.45,.10,.12),cleatMaterial,Math.max(2,Math.ceil(len/1.55)));
    belt.loads=new T.InstancedMesh(new T.IcosahedronGeometry(.44,0),stoneMaterial,Math.max(2,Math.ceil(len/1.45)));
    belt.cleats.frustumCulled=belt.loads.frustumCulled=false;m.add(belt.cleats,belt.loads);
  }
  for(const site of cargoSites){
    const g=site.group;if(!g)continue;
    if(site.kind==='mine'){
      // A bucket-wheel excavator mounted in the existing mine's open excavation.
      if(industryBoxClear(g,[43,0,-49],[61,11,-27])){
        const rig=new T.Group();rig.position.set(50,0,-38);g.add(rig);
        box(rig,0,.55,0,5,1.1,5,0x3c474b);for(const z of [-1.95,1.95])box(rig,0,.6,z,5.6,1.2,1.15,0x303437);
        box(rig,0,1.65,0,3.7,1.1,3.1,0xd5a034);box(rig,-1.1,2.65,1,1.6,1.4,1.65,0x355768);
        const arm=new T.Group();rig.add(arm);arm.position.set(0,2.2,0);
        const boom=box(arm,3,1.85,0,7.3,.75,.75,0xe0a73b);boom.rotation.z=.55;
        const wheel=new T.Group();wheel.position.set(6,3.65,0);arm.add(wheel);
        const rim=new T.Mesh(new T.TorusGeometry(1.83,.23,8,24),mat(0xb2863c));wheel.add(rim);
        const hub=new T.Mesh(new T.CylinderGeometry(.48,.48,.65,12),mat(0x596268));hub.rotation.x=Math.PI/2;wheel.add(hub);
        for(let i=0;i<8;i++){const angle=i*Math.PI/4,spoke=box(wheel,Math.cos(angle)*.95,Math.sin(angle)*.95,0,1.7,.16,.22,0x65737a);spoke.rotation.z=angle;const tooth=box(wheel,Math.cos(angle)*2.01,Math.sin(angle)*2.01,0,.65,.47,.72,0xcba44b);tooth.rotation.z=angle;}
        industrialWheelsAdd(site,arm,wheel);
      }
      // Rotating winding gear on the mine shaft building.
      if(industryBoxClear(g,[41,13,28],[51,20,36])){
        const sheave=new T.Group();sheave.position.set(46,16.6,32);g.add(sheave);
        const rim=new T.Mesh(new T.TorusGeometry(2.05,.23,8,24),mat(0x515c61));sheave.add(rim);
        for(let j=0;j<4;j++){const spoke=box(sheave,0,0,0,3.7,.22,.24,0x8a9698);spoke.rotation.z=j*Math.PI/4;}
        for(const x of [43.1,48.9])box(g,x,15.3,32,.45,3.1,1.3,0x727d82);
        industryWheels.push({site,wheel:sheave,arm:null,speed:1.7});
      }
    }else if(site.kind==='power'){
      for(const z of [20,30]){
        if(!industryBoxClear(g,[37,15.95,z-3.8],[47,17.5,z+3.8]))continue;
        const base=industrialCylinder(g,42,16.25,z,3.5,.51,0x4b5154),rotor=new T.Group();rotor.position.set(42,16.62,z);g.add(rotor);
        const ring=new T.Mesh(new T.TorusGeometry(3.33,.15,8,28),mat(0x889295));ring.rotation.x=Math.PI/2;ring.position.set(42,16.62,z);g.add(ring);
        for(let j=0;j<6;j++){const pivot=new T.Group();pivot.rotation.y=j*Math.PI/3;rotor.add(pivot);const blade=box(pivot,1.65,0,0,2.6,.12,.78,0xadb6b9);blade.rotation.y=.24;}
        industrialCylinder(rotor,0,0,0,.48,.28,0x56636a);industryFans.push({site,rotor});
      }
      for(let j=0;j<2;j++){createIndustryPlume(site,36+j*18,21,-42,false);createIndustryPlume(site,35+j*14,36.2,40,true);}
    }
    if(site.ship&&industryBoxClear(g,[81,-1,-46],[99,17,56]))industryShipRigs.push({site,hull:site.ship,baseY:site.ship.position.y});
  }
  for(const h of industrialHooks){
    // Overhead crane hook and cable always stay above the loading gauge.
    h.animated=!!(h.trolley.parent&&h.cable.parent&&h.spreader.parent&&industryBoxClear(h.site.group,[1.4,5.1,h.z-2.7],[8.7,13.8,h.z+2.7]));if(h.animated&&industryBoxClear(h.site.group,[1.4,4.5,h.z-2.7],[8.7,13.8,h.z+2.7])){h.payload=box(h.trolley,0,-7.1,0,2.35,1.6,4.8,0x3579a6);h.payload.visible=false;}
  }
  for(const h of portHoists){
    if(!industryBoxClear(h.site.group,[68,7,h.z-2],[92,22,h.z+2]))continue;
    const g=h.site.group,trolley=new T.Group();trolley.position.set(79,21,h.z);g.add(trolley);box(trolley,0,0,0,1.65,.8,1.3,0x4a5153);h.cable=box(trolley,0,-5,0,.10,10,.10,0x424649);h.hook=box(trolley,0,-10,0,2.2,.4,2.5,0xd9a23c);h.trolley=trolley;
  }
  updateIndustrialMotion(0);
}
function industrialWheelsAdd(site,arm,wheel){industryWheels.push({site,arm,wheel,speed:1.25});}
let plumeTexture=null;
function createIndustryPlume(site,x,y,z,smoke){
  if(!plumeTexture){const w=48,rgba=new Uint8Array(w*w*4);for(let i=0;i<w*w;i++){const dx=(i%w+.5-w/2)/(w/2),dy=(Math.floor(i/w)+.5-w/2)/(w/2),r=Math.hypot(dx,dy);rgba[i*4]=rgba[i*4+1]=rgba[i*4+2]=255;rgba[i*4+3]=Math.round(255*Math.max(0,1-r)**1.7);}plumeTexture=new T.DataTexture(rgba,w,w,T.RGBAFormat);plumeTexture.needsUpdate=true;}
  const puffs=[],count=smoke?8:12;
  for(let i=0;i<count;i++){const material=new T.SpriteMaterial({map:plumeTexture,color:smoke?0x777d83:0xffffff,transparent:true,opacity:.0,depthWrite:false});const sprite=new T.Sprite(material);site.group.add(sprite);puffs.push({sprite,offset:i/count});}
  industryPlumes.push({site,x,y,z,smoke,puffs});
}
function industryServing(site){
  if(cargoJob?.site===site)return true;
  return bots.some(b=>!b.wrecked&&b.type===site.type&&b.wait>0&&b.branchRoute===(site.route===5?coalRoute:internationalRoute)&&Math.abs(b.q-site.u*b.branchRoute.len)<13);
}
function updateIndustrialMotion(dt){
  industrialClock+=dt;
  const t=industrialClock,tar=cars[0].position;
  for(const s of cargoSites){s.active=industryServing(s);s.near=s.group&&s.group.position.distanceTo(tar)<850;}
  for(const b of industrialBelts){if(!b.cleats)continue;const show=b.site.near;b.cleats.visible=b.loads.visible=show;if(!show)continue;const speed=b.site.active?2.8:1.45,dir=b.site.kind==='power'?-1:1;b.phase=((b.phase||0)+dir*dt*speed/b.len+1)%1;
    for(let i=0;i<b.cleats.count;i++){const u=((i/b.cleats.count+b.phase)%1+1)%1;industryDummy.position.set(0,.46,(u-.5)*b.len);industryDummy.rotation.set(0,0,0);industryDummy.scale.set(1,1,1);industryDummy.updateMatrix();b.cleats.setMatrixAt(i,industryDummy.matrix);}
    for(let i=0;i<b.loads.count;i++){const u=((i/b.loads.count+b.phase)%1+1)%1;industryDummy.position.set(.43*Math.sin(i*2.42),.89,(u-.5)*b.len);industryDummy.rotation.set(i*.7,i*1.1,i*.3);industryDummy.scale.set(1+.15*Math.sin(i*1.5),.75+.17*Math.cos(i),1);industryDummy.updateMatrix();b.loads.setMatrixAt(i,industryDummy.matrix);}
    b.cleats.instanceMatrix.needsUpdate=b.loads.instanceMatrix.needsUpdate=true;
  }
  for(const w of industryWheels){w.wheel.rotation.z=-t*w.speed;if(w.arm)w.arm.rotation.z=.10*Math.sin(t*.38);}
  for(const f of industryFans)f.rotor.rotation.y+=dt*(f.site.active?4.1:2.7);
  for(const p of industryPlumes)for(const {sprite,offset} of p.puffs){sprite.visible=p.site.near&&quality!=='Performance';if(!sprite.visible)continue;const u=(t/(p.smoke?12:8)+offset)%1,rise=u*(p.smoke?34:27),size=(p.smoke?3.5:5.4)+u*(p.smoke?9:14);sprite.position.set(p.x+u*6+Math.sin(t*.28+offset*6.28)*u*2.7,p.y+rise,p.z+u*3+Math.cos(t*.24+offset*6.28)*u*2);sprite.scale.set(size,size,1);sprite.material.opacity=(p.smoke?.32:.52)*Math.min(1,u*8)*(1-u);}
  for(const h of industrialHooks){if(!h.animated)continue;h.phase=((h.phase??(h.z*.03+1)) + dt*(h.site.active?.12:.055))%1;const phase=h.phase,f=.5+.5*Math.sin(phase*6.28);h.trolley.position.x=2.8+4.5*f;const len=h.site.active&&h.payload?5.2+1.0*(.5+.5*Math.cos(phase*6.28)):5.7+1.8*(.5+.5*Math.cos(phase*6.28));h.cable.position.y=-len/2;h.cable.scale.y=len/8;h.spreader.position.y=-len;if(h.payload){h.payload.visible=!!h.site.active;h.payload.position.y=-len-1.05;}}
  for(const h of portHoists){if(!h.trolley)continue;h.phase=((h.phase??(h.z*.02+1)) + dt*(h.site.active?.09:.04))%1;const phase=h.phase;h.trolley.position.x=79+9*Math.sin(phase*6.28);const len=8+4*(.5+.5*Math.cos(phase*6.28));h.cable.position.y=-len/2;h.cable.scale.y=len/10;h.hook.position.y=-len;}
  for(const h of industryShipRigs)h.hull.position.y=h.baseY+.16*Math.sin(t*.85);
  industryNoticeTimer-=dt;if(industryPanel&&industryNoticeTimer<=0){industryNoticeTimer=.25;let site=cargoJob?.site||cargoSites.filter(x=>x.group&&x.group.position.distanceTo(tar)<300).sort((a,b)=>a.group.position.distanceTo(tar)-b.group.position.distanceTo(tar))[0];industryPanel.style.display=site?'block':'none';if(site){const state=site.kind==='mine'?'Extracting and processing coal':site.kind==='power'?'Generating electricity · cooling steam':'Container cranes operating';industryPanel.textContent=site.name+'\n'+state+(cargoJob?.site===site?'\n'+(cargoJob.loading?'Loading':'Unloading')+' · '+Math.ceil(cargoJob.remaining)+' s':site.active?'\nCargo transfer in progress':'\nTerminal operational');}}
}
function completeCargoJob(dt){
  if(!cargoJob)return;
  const job=cargoJob;
  if(crashed||rescueJob||cargoType!==job.site.type||routeChoice!==job.site.route||bt<0||Math.abs(bt-job.site.u*bl)>25){cargoJob=null;$('status').textContent='Cargo transfer cancelled';return;}
  stop();job.remaining-=dt;
  if(job.remaining>0){$('status').textContent=(job.loading?'Loading':'Unloading')+' at '+job.site.name+' · '+Math.ceil(job.remaining)+' s';return;}
  cargoLoaded=job.loading;cargoJob=null;for(const m of cargoMeshes)if(m.userData.cargoPayload)m.visible=cargoLoaded;
  if(!cargoLoaded){money+=1200;careerXP+=100;cargoTrips++;saveCareer();}
  $('status').textContent=cargoLoaded?'Cargo loaded — deliver to '+job.destination.name:'Delivery complete +$1200';
}
function emergencyCabNotice(){
  if(collisionNotice||crashed){return {title:crashed?'TRAIN WRECKED':'COLLISION',meters:null,hazardMeters:null,signalMeters:null,point:null,urgent:true,canRespond:false,detail:(collisionNotice?'Impact '+collisionNotice.speed+' km/h · ':'')+(crashed?'Train disabled — request rescue.':'Condition '+health+'% · assess damage.')};}
  const loc=signalPosition(playerSignalOwner),journey=loc?signalJourney(playerSignalOwner):[];
  const blockedBy=owner=>journey.find(j=>isProtectedBy(j.block,owner)||[j.block,...j.block.conflicts].some(b=>b.occupants.has(owner)));
  let primary=null;
  for(const e of incidentList()){const where=incidentTrack(e),hazardMeters=incidentDistance(e,loc);const protecting=blockedBy(e),meters=Math.min(hazardMeters,protecting?.dist??Infinity),relevant=meters<1100;
    if(primary?.urgent&&(!relevant||primary.meters<=meters))continue;primary={title:(e.major?'MAJOR · ':'')+e.kind,meters:relevant?meters:null,hazardMeters:Number.isFinite(hazardMeters)&&hazardMeters<1100?hazardMeters:null,signalMeters:protecting?.dist??null,point:e.g.position,urgent:relevant,canRespond:canRespondToIncident(e)&&e.remaining<=0,detail:e.rescueOperation?.manualWorksite?'Your worksite is protected — resume with R.':e.remaining>0?(e.automatic?'Recovery crew en route':'Crew clearing track')+' · '+Math.ceil(e.remaining)+' s':relevant?'Stop at the protecting red signal. Press R when stopped.':'Network emergency · '+routeTrackName(where)};
  }
  for(const b of bots){if(!b.wrecked)continue;const signal=blockedBy(b),other=signalPosition(b);let meters=Infinity;if(other&&loc&&other.track===loc.track){meters=loc.dir*(other.q-loc.q);if(loc.track.loop)meters=((meters%loc.track.len)+loc.track.len)%loc.track.len;}const hazardMeters=meters;if(signal)meters=Math.min(meters,signal.dist);if(meters>1100||primary?.urgent&&primary.meters<=meters)continue;primary={title:'Train wreck ahead',meters,hazardMeters:Number.isFinite(hazardMeters)&&hazardMeters<1100?hazardMeters:null,signalMeters:signal?.dist??null,point:b.cars[0].position,urgent:true,canRespond:v<=.25&&b.cars[0].position.distanceTo(cars[0].position)<55&&!b.recovery,detail:b.recovery>0?'Recovery underway · '+Math.ceil(b.recovery)+' s':'Stop at red · recovery crew will clear the route.'};}
  return primary;
}
function initCabWarnings(){
  cabWarning=document.createElement('div');cabWarning.className='cabIncident';cabWarning.style.display='none';
  const label=document.createElement('div');label.className='cabIncidentLabel';label.textContent='RAIL CONTROL / EMERGENCY';
  cabTitle=document.createElement('div');cabTitle.className='cabIncidentTitle';cabTitle.setAttribute('aria-live','polite');cabDetail=document.createElement('div');cabDetail.className='cabIncidentDetail';
  cabAction=document.createElement('button');cabAction.textContent='Respond (R)';cabAction.onclick=()=>respond();cabWarning.append(label,cabTitle,cabDetail,cabAction);document.body.append(cabWarning);
  cabMarker=document.createElement('div');cabMarker.className='cabIncidentMarker';cabMarker.style.display='none';document.body.append(cabMarker);
}
function updateCabWarning(){
  if(!cabWarning)return;const fpv=!aircraftMode&&!activeWorksite&&(view===1||cars[0].position.y< -2);
  const notice=fpv&&taskPanel.style.display!=='block'?emergencyCabNotice():null;
  cabWarning.style.display=notice?'block':'none';cabMarker.style.display='none';if(!notice)return;
  cabWarning.className='cabIncident'+(notice.urgent?' cabIncidentUrgent':'');
  if(cabTitle.textContent!==notice.title)cabTitle.textContent=notice.title;
  const ranges=[];if(notice.hazardMeters!==null)ranges.push(Math.ceil(notice.hazardMeters)+' m to incident');if(notice.urgent&&notice.signalMeters!==null&&notice.signalMeters<1100)ranges.push('Protecting signal '+Math.ceil(notice.signalMeters)+' m');const range=ranges.length?ranges.join(' · ')+' · ':'';
  cabDetail.textContent=range+notice.detail;cabAction.style.display=notice.canRespond?'inline-block':'none';
  if(!notice.urgent||!notice.point||notice.meters>700||quality==='Performance')return;
  camera.updateMatrixWorld(true);industryProbe.copy(notice.point);industryProbe.y+=3.7;industryProbe.project(camera);
  if(industryProbe.z< -1||industryProbe.z>1||Math.abs(industryProbe.x)>.91||Math.abs(industryProbe.y)>.91)return;
  const x=(industryProbe.x*.5+.5)*innerWidth,y=(.5-industryProbe.y*.5)*innerHeight;
  if(x<innerWidth*.22||x>innerWidth*.78||y<innerHeight*.36||y>innerHeight*.89)return;
  cabMarker.style.display='block';cabMarker.style.left=x+'px';cabMarker.style.top=y+'px';cabMarker.textContent=notice.hazardMeters!==null?'⚠ '+Math.ceil(notice.hazardMeters)+' m':'⚠ INCIDENT';
}

// V52 crash effects: bounded particle bursts, crumpled panels and persistent smoke.
// All visual randomness is independent of dispatch and train spawning.
let crashBursts=[],crashSmoke=[],crashOverlays=[],crashSequence=0,crashTexture=null,collisionNotice=null,signalViolations=0;
const crashPoseDummy=new T.Object3D();
function crashRand(){return visualRng(0x5931a2+ ++crashSequence*7919);}
function crashSmokeTexture(){
 if(crashTexture)return crashTexture;
 const size=48,data=new Uint8Array(size*size*4);
 for(let i=0;i<size*size;i++){const x=(i%size+.5-size/2)/(size/2),y=(Math.floor(i/size)+.5-size/2)/(size/2),r=Math.hypot(x,y);data[i*4]=data[i*4+1]=data[i*4+2]=255;data[i*4+3]=Math.round(255*Math.max(0,1-r)**1.6);}
 crashTexture=new T.DataTexture(data,size,size,T.RGBAFormat);crashTexture.needsUpdate=true;return crashTexture;
}
function removeCrashBurst(b){scene.remove(b.mesh);b.mesh.geometry.dispose();b.mesh.material.dispose();b.mesh.dispose();scene.remove(b.light);}
function crashBurst(point,speed){
 while(crashBursts.length>=8)removeCrashBurst(crashBursts.shift());
 const rand=crashRand(),n=Math.min(65,Math.max(22,Math.round(speed*1.9))),mesh=new T.InstancedMesh(new T.BoxGeometry(.12,.12,.38),new T.MeshBasicMaterial({color:0xffffff}),n),particles=[];
 const col=new T.Color();mesh.frustumCulled=false;scene.add(mesh);
 for(let i=0;i<n;i++){const a=rand()*Math.PI*2,vel=4+rand()*Math.min(18,speed*.65+4);particles.push({p:point.clone().add(new T.Vector3((rand()-.5)*1.6,.8+rand()*1.1,(rand()-.5)*1.6)),vel:new T.Vector3(Math.cos(a)*vel,2+rand()*9,Math.sin(a)*vel),life:.32+rand()*1.3,max:1.65,scale:.75+rand()*.9});col.setHSL(.06+rand()*.09,1,.51+rand()*.37);mesh.setColorAt(i,col);}
 const lightFx=new T.PointLight(0xff9e43,Math.min(95,30+speed*2),24,2);lightFx.position.copy(point);lightFx.position.y+=1.5;scene.add(lightFx);
 crashBursts.push({mesh,particles,light:lightFx,age:0,originY:point.y});
}
function attachCrashSmoke(car,owner,severity=1){
 const previous=crashSmoke.find(x=>x.car===car);if(previous){if(severity>=1){previous.duration=Infinity;previous.severity=1;}return;}
 const rand=crashRand(),puffs=[],duration=owner===playerSignalOwner&&severity<1?14:Infinity,n=severity<1?6:10;
 for(let i=0;i<n;i++){const sprite=new T.Sprite(new T.SpriteMaterial({map:crashSmokeTexture(),color:0x58595c,transparent:true,opacity:0,depthWrite:false}));sprite.visible=false;scene.add(sprite);puffs.push({sprite,offset:i/n,side:(rand()-.5)*1.5});}
 crashSmoke.push({car,owner,severity,puffs,age:0,duration});
}
function clearCrashSmoke(owner){for(let i=crashSmoke.length-1;i>=0;i--){const x=crashSmoke[i];if(x.owner!==owner)continue;for(const p of x.puffs){scene.remove(p.sprite);p.sprite.material.dispose();}crashSmoke.splice(i,1);}}
function removeCrashOverlay(g){g.removeFromParent();g.traverse(m=>{if(m.isMesh)m.geometry.dispose();});}
function markCrashCar(car,owner,severe=false,front=1){
 if(crashOverlays.some(x=>x.car===car&&x.severe===severe&&x.front===front))return;
 const rand=crashRand(),g=new T.Group();car.add(g);const z=front*4.76;
 // Jagged dark impact surface, torn steel plates and fractured windscreen.
 const scorch=new T.Mesh(new T.BoxGeometry(2.15,.9,.07),mat(0x33383b));scorch.position.set(0,1.55,z+front*.06);scorch.rotation.z=(rand()-.5)*.17;g.add(scorch);
 for(let i=0;i<(severe?6:3);i++){const panel=box(g,(rand()-.5)*1.75,.75+rand()*1.7,z+front*(.12+rand()*.4),.36+rand()*.55,.14+rand()*.55,.13+rand()*.3,[0x676e72,0x292e33,0x9aa0a1][i%3]);panel.rotation.set((rand()-.5)*1.4,(rand()-.5)*1.1,(rand()-.5)*1.8);}
 for(const x of [-1.37,1.37]){const scrape=box(g,x,1.25,front*3.45,.08,.18,2.5,0x3e4246);scrape.rotation.x=(rand()-.5)*.2;}
 if(severe){const coupler=box(g,0,.65,z+front*.4,.75,.28,1.05,0x343b40);coupler.rotation.y=.55*front;}
 crashOverlays.push({car,owner,g,severe,front});
}
function clearCrashOverlays(owner){for(let i=crashOverlays.length-1;i>=0;i--){const x=crashOverlays[i];if(x.owner!==owner)continue;removeCrashOverlay(x.g);crashOverlays.splice(i,1);}}
function addWreckDebris(list,owner){
 const rand=crashRand(),debris=[];
 for(const car of list){const p=car.position.clone(),yaw=car.rotation.y;
   car.rotation.z=(rand()-.5)*.88;car.rotation.x=(rand()-.5)*.24;car.rotation.y+=(rand()-.5)*.58;car.position.y=p.y+.1+rand()*.15;
   car.traverse(m=>{if(!m.isMesh)return;if(owner===playerSignalOwner&&!originalPaint.has(m))originalPaint.set(m,m.material);if(rand()<.34)m.material=mat(0x555457);});
   markCrashCar(car,owner,true,1);markCrashCar(car,owner,true,-1);
   for(let j=0;j<10;j++){const side=(rand()-.5)*7,along=(rand()-.5)*9,wx=p.x+Math.cos(yaw)*side+Math.sin(yaw)*along,wz=p.z-Math.sin(yaw)*side+Math.cos(yaw)*along,m=box(scene,wx,p.y+.17+rand()*.22,wz,.28+rand()*.8,.10+rand()*.24,.35+rand()*.95,[0x444c51,0x777a79,0x343537,0x8d633d][j%4]);m.rotation.set(rand()*.4,rand()*6.28,rand()*.5);wrecks.push(m);debris.push(m);if(owner===playerSignalOwner)playerDebris.push(m);}
   if(car===list[0]||car===list[list.length-1])attachCrashSmoke(car,owner,1);
 }
 return debris;
}
function updateCrashEffects(dt){
 for(let i=crashBursts.length-1;i>=0;i--){const b=crashBursts[i];b.age+=dt;b.light.intensity=Math.max(0,1-b.age/.27)*50;
   for(let j=0;j<b.particles.length;j++){const p=b.particles[j];p.life-=dt;if(p.life>0){p.vel.y-=9.8*dt;p.p.addScaledVector(p.vel,dt);if(p.p.y<b.originY+.12){p.p.y=b.originY+.12;p.vel.y=Math.abs(p.vel.y)*.22;p.vel.x*=.78;p.vel.z*=.78;}}crashPoseDummy.position.copy(p.p);crashPoseDummy.rotation.set(Math.atan2(p.vel.y,Math.hypot(p.vel.x,p.vel.z)),Math.atan2(p.vel.x,p.vel.z),0);crashPoseDummy.scale.setScalar(p.life>0?p.scale*Math.min(1,p.life*3):0);crashPoseDummy.updateMatrix();b.mesh.setMatrixAt(j,crashPoseDummy.matrix);}
   b.mesh.instanceMatrix.needsUpdate=true;if(b.particles.every(p=>p.life<=0)){removeCrashBurst(b);crashBursts.splice(i,1);}
 }
 for(let i=crashSmoke.length-1;i>=0;i--){const x=crashSmoke[i];x.age+=dt;if(x.age>x.duration||!x.car.parent){for(const p of x.puffs){scene.remove(p.sprite);p.sprite.material.dispose();}crashSmoke.splice(i,1);continue;}
   const base=x.car.position,near=base.distanceTo(camera.position)<500;
   for(const p of x.puffs){p.sprite.visible=near&&quality!=='Performance';if(!p.sprite.visible)continue;const u=(x.age/5+p.offset)%1;const rise=u*12*x.severity,s=1.4+u*6*x.severity;p.sprite.position.set(base.x+p.side+u*3,base.y+2.5+rise,base.z+Math.sin(p.offset*6.28+x.age*.28)*u*2);p.sprite.scale.set(s,s,1);p.sprite.material.opacity=(.4*x.severity)*Math.min(1,u*6)*(1-u);}
 }
 if(collisionNotice){collisionNotice.time-=dt;if(collisionNotice.time<=0)collisionNotice=null;}
}
function collisionPoint(a,b){return a.position.clone().lerp(b.position,.5);}
function playerCollisionPair(){for(const bot of [...bots,...rescueRailVehicles]){if(bot.finished)continue;for(const a of cars)for(const b of bot.cars)if(overlap(a.position,a.rotation.y,b.position,b.rotation.y))return {bot,a,b,point:collisionPoint(a,b)};}return null;}

// V53 route-aware incidents. Coordinates are metres on the signal track, not the local loop.
function routeTrackName(track){
 if(!track)return 'Rail network';
 if(track.loop)return track.id==='reverse'?'Local · reverse':'Local';
 const a=track.route;
 if(a===originalRoute)return 'Express';
 if(a===crossRoute)return 'Cross-country';
 if(a===regionalRoute)return 'Regional';
 if(a===internationalRoute)return 'International';
 if(a===coalRoute)return 'Coal mainline';
 if(a?.shed)return 'Central Depot';
 if(recyclingWorks&&a===recyclingWorks.a)return 'Recycling track';
 if(sidings.includes(a))return 'Passing siding';
 return 'Railway';
}
function incidentTrack(e){return e?.track|| (e?signalMain(!!e.lane):null);}
function incidentTravelDistance(track,from,to,dir=1){
 const delta=(to-from)*dir;
 return track.loop?((delta%track.len)+track.len)%track.len:delta;
}
function incidentDistance(e,loc=signalPosition(playerSignalOwner)){
 const track=incidentTrack(e);if(!loc||loc.track!==track)return Infinity;
 const delta=incidentTravelDistance(track,loc.q,e.at,loc.dir);return delta>=0?delta:Infinity;
}
function incidentSeparation(e,loc=signalPosition(playerSignalOwner)){
 const track=incidentTrack(e);if(!loc||loc.track!==track)return Infinity;
 const delta=Math.abs(loc.q-e.at);const wrapped=delta%track.len;return track.loop?Math.min(wrapped,track.len-wrapped):delta;
}
function incidentEligibleTrack(loc){
 return !!(loc&&(loc.track.loop||[originalRoute,crossRoute,regionalRoute,internationalRoute,coalRoute].includes(loc.track.route))&&loc.q>=0&&loc.q<loc.track.len&&!aircraftMode&&!turn&&!depotRide&&!playerSiding&&!rescueJob&&!crashed);
}
function incidentCandidates(loc,major=false){
 const radius=major?MAJOR_RADIUS:EMERGENCY_RADIUS,track=loc.track,dir=loc.dir,decel=trainSpec().brake*(weather==='Rain'&&!specialized()?.7:1);
 const safe=Math.max(40,v*v/(2*Math.max(.15,decel))+25),maxAhead=Math.max(major?2400:1300,safe+(major?1800:1450));
 const activeBots=bots.filter(b=>!b.finished).map(b=>({b,loc:signalPosition(b)})).filter(x=>x.loc?.track===track);
 const candidates=[];
 for(const block of track.blocks){
  if(block.junction||block.mergeGate||block.conflicts.size||block.end-block.start<(major?65:30))continue;
  // Place the obstruction well inside the protected block.
  const entry=dir>0?block.start:block.end,dist=incidentTravelDistance(track,loc.q,entry,dir);
  if(dist<safe||dist>maxAhead||block.occupants.size||block.reserved&&block.reserved!==playerSignalOwner)continue;
  const at=[.32+Math.random()*.36,.28,.72].map(u=>block.start+(block.end-block.start)*u).find(q=>{const [p]=track.sample(q);return Math.abs(p.y)<=1.5&&incidentFitsSite(p,radius)&&incidentPossessionSafe(p,radius);});if(at===undefined)continue;
  const [p]=track.sample(at);
  if(cars.some(c=>c.position.distanceTo(p)<40)||bots.some(b=>b.cars.some(c=>c.position.distanceTo(p)<27)))continue;
  let tooClose=false,between=0;
  for(const {b,loc:other} of activeBots){
   const botEntry=other.dir>0?block.start:block.end,delta=incidentTravelDistance(track,other.q,botEntry,other.dir);
   if(other.q>=block.start-12&&other.q<=block.end+12){tooClose=true;break;}
   const reach=b.speed*b.speed/(2*Math.max(.15,roleSpec(b.type).brake))+16;
   if(delta>=0&&delta<reach){tooClose=true;break;}
   const ahead=incidentTravelDistance(track,loc.q,other.q,dir);if(ahead>=0&&ahead<dist)between++;
  }
  if(tooClose)continue;
  candidates.push({track,at,dist,score:dist+Math.min(between,4)*115});
 }
 return candidates.sort((a,b)=>a.score-b.score);
}
function aircraftIncidentCandidate(major=false){
 const p=playerAircraft?.rig.root.position;if(!p)return null;if(major)return networkIncidentCandidate(true,p);const options=[];
 for(const track of [signalMain(false),signalMain(true),originalRoute.signalTrack,crossRoute.signalTrack,regionalRoute.signalTrack,internationalRoute.signalTrack,coalRoute.signalTrack]){
  for(const block of track.blocks){
   if(block.junction||block.mergeGate||block.conflicts.size||block.end-block.start<30||block.occupants.size||block.reserved)continue;
   const at=(block.start+block.end)/2,[point]=track.sample(at),dist=Math.hypot(point.x-p.x,point.z-p.z);
   if(dist<90||dist>2500||Math.abs(point.y)>1.5||!incidentFitsSite(point,EMERGENCY_RADIUS)||!incidentPossessionSafe(point)||cars.some(c=>c.position.distanceTo(point)<45)||bots.some(b=>b.cars.some(c=>c.position.distanceTo(point)<35)))continue;
   const unsafe=bots.some(b=>{const loc=signalPosition(b);if(!loc||loc.track!==track)return false;const d=incidentTravelDistance(track,loc.q,loc.dir>0?block.start:block.end,loc.dir);return d>=0&&d<b.speed*b.speed/(2*Math.max(.15,roleSpec(b.type).brake))+25;});
   if(!unsafe)options.push({track,at,score:dist});
  }
 }return options.sort((a,b)=>a.score-b.score)[0];
}
function createIncident(major=false){
 if(!incidentsEnabled)return false;
 const list=incidentList(),cap=major?MAX_MAJOR_INCIDENTS:MAX_ORDINARY_INCIDENTS;if(list.filter(e=>!!e.major===major).length>=cap){if(!major)incidentClock=5;return false;}
 const loc=signalPosition(playerSignalOwner),eligible=incidentEligibleTrack(loc);if(!major&&!aircraftMode&&!eligible){incidentClock=4;return false;}
 let chosen=aircraftMode?aircraftIncidentCandidate(major):eligible?incidentCandidates(loc,major)[0]:null;
 if(!chosen&&major)chosen=networkIncidentCandidate(true);if(!chosen){if(!major)incidentClock=3;return false;}
 const {track,at}=chosen,[p,t]=track.sample(at),types=major?['Major rockslide','Major freight derailment','Severe storm washout','Major lineside fire','Widespread signal outage']:['Fallen tree','Signal failure','Medical emergency','Track debris','Rockslide','Cargo spill','Damaged rail','Flood debris','Power failure','Engine fire','Lineside fire'];
 const kind=types[Math.floor(Math.random()*types.length)],g=new T.Group();scene.add(g);
 if(major)makeMajorScene(kind,g);else if(kind==='Fallen tree'){const log=box(g,0,.65,0,7,1,1,0x705035);log.rotation.y=.3;box(g,3,1,0,3,2,3,0x426e32);}
 else if(['Track debris','Rockslide','Cargo spill','Damaged rail','Flood debris'].includes(kind)){for(let i=0;i<(kind==='Rockslide'?9:6);i++){const x=(Math.random()-.5)*3,z=(Math.random()-.5)*5;if(kind==='Rockslide'){const m=new T.Mesh(new T.IcosahedronGeometry(.5+Math.random()*.4,0),mat(0x696662));m.position.set(x,.5,z);g.add(m);}else if(kind==='Damaged rail'){const m=box(g,x,.4,z,.22,.32,2.0,0x9eaaa8);m.rotation.y=Math.random()*2;}else box(g,x,.35,z,.82,.70,.82,kind==='Cargo spill'?0xa58750:kind==='Flood debris'?0x6e5038:0x777777);}}
 else if(['Engine fire','Lineside fire'].includes(kind)){const base=box(g,2,.6,0,2.1,1.2,3.2,0x3c4547);for(let i=0;i<8;i++){const m=new T.Mesh(new T.ConeGeometry(.35+Math.random()*.5,1.2+Math.random()*1.2,7),new T.MeshBasicMaterial({color:i%2?0xff9d32:0xf35a21}));m.position.set(1.2+Math.random()*1.6,1.3+Math.random()*.5,(Math.random()-.5)*2.5);g.add(m);m.userData.flame=true;m.userData.phase=i;}}
 else{box(g,2,1,0,.3,2,.3,0x444444);box(g,2,2.2,0,.6,.6,.6,0xff3322);}
 g.position.copy(p);g.rotation.y=Math.atan2(t.x,t.z);
 const e={id:++incidentSequence,kind,track,lane:track.id==='reverse',at,g,major,remaining:0,age:0,nearAge:0,automatic:false};
 incidentRegistry.push(e);if(!emergency)emergency=e;if(major)majorLaunched++;else incidentClock=ordinaryInterval();
 chooseIncidentFocus();updatePlayerClaim(e,0);refreshEmergencyProtection();incidentBoardSignature='';
 $('status').textContent=(major?'MAJOR INCIDENT ALERT: ':'Rail control: ')+kind+' reported on '+routeTrackName(track);
 return true;
}
function dispatchIncidentCrew(e,seconds=8){
 if(!e||e.remaining>0)return;
 e.remaining=seconds;e.automatic=true;startRescueOperation('incident',e,true);if(taskIncident===e){taskPanel.style.display='none';taskIncident=null;taskWork=null;}
 $('status').textContent='Rail control: recovery crew dispatched to '+routeTrackName(incidentTrack(e));
}
function removeIncident(e){
 if(!e)return;
 scene.remove(e.g);e.g.traverse(m=>{if(m.isMesh)m.geometry.dispose();});
 if(taskIncident===e){taskPanel.style.display='none';taskIncident=null;taskWork=null;}
 const index=incidentRegistry.indexOf(e);if(index>=0)incidentRegistry.splice(index,1);if(incidentFocus===e)incidentFocus=null;if(emergency===e){emergency=null;chooseIncidentFocus(true);}incidentBoardSignature='';
}
function canRespondToIncident(e){
 if(!activeIncident(e)||e.remaining>0||v>.25||crashed||rescueJob)return false;
 const loc=signalPosition(playerSignalOwner);if(!loc||depotRide||turn||aircraftMode)return false;
 const range=cars[0].position.distanceTo(e.g.position),red=signalRed(playerSignalOwner);if(red&&red.dist<=24&&isProtectedBy(red.block,e)&&range<=(e.major?550:410))return true;
 return loc.track===incidentTrack(e)&&(incidentSeparation(e,loc)<45||incidentDistance(e,loc)<=(e.major?350:250))&&range<=(e.major?470:360);
}
function updateRouteIncident(dt){
 const loc=signalPosition(playerSignalOwner),eligible=incidentEligibleTrack(loc),track=eligible?loc.track:null;
 if(track&&lastIncidentTrack!==track){lastIncidentTrack=track;incidentClock=Math.min(incidentClock,8);}
 if(incidentsEnabled){
  activeIncidentSeconds+=dt;while(activeIncidentSeconds+1e-7>=nextMajorAt){majorPending++;nextMajorAt+=MAJOR_INTERVAL;}
  if(eligible||aircraftMode){incidentClock-=dt;if(incidentClock<=0)createIncident(false);}
  if(majorPending>0){majorRetry-=dt;if(majorRetry<=0){if(createIncident(true)){majorPending--;majorRetry=majorPending?3:0;}else majorRetry=4;}}
 }
 chooseIncidentFocus();
 for(const e of [...incidentList()]){
  e.age+=dt;const claimed=updatePlayerClaim(e,dt);
  for(const m of e.g.children)if(m.userData.flame){const u=e.age*12+m.userData.phase,h=m.userData.heat??1;m.scale.set((.83+.15*Math.sin(u))*h,(1+.22*Math.sin(u*1.31))*h,(.9+.1*Math.cos(u))*h);m.visible=h>0;}
  const dist=aircraftMode?Math.hypot(e.g.position.x-playerAircraft.rig.root.position.x,e.g.position.z-playerAircraft.rig.root.position.z):incidentDistance(e,loc),near=aircraftMode?dist<350:incidentSeparation(e,loc)<350;e.nearAge=(e.nearAge||0)+(near?dt:0);
  if(e.remaining<=0&&(!incidentsEnabled||!claimed&&((e.nearAge>=(e.major?75:42)||e.age>=(e.major?145:85))&&taskIncident!==e||e.age>=320)))dispatchIncidentCrew(e,e.major?18:8);
  if(e.remaining>0&&!e.rescueOperation)startRescueOperation('incident',e,!!e.automatic);
  // Every incident, not just the selected one, remains a physical player hazard.
  if(v>1&&loc?.track===incidentTrack(e)&&debrisIncident(e)&&e.g.children.some(m=>m.isMesh)){
   const span=e.major?15:5.5;if(dist<=span+v*dt||incidentSeparation(e,loc)<span)impact(v,e.g.position);
  }
 }
 const e=chooseIncidentFocus();
 if(!e)emergencyPanel.textContent=incidentsEnabled?'Rail control: all clear | Responses '+rescues:'Route emergencies disabled | Responses '+rescues;
 else{const dist=aircraftMode?Math.hypot(e.g.position.x-playerAircraft.rig.root.position.x,e.g.position.z-playerAircraft.rig.root.position.z):incidentDistance(e,loc),same=loc?.track===incidentTrack(e);emergencyPanel.textContent=(e.major?'🚨 MAJOR · ':'⚠ ')+e.kind+' | '+routeTrackName(incidentTrack(e))+(Number.isFinite(dist)?' · '+Math.round(dist)+(aircraftMode?' m away':' m ahead'):same?' · behind train':' · other route')+(e.rescueOperation?.manualWorksite?' | YOUR WORKSITE · signals held red':e.remaining>0?' | '+(e.automatic?'Recovery crew: ':'Crew: ')+Math.ceil(e.remaining)+' s':(e.playerClaim?' | RESERVED FOR YOU · ':' | ')+(aircraftMode?'Approach incident and press R':'Stop at red and press R'));}
 updateIncidentBoard();
}

// V53 railway map: geographic network overview and uncluttered, train-centred detail.
const MAP_W=300,MAP_H=236,MAP_DPR=2;
let mapCard=null,mapTitle=null,mapLegend=null,mapRouteKey=null,mapZoomText=null,mapLocalButton=null,mapNetworkButton=null,mapZoomControls=null,mapIncidentStatus=null,mapTrafficButton=null,mapShowNetworkTraffic=false,mapPaths=[],mapStops=[],mapBounds=null,mapTransform=null,mapZoom=1,mapLabels=[],mapMarkerBoxes=[];
const MAP_SPANS=[1600,1000,600],MAP_PALETTE=['#83a9bd','#f2c56b','#64c6cc','#80c592','#bba5f3','#e69b5e','#4ce6a2'];
function mapPoint(p){return mapTransform?[mapTransform.x+(p.x-mapTransform.cx)*mapTransform.scale,mapTransform.y+(p.z-mapTransform.cz)*mapTransform.scale]:[0,0];}
function buildMapGeometry(){
 const path=(name,color,tracks,len,get,kind='line')=>({name,color,tracks,kind,points:Array.from({length:Math.max(35,Math.min(650,Math.ceil(len/13)))+1},(_,i,arr)=>get(i/(Math.max(35,Math.min(650,Math.ceil(len/13))))))});
 mapPaths=[path('Local',MAP_PALETTE[0],[signalMain(false),signalMain(true)],length,u=>pose(u*length)[0]),path('Local',MAP_PALETTE[0],[signalMain(true)],length,u=>reversePose(u*length)[0],'parallel')];
 for(const [i,a] of [originalRoute,crossRoute,regionalRoute,internationalRoute,coalRoute].entries())mapPaths.push(path(['Express','Cross-country','Regional','International','Coal mainline'][i],MAP_PALETTE[i+1],[a.signalTrack],a.len,u=>a.path.getPointAt(u)));
 for(const a of sidings){const recycling=recyclingWorks?.a===a;mapPaths.push(path(recycling?'Recycling track':'Siding',recycling?MAP_PALETTE[6]:'#53717c',[a.signalTrack],a.len,u=>a.path.getPointAt(u),recycling?'recycling':'minor'));}
 for(const a of depotTracks)mapPaths.push(path('Depot','#71c6e6',[a.signalTrack],a.len,u=>a.path.getPointAt(u),'minor'));
 for(const a of approach)mapPaths.push(path('Turntable','#58717b',[],a.getLength(),u=>a.getPointAt(u),'minor'));
 mapStops=stations.map(st=>({name:st.name,p:pose(st.d)[0],tracks:[signalMain(false),signalMain(true)],q:st.d,kind:'station',source:st}));
 for(const [a,list] of [[regionalRoute,regionalStops],[internationalRoute,internationalStops]])for(const st of list)mapStops.push({name:st.name,p:a.path.getPointAt(st.u),tracks:[a.signalTrack],q:st.u*a.len,kind:'station',source:st});
 for(const site of cargoSites){const a=site.route===5?coalRoute:internationalRoute;mapStops.push({name:site.name,p:a.path.getPointAt(site.u),tracks:[a.signalTrack],q:site.u*a.len,kind:'cargo',source:site});}
 mapStops.push({name:'Central Depot',p:dp.clone(),tracks:depotTracks.map(a=>a.signalTrack),kind:'depot'});if(recyclingWorks)mapStops.push({name:'Rail Recycling Works',p:recyclingWorks.p.clone(),tracks:[recyclingWorks.a.signalTrack,signalMain(false)],q:recyclingWorks.q,kind:'cargo',source:recyclingWorks});
 const pts=mapPaths.flatMap(p=>p.points);mapBounds={minX:Math.min(...pts.map(p=>p.x)),maxX:Math.max(...pts.map(p=>p.x)),minZ:Math.min(...pts.map(p=>p.z)),maxZ:Math.max(...pts.map(p=>p.z))};
}
function mapFit(){
 if(!mapBounds)buildMapGeometry();
 if(localMap){const p=activeWorksite?activeWorksite.rig.g.position:aircraftMode?playerAircraft.rig.root.position:(reverseGear?cars[cars.length-1]:cars[0]).position;mapTransform={cx:p.x,cz:p.z,x:MAP_W/2,y:MAP_H/2,scale:(MAP_W-24)/MAP_SPANS[mapZoom]};}
 else{const b=mapBounds;mapTransform={cx:(b.minX+b.maxX)/2,cz:(b.minZ+b.maxZ)/2,x:MAP_W/2,y:MAP_H/2,scale:Math.min((MAP_W-30)/Math.max(1,b.maxX-b.minX),(MAP_H-30)/Math.max(1,b.maxZ-b.minZ))};}
}
function mapVisible(x,y,pad=8){return x>=pad&&x<=MAP_W-pad&&y>=pad&&y<=MAP_H-pad;}
function mapReserve(x,y,w,h){mapMarkerBoxes.push({x:x-w/2,y:y-h/2,w,h});}
function mapLabel(text,x,y,color='#eaf2f5',priority=0){
 if(!mapVisible(x,y,6))return;mapLabels.push({text,x,y,color,priority});
}
function drawMapLabels(){
 const occupied=[...mapMarkerBoxes];ctx.font='600 12px system-ui';ctx.textAlign='left';ctx.textBaseline='middle';
 for(const l of mapLabels.sort((a,b)=>b.priority-a.priority)){
  const text=l.text.length>25?l.text.slice(0,23)+'…':l.text,w=Math.ceil(ctx.measureText(text).width)+9,h=16;
  for(const [x,y] of [[l.x+9,l.y-8],[l.x-w-9,l.y-8],[l.x-w/2,l.y-24],[l.x-w/2,l.y+9]]){
   if(x<3||x+w>MAP_W-3||y<3||y+h>MAP_H-3||occupied.some(b=>x<b.x+b.w&&x+w>b.x&&y<b.y+b.h&&y+h>b.y))continue;
   ctx.fillStyle='#11242df0';ctx.fillRect(x,y,w,h);ctx.fillStyle=l.color;ctx.fillText(text,x+4,y+h/2+.5);occupied.push({x,y,w,h});break;
  }
 }
}
function mapLine(line,active){
 if(!localMap&&line.kind==='minor')return;if(!localMap&&line.kind==='parallel')return;
 ctx.beginPath();for(let i=0;i<line.points.length;i++){const [x,y]=mapPoint(line.points[i]);if(i)ctx.lineTo(x,y);else ctx.moveTo(x,y);}
 ctx.lineCap='round';ctx.lineJoin='round';
 if(line.kind==='minor'){ctx.strokeStyle=active?'#a4e6f2':'#344e5b';ctx.lineWidth=active?2.8:1.1;}
 else{ctx.strokeStyle=active?line.color:localMap?line.color+'77':line.color;ctx.lineWidth=active?(localMap?4:3.5):(localMap?2:2.1);}
 ctx.stroke();
}
function mapStationSymbol(stop,x,y,preferred){
 const size=preferred?8:5.5;ctx.fillStyle=stop.kind==='cargo'?'#e4a367':stop.kind==='depot'?'#73d7f4':'#ecf3f5';ctx.strokeStyle='#152934';ctx.lineWidth=1.5;
 if(stop.kind==='cargo'){ctx.beginPath();ctx.moveTo(x,y-size);ctx.lineTo(x+size,y);ctx.lineTo(x,y+size);ctx.lineTo(x-size,y);ctx.closePath();ctx.fill();ctx.stroke();}
 else{ctx.fillRect(x-size/2,y-size/2,size,size);ctx.strokeRect(x-size/2,y-size/2,size,size);}
 mapReserve(x,y,size+4,size+4);
}
function mapTrainMarker(g,color,player=false,dir=1,stopped=false){
 const [x,y]=mapPoint(g.position);if(!mapVisible(x,y,7))return false;
 const yaw=g.rotation.y,dx=Math.sin(yaw)*dir,dy=Math.cos(yaw)*dir,px=-dy,py=dx;
 if(player){ctx.beginPath();ctx.moveTo(x+dx*10,y+dy*10);ctx.lineTo(x-dx*5+px*5.6,y-dy*5+py*5.6);ctx.lineTo(x-dx*2,y-dy*2);ctx.lineTo(x-dx*5-px*5.6,y-dy*5-py*5.6);ctx.closePath();ctx.fillStyle='#5ee6ff';ctx.strokeStyle='#f4fdff';ctx.lineWidth=1.4;ctx.fill();ctx.stroke();mapReserve(x,y,19,19);}
 else{ctx.beginPath();ctx.moveTo(x-dx*4,y-dy*4);ctx.lineTo(x+dx*4,y+dy*4);ctx.strokeStyle='#0e202a';ctx.lineWidth=5.6;ctx.lineCap='round';ctx.stroke();ctx.strokeStyle=color;ctx.lineWidth=stopped?2.1:3.4;ctx.stroke();mapReserve(x,y,10,10);}
 return true;
}
function mapHazard(point,label='Incident'){
 let [x,y]=mapPoint(point);if(!mapVisible(x,y,10))return false;
 if(!localMap){const [px,py]=mapPoint((reverseGear?cars[cars.length-1]:cars[0]).position);if(Math.hypot(x-px,y-py)<18){const ox=x,oy=y;x=Math.max(12,Math.min(MAP_W-12,x+(x>MAP_W/2?-21:21)));y=Math.max(12,Math.min(MAP_H-12,y+(y>MAP_H/2?-8:8)));ctx.beginPath();ctx.moveTo(ox,oy);ctx.lineTo(x,y);ctx.strokeStyle='#ed6151';ctx.lineWidth=1.3;ctx.stroke();}}
 ctx.beginPath();ctx.moveTo(x,y-9);ctx.lineTo(x+9,y);ctx.lineTo(x,y+9);ctx.lineTo(x-9,y);ctx.closePath();ctx.fillStyle='#ed6151';ctx.strokeStyle='#ffd6c8';ctx.lineWidth=1.3;ctx.fill();ctx.stroke();ctx.fillStyle='#fff';ctx.font='bold 12px system-ui';ctx.textAlign='center';ctx.textBaseline='middle';ctx.fillText('!',x,y+.5);mapReserve(x,y,21,21);mapLabel(label,x,y,'#ffc5ba',10);return true;
}
function mapSignal(j){
 if(!j)return;const [x,y]=mapPoint(j.block.p);if(!mapVisible(x,y,9))return;const allowed=isEmergencyProtected(j.block)&&!signalConflict(j.block,playerSignalOwner),red=allowed||!!signalConflict(j.block,playerSignalOwner);
 ctx.fillStyle='#09151c';ctx.fillRect(x-4.5,y-7,9,14);ctx.strokeStyle='#b7ced7';ctx.lineWidth=1;ctx.strokeRect(x-4.5,y-7,9,14);
 ctx.fillStyle=red?'#ff6559':'#244739';ctx.beginPath();ctx.arc(x,y-3.2,2.7,0,Math.PI*2);ctx.fill();
 ctx.fillStyle=red?'#5b2528':'#70f6a0';ctx.beginPath();ctx.arc(x,y+3.2,2.7,0,Math.PI*2);ctx.fill();
 mapReserve(x,y,12,18);mapLabel(allowed?'RED · RESCUE':red?'RED':'GREEN',x,y,red?'#ffaf9d':'#b7fbd0',7);
}
function preferredMapStop(loc){
 if(!loc||SERVICE_MODELS.includes(playerModel))return null;if(recyclingWorks&&(salvageCargo.length||recyclingSidingRequested||onRecyclingTrack()))return mapStops.find(x=>x.source===recyclingWorks);
 if(cargoType!=='Passenger'){const site=cargoSites.filter(a=>a.type===cargoType)[cargoLoaded?1:0];return mapStops.find(x=>x.source===site);}
 if(loc.track.loop){if(careerNetwork===4||sw&&routeChoice===4){const target=internationalStops.find(st=>!st.served)||internationalStops[0];return mapStops.find(x=>x.source===target);}if(sw&&routeChoice===3){const target=regionalStops.find(st=>!st.served)||regionalStops[0];return mapStops.find(x=>x.source===target);}return mapStops.find(x=>x.source===stations[next]);}
 const onRoute=mapStops.filter(x=>x.kind==='station'&&x.tracks.includes(loc.track)&&Number.isFinite(x.q)&&incidentTravelDistance(loc.track,loc.q,x.q,loc.dir)>=0);return onRoute.sort((a,b)=>incidentTravelDistance(loc.track,loc.q,a.q,loc.dir)-incidentTravelDistance(loc.track,loc.q,b.q,loc.dir))[0]||mapStops.find(x=>x.kind==='depot'&&x.tracks.includes(loc.track));
}
function drawMap(){
 trafficPanel.textContent='RAIL CONTROL | '+bots.length+'/'+MAX_AI+' AI trains · '+branchServiceQueue.length+' queued\n'+allRoles.map(type=>type+': '+bots.filter(b=>b.type===type).length).join(' | ')+'\nStopped: '+bots.filter(b=>b.speed<.25).length+' · Cleared: '+trafficRecoveries+'\nAI wait limit: '+AI_WAIT_CLEAR_SECONDS+' s'+(bots.some(b=>b.stalled>0)?' · Longest wait '+Math.min(AI_WAIT_CLEAR_SECONDS,Math.floor(Math.max(0,...bots.map(b=>b.stalled||0))))+' s':'');
 if(!ctx)return;
 mapFit();mapLabels=[];mapMarkerBoxes=[];mapReserve(49,MAP_H-15,94,29);mapReserve(MAP_W-13,17,22,32);ctx.setTransform(MAP_DPR,0,0,MAP_DPR,0,0);ctx.clearRect(0,0,MAP_W,MAP_H);ctx.fillStyle='#102730';ctx.fillRect(0,0,MAP_W,MAP_H);
 const loc=signalPosition(playerSignalOwner),active=loc?.track;
 // A restrained grid and scale provide orientation without adding marker clutter.
 const gridMetres=localMap?(mapZoom===2?100:200):1000,spacing=gridMetres*mapTransform.scale;
 ctx.strokeStyle='#263c46';ctx.lineWidth=.6;ctx.beginPath();if(spacing>6){for(let x=((mapTransform.x-mapTransform.cx*mapTransform.scale)%spacing+spacing)%spacing;x<MAP_W;x+=spacing){ctx.moveTo(x,0);ctx.lineTo(x,MAP_H);}for(let y=((mapTransform.y-mapTransform.cz*mapTransform.scale)%spacing+spacing)%spacing;y<MAP_H;y+=spacing){ctx.moveTo(0,y);ctx.lineTo(MAP_W,y);}}ctx.stroke();
 const highlighted=line=>line.tracks.includes(active)||(recyclingSidingRequested&&line.kind==='recycling');for(const line of mapPaths.filter(p=>!highlighted(p)))mapLine(line,false);for(const line of mapPaths.filter(highlighted))mapLine(line,true);
 drawEmergencyPossessions();if(airCargoPad){const [x,y]=mapPoint(airCargoPad.point);if(mapVisible(x,y,8)){ctx.fillStyle='#ffd36c';ctx.fillRect(x-4,y-4,8,8);mapLabel('Air cargo receiving',x,y,'#ffd36c',8);}}if(airManualMission?.cargo){const p=airCargoTarget(airManualMission);if(p){const [x,y]=mapPoint(p);if(mapVisible(x,y,8)){ctx.fillStyle='#ffcf65';ctx.beginPath();ctx.arc(x,y,5,0,Math.PI*2);ctx.fill();mapLabel(airManualMission.cargo.stage==='pickup'?'Debris basket':'Air cargo delivery',x,y,'#ffcf65',10);}}}if(roadGarage){const [x,y]=mapPoint(roadGarage.point);if(mapVisible(x,y,8)){ctx.fillStyle='#76e4bb';ctx.fillRect(x-4,y-4,8,8);mapLabel('Road rescue garage',x,y,'#76e4bb',7);}}if(activeWorksite?.roadRecovery||activeWorksite?.roadFreeDrive&&activeWorksite.chosen){const [x,y]=mapPoint(activeWorksite.target);if(mapVisible(x,y,8)){ctx.fillStyle='#ffcc66';ctx.beginPath();ctx.arc(x,y,5,0,Math.PI*2);ctx.fill();mapLabel('Road rescue target',x,y,'#ffcc66',10);}}if(activeWorksite?.roadFreeDrive){const [x,y]=mapPoint(activeWorksite.dock);if(mapVisible(x,y,8)){ctx.fillStyle='#69e7a3';ctx.beginPath();ctx.arc(x,y,4,0,Math.PI*2);ctx.fill();mapLabel('Train return',x,y,'#69e7a3',8);}}if(serviceActive()){const target=serviceTarget();if(target){const [x,y]=mapPoint(target.point);if(mapVisible(x,y,8)){ctx.fillStyle='#69e2df';ctx.strokeStyle='#e7ffff';ctx.lineWidth=1.2;ctx.fillRect(x-4.5,y-4.5,9,9);ctx.strokeRect(x-4.5,y-4.5,9,9);mapLabel(target.label,x,y,'#a4f5ef',10);}}}const preferred=preferredMapStop(loc);
 for(const st of mapStops){const [x,y]=mapPoint(st.p);if(!mapVisible(x,y,9))continue;mapStationSymbol(st,x,y,st===preferred);if(st===preferred)mapLabel(st.name,x,y,'#f4f7fa',9);else if(localMap||st.kind==='cargo'||st.kind==='depot'||st.tracks.includes(active))mapLabel(st.name,x,y,st.kind==='cargo'?'#efc49c':'#c7d7de',st.kind==='depot'?4:2);}
 // Only the nearby view contains AI vehicles, rendered as oriented train bars, not dots.
 if(localMap||mapShowNetworkTraffic){const visible=[];for(const bot of bots){if(bot.finished||bot.wrecked)continue;const [x,y]=mapPoint(bot.cars[0].position);if(!mapVisible(x,y,7))continue;visible.push({bot,x,y,same:signalPosition(bot)?.track===active});}visible.sort((a,b)=>Number(b.same)-Number(a.same)||a.bot.cars[0].position.distanceTo(cars[0].position)-b.bot.cars[0].position.distanceTo(cars[0].position));const placed=[];for(const item of visible){if(placed.some(p=>(p.x-item.x)**2+(p.y-item.y)**2<8**2))continue;mapTrainMarker(item.bot.cars[0],item.same?'#ffc478':'#829aa7',false,1,item.bot.speed<.35);placed.push(item);}}
 if(localMap)mapSignal(signalInfo?.first);else if(signalInfo?.first&&signalInfo.first.dist<220)mapSignal(signalInfo.first);
 for(const bot of bots)if(bot.wrecked&&(!localMap?signalPosition(bot)?.track===active:true))mapHazard(bot.cars[0].position,'Wreck');
 for(const e of incidentList())mapHazard(e.g.position,(e.major?'MAJOR: ':'')+e.kind);if(selfRecoveryMission){mapHazard(selfRecoveryMission.op.point,'Your wreck');const [sx,sy]=mapPoint(selfRecoveryMission.target);if(mapVisible(sx,sy,9)){ctx.fillStyle='#ffcd68';ctx.beginPath();ctx.arc(sx,sy,5,0,Math.PI*2);ctx.fill();mapLabel('Recovery target',sx,sy,'#ffcd68',10);}}
 for(const rail of rescueRailVehicles)mapTrainMarker(rail.cars[0],'#f6cd61',false,1,rail.speed<.2);for(const op of rescueOperations){if(op.heli)mapTrainMarker(op.heli.root,'#f7c45d',false,1,false);if(op.supportHeli)mapTrainMarker(op.supportHeli.root,'#f7c45d',false,1,false);if(op.road)mapTrainMarker(op.road.rig.g,'#70e1bc',false,1,false);}const player=activeWorksite?activeWorksite.rig.g:aircraftMode?playerAircraft.rig.root:reverseGear?cars[cars.length-1]:cars[0];mapTrainMarker(player,'#5ee6ff',true,aircraftMode?1:reverseGear?-1:1);drawMapLabels();
 // Compact scale ruler and north indicator.
 ctx.fillStyle='#11242de8';ctx.fillRect(4,MAP_H-25,91,21);ctx.strokeStyle='#d1e3e9';ctx.lineWidth=1.5;const distanceBar=localMap?(mapZoom===2?100:200):1000,bar=Math.min(75,distanceBar*mapTransform.scale);ctx.beginPath();ctx.moveTo(10,MAP_H-10);ctx.lineTo(10+bar,MAP_H-10);ctx.moveTo(10,MAP_H-13);ctx.lineTo(10,MAP_H-7);ctx.moveTo(10+bar,MAP_H-13);ctx.lineTo(10+bar,MAP_H-7);ctx.stroke();ctx.font='10px system-ui';ctx.textAlign='left';ctx.textBaseline='top';ctx.fillStyle='#dbe9ee';ctx.fillText(distanceBar>=1000?'1 km':distanceBar+' m',10,MAP_H-24);
 ctx.fillStyle='#0f222bcb';ctx.fillRect(MAP_W-22,4,18,29);ctx.fillStyle='#b8d6e3';ctx.font='bold 11px system-ui';ctx.textAlign='center';ctx.fillText('N',MAP_W-13,6);ctx.beginPath();ctx.moveTo(MAP_W-13,18);ctx.lineTo(MAP_W-17,28);ctx.lineTo(MAP_W-13,25);ctx.lineTo(MAP_W-9,28);ctx.closePath();ctx.fill();
 if(mapTitle){const name=aircraftMode?(playerAircraft.kind==='plane'?'Rescue aircraft':'Rescue helicopter'):routeTrackName(active);mapTitle.textContent=name+(preferred&&preferred.name!==name?' · '+preferred.name:'');mapTitle.title=mapTitle.textContent;}
 if(mapIncidentStatus){mapIncidentStatus.style.display=emergency?'block':'none';if(emergency){const dist=incidentDistance(emergency,loc);mapIncidentStatus.textContent='⚠ '+emergency.kind+' · '+(Number.isFinite(dist)?Math.round(dist)+' m ahead':routeTrackName(incidentTrack(emergency)));}}
 if(mapZoomText)mapZoomText.textContent=localMap?(MAP_SPANS[mapZoom]/1000).toFixed(1)+' km':'All routes';
}
function setMapView(nearby){localMap=nearby;if(mapLocalButton){mapLocalButton.style.background=nearby?'#19617b':'#294552';mapNetworkButton.style.background=nearby?'#294552':'#19617b';mapLocalButton.setAttribute('aria-pressed',String(nearby));mapNetworkButton.setAttribute('aria-pressed',String(!nearby));mapZoomControls.style.display=nearby?'flex':'none';mapTrafficButton.style.display=nearby?'none':'block';mapRouteKey.style.display=nearby?'none':'grid';}drawMap();}
function initRailMap(){
 map.width=MAP_W*MAP_DPR;map.height=MAP_H*MAP_DPR;map.style.cssText='display:block;width:100%;height:auto;background:#102730;border:1px solid #45616c;border-radius:7px;cursor:pointer';map.title='Click to switch between nearby and network views';map.setAttribute('aria-label','Rail network map');map.onclick=()=>setMapView(!localMap);
 mapCard=document.createElement('div');mapCard.className='railMapCard';
 const controls=document.createElement('div');controls.className='mapControls';
 mapLocalButton=document.createElement('button');mapLocalButton.textContent='Nearby';mapLocalButton.onclick=()=>setMapView(true);mapNetworkButton=document.createElement('button');mapNetworkButton.textContent='Network';mapNetworkButton.onclick=()=>setMapView(false);controls.append(mapLocalButton,mapNetworkButton);mapCard.append(controls);
 mapTitle=document.createElement('div');mapTitle.className='mapContext';mapCard.append(mapTitle,map);mapIncidentStatus=document.createElement('div');mapIncidentStatus.className='mapIncidentStatus';mapIncidentStatus.style.display='none';mapCard.append(mapIncidentStatus);
 mapZoomControls=document.createElement('div');mapZoomControls.className='mapZoom';const minus=document.createElement('button'),plus=document.createElement('button');minus.textContent='−';plus.textContent='+';minus.setAttribute('aria-label','Zoom out');plus.setAttribute('aria-label','Zoom in');minus.onclick=()=>{mapZoom=Math.max(0,mapZoom-1);drawMap();};plus.onclick=()=>{mapZoom=Math.min(MAP_SPANS.length-1,mapZoom+1);drawMap();};mapZoomText=document.createElement('span');mapZoomControls.append(minus,mapZoomText,plus);mapCard.append(mapZoomControls);mapTrafficButton=document.createElement('button');mapTrafficButton.className='mapTrafficToggle';mapTrafficButton.textContent='Show AI trains';mapTrafficButton.onclick=()=>{mapShowNetworkTraffic=!mapShowNetworkTraffic;mapTrafficButton.textContent=mapShowNetworkTraffic?'Hide AI trains':'Show AI trains';drawMap();};mapCard.append(mapTrafficButton);
 mapLegend=document.createElement('div');mapLegend.className='mapLegend';
 for(const [symbol,title,color] of [['▲','You','#5ee6ff'],['━','AI train','#ffc478'],['□','Station','#ecf3f5'],['◆','Cargo terminal','#e69b5e'],['◆','Incident','#ed6151'],['■','Red / green signal','#70f6a0']]){const row=document.createElement('span'),mark=document.createElement('b');mark.textContent=symbol;mark.style.color=color;row.append(mark);const text=document.createElement('span');text.textContent=title;row.append(text);mapLegend.append(row);}
 mapCard.append(mapLegend);mapRouteKey=document.createElement('div');mapRouteKey.className='mapRouteKey';for(const [i,name] of ['Local','Express','Cross-country','Regional','International','Coal mainline','Recycling track'].entries()){const item=document.createElement('span'),line=document.createElement('b');line.style.background=MAP_PALETTE[i];item.append(line);const label=document.createElement('span');label.textContent=name;item.append(label);mapRouteKey.append(item);}mapCard.append(mapRouteKey);
 buildMapGeometry();setMapView(true);
}

// V54 rescue role: physical rail/air vehicles, animated teams and on-site clearance.
function rescueRailBody(front,clearance=false){
 const g=new T.Group(),yellow=clearance?0xe09c24:0xf5c447,dark=0x35424b;
 box(g,0,.65,0,2.7,.4,9.2,dark);for(const x of [-.86,.86])for(const z of [-3,3]){const w=new T.Mesh(new T.CylinderGeometry(.39,.39,.23,12),mat(0x262b2d));w.rotation.z=Math.PI/2;w.position.set(x,.44,z);g.add(w);}
 if(front){box(g,0,1.56,0,2.62,1.85,8.9,yellow);box(g,0,2.65,2.2,2.65,.88,3.8,yellow);box(g,0,2.78,4.12,2.2,.55,.08,0x203c50);for(const x of [-1.34,1.34]){box(g,x,2.73,2.2,.07,.55,2.6,0x244557);box(g,x,1.12,0,.06,.35,8.9,0xf4f2dd);}box(g,0,3.15,1.7,1.4,.12,1.1,0x48525a);for(const x of [-.85,.85])box(g,x,1.45,4.5,.36,.32,.1,0xfdf0bf);
  if(clearance){const blade=box(g,0,.88,4.53,2.85,.85,.42,0x6f7a80);blade.rotation.x=-.16;g.userData.blade=blade;for(let i=0;i<5;i++){const stripe=box(g,-1.08+i*.54,.90,4.76,.20,.62,.06,0xe6b340);stripe.rotation.z=-.3;}}
 }else{box(g,0,1.1,-2,2.45,.95,4.5,yellow);box(g,0,1.65,-2,2.35,.12,4.5,0x72818a);const turret=new T.Group();turret.position.set(0,.94,1.4);g.add(turret);industrialCylinder(turret,0,.31,0,.72,.62,0x434d52);const arm=new T.Group();arm.position.set(0,.7,0);turret.add(arm);const beam=box(arm,0,.63,1.05,.35,.35,2.65,yellow);beam.rotation.x=-.42;box(arm,0,1.04,2.2,.24,.24,1.3,0x73818a);const hook=box(arm,0,.57,2.8,.1,1,.10,0x34383b);box(arm,0,.16,2.8,.75,.3,.75,0x4d6069);g.userData.crane=turret;g.userData.arm=arm;}
 stockDetail(g,'rescue',front);return g;
}
function rescueHelicopterBody(){
 const root=new T.Group();scene.add(root);const yellow=0xe7a929,white=0xf2f4ed,glass=0x233e53;
 const ell=(x,y,z,sx,sy,sz,c)=>{const m=new T.Mesh(new T.SphereGeometry(1,16,10),mat(c));m.position.set(x,y,z);m.scale.set(sx,sy,sz);root.add(m);return m;};
 ell(0,1.55,0,1.34,1.28,2.66,yellow);ell(0,1.72,1.52,1.2,.86,1.34,glass);box(root,0,1.25,-.2,2.55,.28,3.6,white);box(root,0,1.7,-3.3,.46,.45,4.5,yellow);box(root,0,2.18,-5.3,.20,1.25,1.1,yellow);box(root,0,1.7,-4.65,1.8,.16,.68,white);
 for(const x of [-1.03,1.03]){box(root,x,.2,0,.15,.14,4.3,0x35414a);for(const z of [-1.15,1.15]){const leg=box(root,x*.92,.65,z,.14,.85,.14,0x46535b);leg.rotation.z=x>0?-.24:.24;}}
 const rotor=new T.Group();root.add(rotor);rotor.position.set(0,3.05,.1);box(rotor,0,0,0,10.2,.09,.27,0x343d42);box(rotor,0,0,0,.27,.09,10.2,0x343d42);industrialCylinder(root,0,2.91,.1,.27,.32,0x49565c);
 const tailRotor=new T.Group();root.add(tailRotor);tailRotor.position.set(.26,2.18,-5.35);box(tailRotor,0,0,0,.09,1.65,.14,0x353f44);box(tailRotor,0,0,0,.09,.14,1.65,0x353f44);
 for(const x of [-1.35,1.35]){box(root,x,1.68,-.03,.05,.43,.85,0xd74a32);box(root,x,1.68,-.03,.06,.86,.28,0xd74a32);}
 for(const [x,c] of [[-.96,0xfa3035],[.96,0x37ef79]]){const l=new T.Mesh(new T.SphereGeometry(.09,8,6),new T.MeshBasicMaterial({color:c}));l.position.set(x,1.74,-4.64);root.add(l);}return {root,rotor,tailRotor,kind:'helicopter'};
}
function rescuePlaneBody(){
 const root=new T.Group();scene.add(root);const white=0xf1f2e9,yellow=0xe8ad38,dark=0x2c4357;
 const f=new T.Mesh(new T.SphereGeometry(1,20,12),mat(white));f.position.y=1.65;f.scale.set(1.12,1.12,5.2);root.add(f);
 const nose=new T.Mesh(new T.SphereGeometry(1,16,10),mat(dark));nose.position.set(0,2.07,2.6);nose.scale.set(.93,.65,.95);root.add(nose);box(root,0,1.53,0,2.2,.34,8.6,yellow);box(root,0,1.45,.1,11.8,.26,2.0,yellow);box(root,0,1.85,-4,4.7,.19,.95,yellow);box(root,0,2.65,-4.1,.18,1.65,.95,yellow);
 const props=[];for(const x of [-3.2,3.2]){box(root,x,1.48,.44,.92,.91,1.9,white);const prop=new T.Group();prop.position.set(x,1.5,1.47);root.add(prop);box(prop,0,0,0,.14,2.3,.10,0x3d454c);props.push(prop);}
 for(const x of [-.88,.88]){const w=new T.Mesh(new T.CylinderGeometry(.31,.31,.25,10),mat(0x28323a));w.rotation.z=Math.PI/2;w.position.set(x,.33,-.45);root.add(w);}box(root,0,.36,3,.23,.65,.48,0x373c42);
 for(const [x,c] of [[-5.9,0xfa3035],[5.9,0x37ef79]]){const l=new T.Mesh(new T.SphereGeometry(.11,8,6),new T.MeshBasicMaterial({color:c}));l.position.set(x,1.51,.3);root.add(l);}return {root,props,kind:'plane'};
}
function groundCrewBody(){
 const g=new T.Group();scene.add(g);box(g,0,1.13,0,.39,.56,.28,0xe7aa32);box(g,0,1.13,.145,.33,.14,.035,0xf4ecd1);const head=new T.Mesh(new T.SphereGeometry(.16,8,6),mat(0xd6ad86));head.position.y=1.55;g.add(head);const helmet=new T.Mesh(new T.SphereGeometry(.19,8,6),mat(0xf3d14b));helmet.position.y=1.66;helmet.scale.y=.43;g.add(helmet);const legs=[],arms=[];for(const sign of [-1,1]){const pivot=new T.Group();pivot.position.set(sign*.115,.82,0);g.add(pivot);box(pivot,0,-.33,0,.15,.65,.17,0x344551);box(pivot,0,-.66,.07,.19,.14,.29,0x252d31);legs.push(pivot);const shoulder=new T.Group();shoulder.position.set(sign*.24,1.34,0);g.add(shoulder);box(shoulder,0,-.23,0,.13,.45,.14,0xe8af39);arms.push(shoulder);}
 return {g,legs,arms};
}
function disposeRescueObject(g){if(!g)return;g.removeFromParent();g.traverse(m=>{if(m.isMesh){m.geometry.dispose();if(m.isInstancedMesh)m.dispose();}});}
function rescueSpin(r,dt,spinning=true){if(r.rotor)r.rotor.rotation.y+=dt*(spinning?29:3);if(r.tailRotor)r.tailRotor.rotation.x+=dt*(spinning?37:5);for(const p of r.props||[])p.rotation.z+=dt*(spinning?25:3);for(const rotor of r.extraRotors||[])rotor.rotation.y-=dt*(spinning?29:3);}
function rescueTrackPoint(track,q){const n=track.loop?signalNorm(track,q):Math.max(0,Math.min(track.len,q));return track.sample(n);}
function rescueGround(p){let surface=0;for(const b of rescueStructureBounds)if(p.x>b.min.x-5&&p.x<b.max.x+5&&p.z>b.min.z-5&&p.z<b.max.z+5)surface=Math.max(surface,b.max.y);return surface;}
function rescueLanding(position,track=null,q=0){
 const p=position.clone(),t=track?rescueTrackPoint(track,q)[1]:new T.Vector3(0,0,1);
 for(const side of [1,-1])for(const d of [13,17,22,32,48,65]){const candidate=new T.Vector3(p.x+t.z*d*side,0,p.z-t.x*d*side);
  if(rescueGround(candidate)>1||industryTrackSamples.some(x=>Math.hypot(x.x-candidate.x,x.z-candidate.z)<7))continue;return candidate;
 }
 return new T.Vector3(p.x+42,Math.max(0,rescueGround(new T.Vector3(p.x+42,0,p.z))),p.z);
}
function rescueRailPlace(r){for(let i=0;i<r.cars.length;i++){const [p,t]=rescueTrackPoint(r.track,r.q-r.dir*i*10.5);r.cars[i].position.copy(p);r.cars[i].rotation.y=Math.atan2(t.x*r.dir,t.z*r.dir);}}
function dispatchRescueRail(op){
 if(!op.track||op.rail||op.road||op.source==='dispatch-road'||op.source==='player-road'||op.source==='player-rail'||op.source==='player-worksite')return;
 const track=op.track,dir=op.q>120||track.loop?1:-1;
 const all=[...cars,...bots.flatMap(b=>b.cars),...rescueRailVehicles.flatMap(r=>r.cars)];
 for(const away of [245,315,180,390,460,130,520]){let q=op.q-dir*away;if(!track.loop&&(q<22||q>track.len-22))continue;if(track.loop)q=signalNorm(track,q);
  const block=signalBlockAt(track,q);if(block.junction||block.mergeGate||signalConflict(block,null,true))continue;
  const r={type:'Recovery',rescueRail:true,track,q,dir,speed:0,cars:[],op,departing:false,wrecked:false};
  const poses=[0,10.5].map(o=>{const [p,t]=rescueTrackPoint(track,q-dir*o);return {position:p,rotation:{y:Math.atan2(t.x*dir,t.z*dir)}};});
  if(blocked(poses,all)||all.some(g=>g.position.distanceTo(poses[0].position)<32))continue;
  r.cars=[rescueRailBody(true,op.kind==='debris'),rescueRailBody(false,true)];for(const g of r.cars)scene.add(g);rescueRailPlace(r);rescueRailVehicles.push(r);op.rail=r;return;
 }
}
function retireRescueRail(r){
 clearCrashSmoke(r);clearCrashOverlays(r);for(const m of r.debris||[]){m.removeFromParent();m.geometry.dispose();const i=wrecks.indexOf(m);if(i>=0)wrecks.splice(i,1);}for(const g of r.cars)disposeRescueObject(g);const i=rescueRailVehicles.indexOf(r);if(i>=0)rescueRailVehicles.splice(i,1);r.op.rail=null;
}
function updateRescueRail(r,dt){
 const op=r.op;if(r.wrecked){r.disabled=(r.disabled||0)+dt;if(r.disabled>24)retireRescueRail(r);return;}
 const target=op.q-r.dir*32;let dist=r.departing?Math.max(0,r.departDistance):incidentTravelDistance(r.track,r.q,target,r.dir);
 if(!r.track.loop)dist=Math.max(0,dist);const access=emergencyPassTarget(r)&&activeProtection.some(a=>a.key===op.target&&protectionIntervalDistance(a,{track:r.track,q:r.q,dir:r.dir})<16);const limit=Math.min(access?4.5:r.departing?13:11,Math.sqrt(2*1.8*Math.max(0,dist)));
 const speed=signalLimit(r,Math.min(limit,r.speed+1.2*dt),1.8,dt).speed,step=Math.min(dist,speed*dt),old=r.q;
 r.q+=r.dir*step;if(r.track.loop)r.q=signalNorm(r.track,r.q);else r.q=Math.max(0,Math.min(r.track.len,r.q));
 rescueRailPlace(r);
 const other=[...cars,...bots.flatMap(b=>b.cars),...rescueRailVehicles.filter(o=>o!==r).flatMap(o=>o.cars)];
 if(blocked(r.cars,other)){r.q=old;r.speed=0;rescueRailPlace(r);}else{r.speed=speed;if(r.departing)r.departDistance-=step;}
 if(r.departing){r.departAge+=dt;if(r.departDistance<=1||(r.departAge>75||r.departAge>35&&r.cars[0].position.distanceTo(cars[0].position)>100)||!r.track.loop&&(r.q<=.1||r.q>=r.track.len-.1))retireRescueRail(r);}
 else if(r.speed<.2){const crane=r.cars[1].userData.crane;if(crane&&op.phase==='work')crane.rotation.y=.55*Math.sin(op.age*1.6);}
}
function rescueTargetFor(kind,target){
 if(kind==='incident')return {track:incidentTrack(target),q:target.at,point:target.g.position.clone(),kind:debrisIncident(target)?'debris':fireIncident(target)?'fire':signalIncident(target)?'signal':'medical',parts:debrisIncident(target)?[...target.g.children]:[]};
 const owner=kind==='player'?playerSignalOwner:target,loc=signalPosition(owner),point=(kind==='player'?cars[0]:target.cars[0]).position.clone();
 return {track:loc?.track,q:loc?.q??0,point,kind:'repair',parts:kind==='player'?[...playerDebris]:[...(target.debris||[])]};
}
function startRescueOperation(kind,target,auto=false,source='dispatch'){
 if(target.rescueOperation)return target.rescueOperation;
 const data=rescueTargetFor(kind,target),op={...data,target,request:kind,auto,source,phase:'approach',age:0,stage:0,rail:null,heli:null,crew:[],finished:false,workTime:target.major?(data.kind==='debris'?28:22):data.kind==='debris'?7:10,partsStart:[]};
 op.pad=rescueLanding(op.point,op.track,op.q);op.workPad=op.pad.clone();if(source==='player-worksite'){target.rescueOperation=op;rescueOperations.push(op);startManualWorksite(op);return op;}
 if(source==='player-rail'&&cars[0].position.distanceTo(op.point)>85){source='dispatch';op.source=source;}
 if(source==='player-air'&&aircraftMode&&playerAircraft?.kind==='helicopter')op.pad.copy(playerAircraft.rig.root.position);
 if(source!=='player-rail'&&source!=='player-air'){
   op.heli=rescueHelicopterBody();const from=op.pad.clone().add(new T.Vector3(-245,42,185));op.heli.root.position.copy(from);op.departPoint=from.clone();
   if(target.major){const tq=op.q+(op.track?.loop||op.q+32<(op.track?.len||Infinity)?32:-32),site=op.track?rescueTrackPoint(op.track,tq)[0]:op.point.clone().add(new T.Vector3(28,0,0));const pad=rescueLanding(site,op.track,tq);if(pad.distanceTo(op.pad)>12){op.supportHeli=rescueHelicopterBody();op.supportPad=pad;op.supportDepart=pad.clone().add(new T.Vector3(220,50,-195));op.supportHeli.root.position.copy(op.supportDepart);}}
 }
 else if(source==='player-rail'){const g=cars[0],yaw=g.rotation.y;op.pad.copy(g.position).add(new T.Vector3(Math.cos(yaw)*4,0,-Math.sin(yaw)*4));op.manualCrane=isDutyVehicle()&&op.parts.length>0;op.playerLoad=op.manualCrane&&!!playerSalvageHold();if(playerModel==='Engineering'&&op.kind==='signal'||playerModel==='Fire'&&op.kind==='fire'||playerModel==='Medical'&&op.kind==='medical')op.workTime=5;}
 target.rescueOperation=op;rescueOperations.push(op);dispatchRescueRail(op);if(source==='dispatch-road'||source==='dispatch'&&(!op.rail||roadJamNear(op)))dispatchRoadSupport(op);return op;
}
function moveRescueHeli(op,dt,to,speed){const rig=op.heli;if(!rig)return true;const g=rig.root,delta=to.clone().sub(g.position),d=delta.length();if(d>.1){g.rotation.y=Math.atan2(delta.x,delta.z);g.position.addScaledVector(delta,Math.min(1,speed*dt/d));}rescueSpin(rig,dt,true);return d<speed*dt+.2;}
function startRescueCrew(op){
 for(let i=0;i<(op.target.major?6:3);i++){const w=groundCrewBody(),side=i%2?-1:1;w.from=op.pad.clone().add(new T.Vector3((i-1)*1.1,0,0));w.to=op.point.clone().add(new T.Vector3(side*(2.4+i*.63),0,(i-1)*2));w.g.position.copy(w.from);op.crew.push(w);}
 op.crewTime=Math.max(4,Math.min(24,Math.max(...op.crew.map(w=>w.from.distanceTo(w.to)))/3.5));op.phase='crew';op.stage=0;
}
function rescueCrewMove(w,u,t,reverse=false){const a=reverse?w.to:w.from,b=reverse?w.from:w.to;w.g.position.copy(a).lerp(b,Math.max(0,Math.min(1,u)));w.g.rotation.y=Math.atan2(b.x-a.x,b.z-a.z);for(let i=0;i<2;i++){w.legs[i].rotation.x=Math.sin(t*10+i*Math.PI)*.55;w.arms[i].rotation.x=-Math.sin(t*10+i*Math.PI)*.35;}}
function startRescueWork(op){
 op.phase='work';op.stage=0;op.partsStart=op.parts.filter(m=>m.parent).map((m,i)=>{m.updateWorldMatrix(true,false);const load=op.playerLoad?salvageTarget(m,playerSalvageHold(),salvageCargo.length+i):null,dest=load?load.point:op.workPad.clone().add(new T.Vector3((i%3-1)*1.3,.22+Math.floor(i/3)*.12,2+Math.floor(i/3)*.9));return {m,from:m.position.clone(),to:m.parent.worldToLocal(dest),angle:m.rotation.z,scale:m.scale.clone(),load,kind:op.target.kind||'Wreck scrap'};});
}
function clearRecoveredBot(bot){
 for(const m of bot.debris||[]){m.removeFromParent();m.geometry.dispose();const i=wrecks.indexOf(m);if(i>=0)wrecks.splice(i,1);}bot.debris=[];clearCrashSmoke(bot);clearCrashOverlays(bot);for(const g of bot.cars){g.rotation.x=g.rotation.z=0;g.traverse(m=>{if(bot.recoveryPaint?.has(m))m.material=bot.recoveryPaint.get(m);});}
 bot.wrecked=false;bot.recovery=0;bot.wreckAge=0;bot.speed=0;bot.wait=2;bot.autoRecovery=false;bot.rescueOperation=null;
}
function completeRescueOperation(op){
 if(op.finished)return;op.finished=true;
 if(op.partsStart.length){if(op.airCargo){/* The player must deliver the physical basket. */}else if(op.playerLoad){for(const item of op.partsStart)if(!item.stored)storeSalvage(item);}else autoSalvageTruck(op);
  if(op.request==='bot'&&(op.playerLoad||recyclingWorks||op.airCargo))op.target.debris=(op.target.debris||[]).filter(m=>!op.partsStart.some(x=>x.m===m));
  if(op.request==='player'&&(op.playerLoad||recyclingWorks))for(let i=playerDebris.length-1;i>=0;i--)if(op.partsStart.some(x=>x.m===playerDebris[i]))playerDebris.splice(i,1);
 }
 if(op.request==='incident'){const e=op.target;if(activeIncident(e)){
   // Recoverable debris is visibly moved first; leave the pile at the safe staging site for a while.
   if(op.kind==='debris'&&!op.playerLoad&&!recyclingWorks&&!op.airCargo)for(const item of op.partsStart){if(item.m.parent){scene.attach(item.m);rescueScrap.push({m:item.m,life:27});}}
   const reward=e.major?1500:450;if(e.major)majorCompleted++;removeIncident(e);if(op.airCargo)op.airCargo.reward=reward;else if(!op.auto){money+=reward;rescues++;}incidentClock=Math.min(incidentClock,ordinaryInterval());$('status').textContent=op.airCargo?'Line cleared — airlift the debris basket to recycling':op.auto?(e.major?'Major recovery complete — line cleared':'Rescue team cleared the line'):(op.playerLoad?'Debris aboard — deliver to Rail Recycling Works (+$'+reward+')':(e.major?'Major incident resolved +$':'Rescue complete +$')+reward);
 }}
 else if(op.request==='player'){restoreTrain();fuel=100;rescueJob=null;playerSignalOwner.rescueOperation=null;$('status').textContent='Rescue crew completed on-site repairs. Train ready.';}
 else{const b=op.target;clearRecoveredBot(b);if(op.airCargo)op.airCargo.reward=600;else if(!op.auto){money+=600;rescues++;}$('status').textContent=op.airCargo?'Train repaired — airlift the debris basket to recycling':op.auto?'Recovery team repaired the damaged train':'Rail recovery completed +$600';}
 if(op.rail){op.rail.departing=true;op.rail.departDistance=220;op.rail.departAge=0;}op.phase='return';op.stage=0;
}
function updateRescueOps(dt){
 for(let i=rescueOperations.length-1;i>=0;i--){
  const op=rescueOperations[i];op.age+=dt;op.stage+=dt;
  if(op.supportHeli){const rig={heli:op.supportHeli},departing=op.phase==='depart',dest=departing?op.supportDepart:op.supportPad.clone().add(new T.Vector3(0,op.age<5?18:.12,0));if(moveRescueHeli(rig,dt,dest,departing?48:38)&&departing){disposeRescueObject(op.supportHeli.root);op.supportHeli=null;}}
  if(op.phase==='manual'){updateManualWorksite(op,dt);if(op.request==='self'||op.request==='road-free')continue;if(!op.finished){if(op.request==='incident')op.target.remaining=1;else op.target.recovery=1;}continue;}
  if(op.phase==='approach'){
   if(!op.road&&!op.rail&&op.age<15&&Math.floor(op.age*2)!==Math.floor((op.age-dt)*2))dispatchRescueRail(op);
   if(!op.road&&op.source==='dispatch'&&op.age>6&&roadJamNear(op)&&!op.roadAttempt){op.roadAttempt=true;dispatchRoadSupport(op);}
   if(op.road){if(updateRoadSupport(op.road,dt))startRescueCrew(op);}
   else if(op.heli){const approach=op.pad.clone().add(new T.Vector3(0,op.stage<4?20:0.12,0));if(moveRescueHeli(op,dt,approach,op.stage<4?48:30)&&op.stage>=4){op.heli.root.position.copy(op.pad).y+=.12;startRescueCrew(op);}}
   else startRescueCrew(op);
  }else if(op.phase==='crew'){for(const w of op.crew)rescueCrewMove(w,op.stage/op.crewTime,op.age);if(op.stage>=op.crewTime)startRescueWork(op);}
  else if(op.phase==='work'){
   if(op.manualCrane){
     const present=!aircraftMode&&isDutyVehicle()&&v<.25&&cars[0].position.distanceTo(op.point)<85;
     if(!present||!clearanceCraneHeld)op.stage=Math.max(0,op.stage-dt);if(!present){op.abandoned=(op.abandoned||0)+dt;if(op.abandoned>35){op.manualCrane=false;op.playerLoad=false;for(const part of op.partsStart){part.load=null;part.m.scale.copy(part.scale);part.to.copy(part.m.parent.worldToLocal(op.workPad.clone().add(new T.Vector3(0,.3,2))));}op.auto=true;}}else op.abandoned=0;
     if(present)$('status').textContent='Hold M to operate debris crane · '+Math.round(T.MathUtils.clamp(op.stage/op.workTime,0,1)*100)+'%';
   }
   for(let j=0;j<op.crew.length;j++){const w=op.crew[j];w.g.rotation.y=Math.atan2(op.point.x-w.g.position.x,op.point.z-w.g.position.z);for(const l of w.legs)l.rotation.x=0;for(const a of w.arms)a.rotation.x=-.6+.6*Math.sin(op.age*5+j);}
   for(let j=0;j<op.partsStart.length;j++){const part=op.partsStart[j],u=T.MathUtils.clamp((op.stage/op.workTime-j/op.partsStart.length*.55)/.45,0,1);if(part.load){part.load.hold.updateWorldMatrix(true,false);part.to.copy(part.m.parent.worldToLocal(part.load.hold.localToWorld(part.load.slot.clone())));part.m.scale.copy(part.scale).lerp(part.load.scale,u);}part.m.position.copy(part.from).lerp(part.to,u);part.m.position.y+=Math.sin(u*Math.PI)*(part.load?3.4:.65);part.m.rotation.z=part.angle+u*.35;}
   if(op.source==='player-rail'&&(!op.manualCrane||clearanceCraneHeld))for(const c of cars)for(const sh of c.children){if(sh.visible&&sh.userData.crane){sh.userData.crane.rotation.y=.7*Math.sin(op.age*1.5);sh.userData.arm.rotation.x=.18*Math.sin(op.age*2.5);}}
   if(op.kind==='fire')for(const m of op.target.g.children)if(m.userData.flame)m.scale.multiplyScalar(Math.max(.05,1-op.stage/op.workTime));if(op.stage>=op.workTime)completeRescueOperation(op);
  }else if(op.phase==='return'){for(const w of op.crew)rescueCrewMove(w,op.stage/op.crewTime,op.age,true);if(op.stage>op.crewTime){for(const w of op.crew)disposeRescueObject(w.g);op.crew=[];op.phase='depart';op.stage=0;}}
  else if(op.phase==='depart'){if(op.heli){const to=op.departPoint.clone();if(moveRescueHeli(op,dt,to,48)){disposeRescueObject(op.heli.root);op.heli=null;}}if(op.road){const road=op.road;if(!road.returning){road.returning=true;road.route=[...road.route].reverse();road.index=1;}if(updateRoadSupport(road,dt)){disposeRescueObject(road.rig.g);disposeRescueObject(road.rig.spray);op.road=null;}}
   if(!op.heli&&!op.rail&&!op.supportHeli&&!op.road)rescueOperations.splice(i,1);}
  if(op.heli&&op.phase!=='approach'&&op.phase!=='depart')rescueSpin(op.heli,dt,true);
  if(!op.finished){const eta=Math.max(1,Math.ceil((op.phase==='approach'?8:op.phase==='crew'?op.crewTime-op.stage:0)+(op.phase==='work'?op.workTime-op.stage:op.workTime)));if(op.request==='incident')op.target.remaining=eta;else if(op.request==='bot')op.target.recovery=eta;else if(rescueJob)rescueJob.time=eta;}
 }
 for(const r of [...rescueRailVehicles])updateRescueRail(r,dt);
 for(let i=rescueScrap.length-1;i>=0;i--){const a=rescueScrap[i];a.life-=dt;if(a.life<=0){a.m.removeFromParent();a.m.geometry.dispose();rescueScrap.splice(i,1);}}
 for(let i=airDrops.length-1;i>=0;i--){const a=airDrops[i];a.age+=dt;const u=T.MathUtils.clamp(a.age/a.duration,0,1);a.g.position.x=T.MathUtils.lerp(a.start.x,a.pad.x,u);a.g.position.z=T.MathUtils.lerp(a.start.z,a.pad.z,u);a.g.position.y=Math.max(a.pad.y+.25,a.g.position.y-dt*7);a.canopy.rotation.y+=dt*.4;if(a.g.position.y<=a.pad.y+.26){disposeRescueObject(a.g);airDrops.splice(i,1);if(a.manualMission){landManualAirDrop(a);continue;}if(activeIncident(a.target)&&!a.target.rescueOperation){a.target.remaining=12;a.target.automatic=false;startRescueOperation('incident',a.target,false,'dispatch');}else if(a.target?.wrecked&&!a.target.rescueOperation){a.target.recovery=12;a.target.autoRecovery=false;startRescueOperation('bot',a.target,false,'dispatch');}}}
}
function initRescueAirfield(){
 rescueStructureBounds=[...sceneryClearanceGroups,...depotTracks.map(a=>a.shed)].map(g=>new T.Box3().setFromObject(g)).filter(b=>!b.isEmpty());
 const g=new T.Group();scene.add(g);let chosen=null;for(const d of [185,280,410,580,800,1100]){for(let i=0;i<12;i++){const a=i*Math.PI/6,p=new T.Vector3(dp.x+Math.cos(a)*d,0,dp.z+Math.sin(a)*d);g.position.copy(p);g.rotation.y=a;g.updateMatrixWorld(true);if(industryBoxClear(g,[-19,0,-120],[29,9,120])&&!rescueStructureBounds.some(b=>b.distanceToPoint(p)<135)){chosen=p.clone();break;}}if(chosen)break;}
 if(!chosen){scene.remove(g);return;}
 box(g,0,.08,0,20,.12,240,0x515b62);for(let z=-105;z<=105;z+=16)box(g,0,.16,z,.22,.035,8,0xe1e7df);for(const x of [-9.4,9.4])box(g,x,.17,0,.18,.03,235,0xdedfd7);box(g,20,.08,-95,16,.12,16,0x3d5d66);for(const x of [17,23])box(g,x,.17,-95,.25,.03,8,0xf4ead0);box(g,20,.17,-95,6,.03,.25,0xf4ead0);box(g,20,3.4,70,13,6.8,21,0x687f86);box(g,20,6.9,70,14,.3,22,0x99acb0);rescueAirfield=g;sceneryClearanceGroups.push(g);g.updateMatrixWorld(true);
}
function rescueRunwayPoint(local){if(!rescueAirfield)return dp.clone().add(new T.Vector3(20,0,20));return rescueAirfield.localToWorld(new T.Vector3(...local));}
function rescueAirfieldContains(p){if(!rescueAirfield)return false;const local=rescueAirfield.worldToLocal(p.clone());return Math.abs(local.x)<10&&Math.abs(local.z)<119;}
function selectRescueRail(clearance=false){const role=typeof clearance==='string'?clearance:clearance?'Clearance':'Recovery';if(!DUTY_MODELS.includes(role))return false;
 if(aircraftMode||!depotRide||v>.25||cargoLoaded||salvageCargo.length||salvageDelivery||rescueJob||depotJob||rescueOperations.some(o=>o.source==='player-rail'&&!o.finished)){$('status').textContent='Stop at the depot, empty cargo, and return to the rail cab first.';return false;}
 if(cargoType!=='Passenger'){cargoSelect.value='Passenger';cargoSelect.onchange();}
 setPlayerModel(role);if(SERVICE_MODELS.includes(role))updateServicePayload();rescueRole=!SERVICE_MODELS.includes(role);freeDrive=true;careerNetwork=0;selectRoute(0);modeButton.textContent=rescueRole?'Mode: Rescue':'Mode: Service';for(const b of routeButtons)b.style.background='#36566b';$('status').textContent=DUTY_NAMES[role]+(rescueRole?' role selected. J chooses railway · R responds · M works crane · O unloads scrap.':' selected. J chooses railway · Accept assignment · I operates equipment.');return true;
}
function chooseRescueAircraft(kind,variant=null){
 if(variant&&(!fleetOwns(variant)||FLEET_AIR[variant]?.base!==kind))return false;
 if(!depotRide||v>.25||cargoJob||depotJob||rescueJob||salvageCargo.length||salvageDelivery||aircraftMode||activeWorksite||airManualMission){$('status').textContent='Stop the train or land the aircraft before switching vehicles.';return false;}
 if(kind==='plane'&&!rescueAirfield){$('status').textContent='Rescue airfield unavailable';return false;}
 const fleetKey=variant||kind;let a=playerAircraftFleet[fleetKey];if(!a){const rig=fleetAirRig(kind,variant),loc=signalPosition(playerSignalOwner),p=kind==='plane'?rescueRunwayPoint([0,.2,-110]):rescueLanding(cars[0].position,loc?.track,loc?.q);rig.root.position.copy(p);const yaw=kind==='plane'?(rescueAirfield?.rotation.y||0):cars[0].rotation.y;rig.root.rotation.y=yaw;a={kind,variant,spec:FLEET_AIR[variant]||null,rig,yaw,speed:0,target:0,landed:true};playerAircraftFleet[fleetKey]=a;}
 stop();heldDriveKeys.clear();aircraftKeys.clear();aircraftMode=true;rescueRole=true;playerAircraft=a;incidentClock=Math.min(incidentClock,8);$('status').textContent=kind==='plane'?'Rescue aircraft · runway departure':'Rescue helicopter · ready for lift-off';return true;
}
function returnToRail(){
 if(!aircraftMode)return true;if(airManualMission){$('status').textContent='Finish the manual air rescue or cancel the assignment before returning to rail';return false;}if(!playerAircraft.landed||Math.abs(playerAircraft.speed)>1.1||playerAircraft.kind==='plane'&&!rescueAirfieldContains(playerAircraft.rig.root.position)||playerAircraft.kind==='helicopter'&&playerAircraft.rig.root.position.distanceTo(cars[0].position)>120){$('status').textContent='Return to the rescue runway (plane) or parked train (helicopter), then land and stop';return false;}aircraftMode=false;aircraftKeys.clear();if(!isDutyVehicle())sirenOn=false;$('status').textContent='Returned to the train cab. Aircraft remains parked.';return true;
}
function aircraftNearTarget(a,maxDist){const p=a.rig.root.position;const possible=[];for(const e of incidentList())if(!e.rescueOperation&&Math.abs(e.g.position.y)<2.5)possible.push({target:e,kind:'incident',point:e.g.position});for(const b of bots)if(b.wrecked&&!b.rescueOperation&&Math.abs(b.cars[0].position.y)<2.5)possible.push({target:b,kind:'bot',point:b.cars[0].position});return possible.sort((a,b)=>Math.hypot(a.point.x-p.x,a.point.z-p.z)-Math.hypot(b.point.x-p.x,b.point.z-p.z)).find(x=>Math.hypot(x.point.x-p.x,x.point.z-p.z)<maxDist);}
function aircraftResponse(){
 const a=playerAircraft;if(!aircraftMode||!a)return false;
 if(airManualMission){
  if(airManualMission.aircraft!==a){$('status').textContent='Finish your current air rescue assignment first';return false;}if(airManualMission.cargo)return airCargoAction(airManualMission);
  if(!airManualMission.ready){$('status').textContent='Wait for the rescue equipment to reach the ground';return false;}
  if(a.kind==='plane'&&(!a.landed||!rescueAirfieldContains(a.rig.root.position)||Math.abs(a.speed)>1.1)){$('status').textContent='Return & land at rescue runway (L), stop, then press R to control the dropped vehicle';return false;}
  return startAirManualWorksite(airManualMission);
 }
 const target=aircraftNearTarget(a,a.kind==='plane'?160:90);if(target?.kind==='incident')focusIncident(target.target);if(!target){$('status').textContent='No accessible surface emergency within rescue range';return false;}
 if(a.kind==='plane'){
  if(a.landed||a.rig.root.position.y>105||a.rig.root.position.y<12){$('status').textContent='Fly 12–105 m above the incident to drop rescue equipment';return false;}
  const pad=chooseAirGroundPad(target,a,true),mission=reserveAirManual(target,a,pad,false);if(!mission)return false;
  const g=new T.Group();scene.add(g);g.position.copy(a.rig.root.position);box(g,0,0,0,1.1,.8,1.0,0xd3a354);const canopy=new T.Mesh(new T.SphereGeometry(1.8,12,8,0,Math.PI*2,0,Math.PI/2),mat(0xf3e3af));canopy.position.y=2.2;g.add(canopy);for(const x of [-.45,.45])for(const z of [-.45,.45]){const line=box(g,x,.95,z,.025,2,.025,0xdce4e1);line.rotation.z=x*.35;}
  airDrops.push({g,pad,canopy,target:target.target,manualMission:mission,age:0,start:g.position.clone(),duration:Math.max(.1,(g.position.y-pad.y)/7)});$('status').textContent='Rescue equipment dropped. Land at base before taking remote control of the vehicle.';return true;
 }
 if(!a.landed||Math.abs(a.speed)>1){$('status').textContent='Land the helicopter beside the incident before deploying your vehicle';return false;}
 const pad=chooseAirGroundPad(target,a,false),mission=reserveAirManual(target,a,pad,true);return mission?startAirManualWorksite(mission):false;
}
function airCamera(a){const p=a.rig.root.position;camera.position.set(p.x-Math.sin(a.yaw)*23+Math.cos(a.yaw)*7,p.y+10,p.z-Math.cos(a.yaw)*23-Math.sin(a.yaw)*7);camera.lookAt(p.x,p.y+(airCargoCarrier(a)?-1.2:2),p.z);}
function toggleLandingAssist(){
 if(!aircraftMode||playerAircraft.kind!=='plane'||!rescueAirfield)return false;const a=playerAircraft;
 if(airCargoCarrier(a)){$('status').textContent='Deliver the suspended basket before landing.';return false;}
 if(a.landing){a.landing=null;a.target=Math.max(12,a.speed);$('status').textContent='Landing assist cancelled — manual flight';return false;}
 if(a.landed){a.target=0;a.speed=0;$('status').textContent='Aircraft is already on the runway';return false;}
 a.landing={stage:'return',progress:0};aircraftKeys.clear();$('status').textContent='Returning to rescue airfield — L cancels';return true;
}
function updateLandingAssist(a,dt){
 const g=a.rig.root,p=g.position,job=a.landing;let target,speed=30;
 if(job.stage==='return'){
  target=rescueRunwayPoint([0,33,-175]);const horizontal=Math.hypot(target.x-p.x,target.z-p.z);if(horizontal<2&&Math.abs(p.y-target.y)<2){job.stage='final';job.progress=0;}
 }else if(job.stage==='final'){
  job.progress=Math.min(1,job.progress+dt*.092);target=rescueRunwayPoint([0,33*(1-job.progress)+.18*job.progress,-175+205*job.progress]);speed=22;
  if(job.progress>=1&&p.distanceTo(target)<2.2){job.stage='roll';job.progress=0;a.landed=true;}
 }else{
  target=rescueRunwayPoint([0,.18,62]);speed=Math.max(0,14-job.progress*7);job.progress+=dt;
  if(job.progress>2.2||p.distanceTo(target)<1.5){a.landing=null;a.landed=true;a.speed=a.target=0;g.rotation.z=0;$('status').textContent='Landed at rescue airfield. V returns to train.';rescueSpin(a.rig,dt,false);airCamera(a);return;}
 }
 if(!target)target=rescueRunwayPoint([0,33,-175]);
 const dx=target.x-p.x,dz=target.z-p.z,hd=Math.hypot(dx,dz);if(hd>0.15){const desired=Math.atan2(dx,dz),delta=Math.atan2(Math.sin(desired-a.yaw),Math.cos(desired-a.yaw));a.yaw+=T.MathUtils.clamp(delta,-dt*.8,dt*.8);const step=Math.min(hd,speed*dt);p.x+=dx/hd*step;p.z+=dz/hd*step;}
 const floor=rescueGround(p);p.y+=T.MathUtils.clamp(target.y-p.y,-7*dt,8*dt);p.y=Math.max(floor+.18,p.y);a.speed=job.stage==='roll'?speed:Math.min(speed,Math.max(12,hd/Math.max(.01,dt)));a.target=a.speed;g.rotation.y=a.yaw;g.rotation.z=0;rescueSpin(a.rig,dt,true);airCamera(a);
}
function updateAircraft(dt){
 if(!aircraftMode||!playerAircraft)return;
 const a=playerAircraft,g=a.rig.root,p=g.position,plane=a.kind==='plane',key=(...codes)=>codes.some(c=>aircraftKeys.has(c)),turn=(key('KeyD','ArrowRight')?1:0)-(key('KeyA','ArrowLeft')?1:0),up=key('Space'),down=key('ShiftLeft','ShiftRight');
 const thrust=(key('KeyW','ArrowUp')?1:0)-(key('KeyS','ArrowDown')?1:0),load=airCargoCarrier(a);
 if(plane&&a.landing){if(thrust||turn||up||down){a.landing=null;$('status').textContent='Manual flight — landing assist cancelled';}else{updateLandingAssist(a,dt);return;}}
 if(plane){const max=a.landed?18:load?(a.spec?.loaded||32):(a.spec?.speed||42),min=a.landed?0:11;a.target=T.MathUtils.clamp(a.target+thrust*8*dt,min,max);if(up&&a.landed)a.target=Math.max(a.target,14);a.speed+=T.MathUtils.clamp(a.target-a.speed,-10*dt,8*dt);a.yaw+=turn*dt*(a.landed?.48:.27);if(up&&a.speed>=9){p.y+=dt*(a.spec?.climb||5.2);a.landed=false;}if(!a.landed&&down)p.y-=dt*4.4;}
 else{a.target=thrust*(load?(a.spec?.loaded||23):(a.spec?.speed||31));a.speed+=T.MathUtils.clamp(a.target-a.speed,-12*dt,12*dt);a.yaw+=turn*dt*.95;if(up){p.y+=dt*(a.spec?.climb||8.5);a.landed=false;}if(down)p.y-=dt*7;}
 const proposed=p.clone().add(new T.Vector3(Math.sin(a.yaw)*a.speed*dt,0,Math.cos(a.yaw)*a.speed*dt)),floor=rescueGround(proposed),nearRail=industryTrackSamples.some(x=>Math.hypot(x.x-proposed.x,x.z-proposed.z)<6.5);
 let minimum=floor+.18;if(plane&&!rescueAirfieldContains(proposed))minimum=Math.max(minimum,5.5);if(nearRail)minimum=Math.max(minimum,5);if(load)minimum=Math.max(minimum,floor+(plane?3.8:6.3),nearRail?plane?6:8:0);
 if(!plane&&a.landed&&!up){a.speed=0;proposed.x=p.x;proposed.z=p.z;}
 if(plane&&a.landed&&!rescueAirfieldContains(proposed)){a.speed=0;a.target=0;proposed.x=p.x;proposed.z=p.z;}
 proposed.y=T.MathUtils.clamp(proposed.y,minimum,160);p.copy(proposed);a.landed=p.y<=floor+.35&&(!plane||rescueAirfieldContains(p))&&!nearRail;if(a.landed&&Math.abs(a.speed)<.5&&Math.abs(a.target)<.5)a.speed=0;g.rotation.y=a.yaw;g.rotation.z=a.landed?0:-turn*(plane?.2:.1);rescueSpin(a.rig,dt,!a.landed||Math.abs(a.speed)>.5);
 airCamera(a);
}
function initRescueUI(){
 initRescueAirfield();initRecyclingWorks();initRoadGarage();initAirCargoPad();
 recyclingTrackButton=document.createElement('button');recyclingTrackButton.className='recyclingTrackButton';recyclingTrackButton.onclick=requestRecyclingTrack;sidingButton.after(recyclingTrackButton);
 recyclingDepotButton=document.createElement('button');recyclingDepotButton.className='recyclingTrackButton';recyclingDepotButton.onclick=requestRecyclingTrack;routeMenu.append(recyclingDepotButton);
 updateRecyclingRouteButtons();
 addEventListener('keydown',e=>{if(!e.repeat&&e.code==='KeyZ'&&!aircraftMode){e.preventDefault();requestRecyclingTrack();}});
 const panel=document.createElement('div');panel.className='depotRolePanel';depotRolePanel=panel;
 const title=document.createElement('div');title.className='depotRoleTitle';title.textContent='Rescue & rail services';panel.append(title);
 const button=(name,action)=>{const b=document.createElement('button');b.textContent=name;b.onclick=action;panel.append(b);return b;};
 for(const role of DUTY_MODELS.filter(r=>!SERVICE_MODELS.includes(r)))button(DUTY_NAMES[role],()=>selectRescueRail(role));
 const serviceHeading=document.createElement('div');serviceHeading.className='depotRoleTitle';serviceHeading.textContent='Rail service contracts';panel.append(serviceHeading);for(const role of SERVICE_MODELS)button(DUTY_NAMES[role],()=>selectRescueRail(role));
 button('Rescue helicopter',()=>chooseRescueAircraft('helicopter'));button('Rescue plane',()=>chooseRescueAircraft('plane'));
 const help=document.createElement('div');help.className='depotRoleHelp';help.textContent='Choose a role while stopped in the depot. R deploys playable ground vehicle • E operates • M lifts • O unloads • T siren.';panel.append(help);routeMenu.prepend(Object.assign(document.createElement('div'),{textContent:'DEPOT · Choose your service',className:'depotRoleTitle'}));routeMenu.append(panel);
 worksPanel=document.createElement('div');worksPanel.className='worksManifest';$('mission').after(worksPanel);
  rescueFlightPanel=document.createElement('div');rescueFlightPanel.className='rescueFlightPanel';rescueFlightPanel.style.display='none';document.body.append(rescueFlightPanel);
 rescueFlightLabel=document.createElement('div');rescueFlightLabel.className='rescueFlightLabel';rescueFlightPanel.append(rescueFlightLabel);
 const action=document.createElement('button');airResponseButton=action;action.textContent='Deploy rescue / drop supplies (R)';action.onclick=aircraftResponse;rescueFlightPanel.append(action);airCancelButton=document.createElement('button');airCancelButton.textContent='Cancel air assignment';airCancelButton.onclick=cancelAirManualMission;rescueFlightPanel.append(airCancelButton);
 const exit=document.createElement('button');exit.textContent='Return to train (V)';exit.onclick=returnToRail;rescueFlightPanel.append(exit);const landing=document.createElement('button');landing.id='planeLandingButton';landing.textContent='Return & land (L)';landing.onclick=toggleLandingAssist;rescueFlightPanel.append(landing);
 addEventListener('keydown',e=>{if(!aircraftMode&&!activeWorksite&&e.code==='KeyM'){clearanceCraneHeld=true;e.preventDefault();return;}if(!aircraftMode)return;if(e.code==='KeyP'||e.code==='KeyY'||e.code==='KeyN'||e.code==='KeyT')return;e.preventDefault();e.stopImmediatePropagation();if(!e.repeat&&e.code==='KeyR')aircraftResponse();else if(!e.repeat&&e.code==='KeyB'&&airManualMission?.cargo)airCargoAction();else if(!e.repeat&&e.code==='KeyV')returnToRail();else if(!e.repeat&&e.code==='KeyL'&&playerAircraft?.kind==='plane')toggleLandingAssist();else aircraftKeys.add(e.code);},true);addEventListener('keyup',e=>{aircraftKeys.delete(e.code);if(e.code==='KeyM')clearanceCraneHeld=false;},true);addEventListener('blur',()=>{aircraftKeys.clear();clearanceCraneHeld=false;});
 initWorksiteUI();initSirenUI();initIncidentBoard();initSelfRecoveryUI();initRoadGarageUI();initFleetShop();initServiceUI();initProgressSave();
}
function updateRescueUI(){if(selfRecoveryButton)selfRecoveryButton.disabled=health===100||v>.25||!!rescueJob||!!selfRecoveryMission||aircraftMode;if(roadGarageButton){roadGarageButton.disabled=v>.25||!!activeWorksite||aircraftMode||crashed||!!rescueJob;roadGarageButton.textContent=roadStandby?'Deploy / resume road vehicle':'Deploy road vehicle';}updateRoadGarageFleet();if(roadPaidButton)roadPaidButton.disabled=health===100||v>.25||!!rescueJob||!!selfRecoveryMission||aircraftMode;if(!rescueFlightPanel)return;rescueFlightPanel.style.display=aircraftMode?'block':'none';if(airCancelButton)airCancelButton.style.display=aircraftMode&&airManualMission&&!airManualMission.cargo?'inline-block':'none';if(aircraftMode){const a=playerAircraft,p=a.rig.root.position;const landingButton=$('planeLandingButton');if(landingButton){landingButton.style.display=a.kind==='plane'?'inline-block':'none';landingButton.textContent=a.landing?'Cancel assisted landing (L)':'Return & land (L)';}rescueFlightLabel.textContent=(a.spec?a.spec.name.toUpperCase():a.kind==='plane'?'RESCUE AIRCRAFT':'RESCUE HELICOPTER')+' · '+Math.round(Math.abs(a.speed)*3.6)+' km/h · '+Math.round(p.y)+' m '+(a.landed?'· LANDED':'')+(emergency?'\n'+(emergency.major?'MAJOR · ':'')+emergency.kind+' · '+Math.round(Math.hypot(emergency.g.position.x-p.x,emergency.g.position.z-p.z))+' m · '+routeTrackName(incidentTrack(emergency)):'\nWaiting for dispatch')+'\nW/S speed · A/D steer · Space take off / climb · Shift descend\n'+(a.kind==='plane'?(a.landing?'RETURNING TO RUNWAY — '+a.landing.stage:'Plane holds altitude when no climb/descent key is pressed. L returns and lands.'):'Land near the emergency to operate the ground rescue vehicle yourself.');if(airManualMission?.cargo){const c=airManualMission.cargo;rescueFlightLabel.textContent+='\n'+airCargoHUD(airManualMission);if(airResponseButton){airResponseButton.textContent=c.stage==='pickup'?'Attach basket (B / R)':c.stage==='carrying'?'Release at recycling pad (B / R)':'Cargo transfer in progress';airResponseButton.disabled=!['pickup','carrying'].includes(c.stage);}if(landingButton&&airCargoCarrier(a))landingButton.style.display='none';}else{if(airResponseButton){airResponseButton.textContent='Deploy rescue / drop supplies (R)';airResponseButton.disabled=false;}if(airManualMission)rescueFlightLabel.textContent+='\n'+(airManualMission.ready?'Equipment ready — land and stop, then R to control rescue vehicle':'Rescue equipment descending — return to runway');}}}

// V55 rail works: salvage physically follows its wagon, then passes through a recycling line.
function isDutyVehicle(){return DUTY_MODELS.includes(playerModel)&&!SERVICE_MODELS.includes(playerModel);}
function debrisIncident(e){return !!e&&['Fallen tree','Track debris','Rockslide','Cargo spill','Damaged rail','Flood debris','Major rockslide','Major freight derailment','Severe storm washout'].includes(e.kind);}
function signalIncident(e){return !!e&&['Signal failure','Power failure','Widespread signal outage'].includes(e.kind);}
function medicalIncident(e){return e?.kind==='Medical emergency';}
function fireIncident(e){return e?.kind==='Engine fire'||e?.kind==='Lineside fire'||e?.kind==='Major lineside fire';}
function salvageWagon(color=0x596b71){
 const g=new T.Group();box(g,0,.63,0,2.65,.35,9.25,0x37434b);
 for(const x of [-.86,.86])for(const z of [-3,3]){const w=new T.Mesh(new T.CylinderGeometry(.4,.4,.24,12),mat(0x242b2e));w.rotation.z=Math.PI/2;w.position.set(x,.46,z);g.add(w);}
 box(g,0,.87,0,2.55,.18,8.8,color);
 for(const x of [-1.3,1.3]){box(g,x,1.26,0,.13,.72,9,color);for(let z=-4;z<=4;z+=2)box(g,x*1.015,1.28,z,.15,.82,.14,0xb3babe);}
 for(const z of [-4.38,4.38])box(g,0,1.28,z,2.65,.72,.17,color);
 const hold=new T.Group();hold.position.y=.97;g.add(hold);g.userData.cargoHold=hold;return g;
}
function dutyRailBody(role,index){
 const color={Engineering:0xe87926,Fire:0xc93e36,Medical:0xe6e9e6,Recycling:0x318b83,Recovery:0xe5b94f,Clearance:0xdca039,Inspector:0x329f9c,SignalTech:0x8164b6,Supply:0x367db3}[role]||0xe6aa32;
 if(index===2){const wagon=salvageWagon(color);if(role==='Supply'){wagon.userData.serviceCrates=[];for(let i=0;i<5;i++){const m=box(wagon,(i%2-.5)*1.1,1.37,-2.8+Math.floor(i/2)*2.35,.94,.78,1.1,i%2?0xd39b53:0x7a9eb1);m.visible=false;wagon.userData.serviceCrates.push(m);}}return wagon;}
 const g=rescueRailBody(index===0,role==='Clearance'||role==='Engineering');
 for(const m of g.children){if(m.isMesh&&[0xe09c24,0xf5c447].includes(m.material.color.getHex()))m.material=mat(color);}
 if(role==='Fire'&&index===1){industrialCylinder(g,0,1.8,-2,1.02,2.5,0xd5433b);for(const x of [-1.12,1.12])box(g,x,1.85,-2,.12,.32,3.5,0xe6e3d7);box(g,0,3.1,-2,1.3,.12,.12,0x353f43);}
 if(role==='Medical'&&index===1){box(g,0,2.1,-1.8,2.45,1.85,4.8,0xe7eae6);for(const x of [-1.24,1.24]){box(g,x,2.1,-1.8,.05,.28,1.2,0xcc443c);box(g,x,2.1,-1.8,.05,1.2,.28,0xcc443c);}}
 if(role==='Engineering'&&index===1){for(let i=0;i<4;i++)box(g,(i%2-.5)*1.0,1.85,-2.8+Math.floor(i/2)*1.3,.65,.45,1.05,0x737c83);}
 if(role==='Recycling'&&index===1){box(g,0,1.85,-2,2.15,.55,3.8,0x4c8583);for(const x of [-.8,.8])box(g,x,2.18,-2,.4,.16,3.65,0x9ea7a6);}
 if(role==='Inspector'&&index===1){box(g,0,1.75,-1.9,2.3,1.55,3.8,color);const scanner=new T.Group();g.add(scanner);scanner.position.set(0,2.7,-1.9);box(scanner,0,.25,0,1.65,.32,.8,0x8ce4df);box(scanner,0,.45,0,.22,.25,.22,0xf2fcfa);g.userData.scanner=scanner;}
 if(role==='SignalTech'&&index===1){box(g,0,1.75,-1.8,2.4,1.5,3.9,color);for(const x of [-1.23,1.23])for(const z of [-2.8,-1.5])box(g,x,1.8,z,.06,1.1,.9,0x555b6b);}
 if(role==='Supply'&&index===1){box(g,0,1.77,-1.8,2.45,1.5,4,color);for(const x of [-1.23,1.23])box(g,x,1.78,-1.75,.06,1.12,2.1,0xaac6d9);}
 if(index===0){for(const x of [-.7,.7])box(g,x,3.15,1.3,.32,.2,.45,role==='Medical'?0x6bb5f7:0xffbf4b);}
 return g;
}
function playerSalvageHold(){const shell=cars[2].children.find(x=>x.visible&&x.userData.cargoHold);return shell?.userData.cargoHold||null;}
function salvageSlot(index){return new T.Vector3((index%2-.5)*1.17,.28+Math.floor(index/10)*.36,-3.45+(Math.floor(index/2)%5)*1.62);}
function salvageTarget(mesh,hold,index){
 const bb=new T.Box3().setFromObject(mesh),size=bb.getSize(new T.Vector3()),factor=Math.min(1,1.12/Math.max(.01,size.x,size.z),.86/Math.max(.01,size.y)),slot=salvageSlot(index);
 hold.updateWorldMatrix(true,false);return {hold,slot,scale:mesh.scale.clone().multiplyScalar(factor),point:hold.localToWorld(slot.clone())};
}
function storeSalvage(item){
 const m=item.m,hold=item.load.hold;
 if(!m.parent||!hold)return false;
 hold.attach(m);m.position.copy(item.load.slot);m.rotation.set(0,0,0);m.scale.copy(item.load.scale);salvageCargo.push({mesh:m,kind:item.kind||'Recovered material'});
 const i=wrecks.indexOf(m);if(i>=0)wrecks.splice(i,1);return true;
}
function worksSign(g,text,sub,x,y,z){
 const canvas=document.createElement('canvas');canvas.width=512;canvas.height=128;const c=canvas.getContext('2d');c.fillStyle='#183d43';c.fillRect(0,0,512,128);c.fillStyle='#e7f4ec';c.font='bold 35px sans-serif';c.textAlign='center';c.fillText(text,256,51);c.font='25px sans-serif';c.fillText(sub,256,98);
 const s=new T.Sprite(new T.SpriteMaterial({map:new T.CanvasTexture(canvas)}));s.position.set(x,y,z);s.scale.set(22,5.5,1);g.add(s);return s;
}
function initRecyclingWorks(){
 const bounds=[...sceneryClearanceGroups,...depotTracks.map(a=>a.shed)].map(g=>new T.Box3().setFromObject(g)).filter(b=>!b.isEmpty());
 const probe=new T.Group();const candidates=[];
 for(const a of sidings.filter(a=>!a.reverse)){
  const q=a.len*.65,p=a.path.getPointAt(q/a.len),t=a.path.getTangentAt(q/a.len);if(p.y>1.5||p.y<-1.5)continue;
  probe.position.copy(p);probe.rotation.y=Math.atan2(t.x,t.z);probe.updateMatrixWorld(true);
  for(const side of [-1,1])for(const off of [25,32,42,52,65,78]){
   const min=[side*off-13,0,-28],max=[side*off+13,12,28],bb=new T.Box3(new T.Vector3(...min),new T.Vector3(...max)).applyMatrix4(probe.matrixWorld);
   if(!industryBoxClear(probe,min,max)||bounds.some(b=>b.intersectsBox(bb)))continue;
   const distance=((a.start-depotEnd+length)%length);candidates.push({a,q,p:p.clone(),yaw:probe.rotation.y,side,off,score:off*9+Math.abs(distance-1400)*.12});break;
  }
 }
 candidates.sort((a,b)=>a.score-b.score);const slot=candidates[0];if(!slot)return;
 const {a,q,p,yaw,side,off}=slot,g=new T.Group();g.position.copy(p);g.rotation.y=yaw;scene.add(g);g.updateMatrixWorld(true);
 const yard=new T.Group();yard.position.x=side*off;g.add(yard);
 box(yard,0,.04,0,25.6,.08,55,0x69777a);
 // An open-sided train production hall, exterior scrap sorting zone and receiving crane.
 for(const x of [-10,10])for(const z of [1,10,20,26])box(yard,x,4,z,.55,8,.55,0x526775);
 box(yard,0,8.1,13.5,22,.7,29,0x7896a3);
 box(yard,10,3.8,13.5,.42,7.5,28,0x8f9ea3);box(yard,-10,3.8,23,.42,7.5,8,0x8f9ea3);
 for(const z of [0,27])box(yard,0,7.1,z,22,1.55,.55,0x46616f);
 for(const x of [-6.3,-4.65,4.15,5.85])box(yard,x,.22,12,.11,.14,26,0xbbc3c6);
 for(let z=0;z<26;z+=1.05)for(const x of [-5.5,5])box(yard,x,.09,z,2.6,.14,.25,0x554b40);
 const old=dutyRailBody('Recycling',0);yard.add(old);old.position.set(5,0,20);old.rotation.y=Math.PI;old.scale.setScalar(.93);
 const oldParts=[...old.children].filter(m=>m.isMesh),oldPanels=[];for(let i=0;i<5;i++)oldPanels.push(box(yard,5,2.2,17+i*.95,2.7,.55,.82,0x7a7570));
 const crusher=new T.Group();crusher.position.set(0,0,-10);yard.add(crusher);box(crusher,0,1.75,0,5,3.5,6,0x485d61);box(crusher,0,3.45,-.3,4.8,.25,5.5,0xd5a84b);
 const drums=[];for(const x of [-1.12,1.12]){const m=new T.Mesh(new T.CylinderGeometry(.62,.62,4.25,12),mat(0x9da7a9));m.rotation.x=Math.PI/2;m.position.set(x,3.68,0);crusher.add(m);drums.push(m);for(let j=0;j<8;j++){const a=j*Math.PI/4;box(m,Math.cos(a)*.64,0,Math.sin(a)*.64,.16,4.2,.16,0x586468).rotation.y=-a;}}
 const belt=new T.Group();belt.position.set(-5,0,-17);yard.add(belt);box(belt,0,.59,0,3.2,.48,15,0x37494e);const cleats=[];for(let i=0;i<12;i++)cleats.push(box(belt,0,.88,-7+i*1.25,3,.11,.16,0xa4acae));
 const crane=new T.Group();crane.position.set(-side*8,0,-1);yard.add(crane);box(crane,0,.6,0,4,1.1,3.8,0x41616c);industrialCylinder(crane,0,2.3,0,.52,3.4,0xd7b14c);const swing=new T.Group();swing.position.y=4.12;crane.add(swing);box(swing,0,.12,0,1.2,.7,2,0xd3a847);box(swing,0,.28,3.1,.5,.55,7.2,0xe8ba4a);const hook=box(swing,0,-1.1,6.1,.12,2.6,.12,0x4f5556);box(swing,0,-2.4,6.1,.8,.4,.7,0x535d60);
 const assembly=dutyRailBody('Engineering',0);yard.add(assembly);assembly.position.set(-5.5,0,4);assembly.visible=true;const assemblyParts=[...assembly.children].filter(m=>m.isMesh);for(const m of assemblyParts)m.visible=false;
 const receive=new T.Vector3(-side*8,.55,-15);const pad=yard.localToWorld(receive.clone());worksSign(yard,'RAIL RECYCLING WORKS','Unload recovered material — O',0,10,-21);
 worksSign(g,'RECYCLING TRACK','Stop at marker   •   O to unload',side*4,4,0);
 // Decorative striped loading marker is flush with ground and outside rolling-stock height.
 const marker=box(g,side*3.25,.12,0,.35,.035,6,0xf0c35e);marker.userData.routeMarker=true;
 g.updateMatrixWorld(true);sceneryClearanceGroups.push(yard);recyclingWorks={group:g,yard,a,q,side,off,p,receive,pad,drums,cleats,swing,hook,assembly,assemblyParts,oldParts,oldPanels,old};
 // Airborne craft must not land inside this factory.
 rescueStructureBounds.push(new T.Box3().setFromObject(yard));
}
function worksDistance(){const w=recyclingWorks;if(!w)return Infinity;if(onRecyclingTrack())return Math.abs(playerSiding.progress-w.q);
 const remaining=(q)=>((w.a.start-q+length)%length)+w.q;
 if(depotRide)return Math.max(0,depotRide.track.len-depotRide.progress)+remaining(depotEnd);
 if(bt>=0)return Math.max(0,bl-bt)+remaining(be);
 if(playerSiding&&!playerSiding.siding.reverse)return Math.max(0,playerSiding.siding.len-playerSiding.progress)+remaining(playerSiding.siding.end);
 if(!reverse&&!turn)return remaining(d);
 return cars[0].position.distanceTo(w.p);}
function worksRouteStatus(){
 const w=recyclingWorks;if(!w)return 'Recycling works unavailable';
 if(onRecyclingTrack()){const delta=w.q-playerSiding.progress;if(Math.abs(delta)<=12)return 'At unloading marker · stop, then O to unload';return 'Recycling track · '+Math.round(Math.abs(delta))+' m '+(delta<0?'behind':'to unloading marker');}
 if(recyclingSidingRequested&&reverse&&!turn)return 'Recycling track queued · use turnaround junction';
 const dist=worksDistance();return 'Rail Recycling Works · '+Math.round(dist)+' m '+(reverse?'away':'via forward local')+' · '+(recyclingSidingRequested?'route selected':'Z selects track');
}
function beginSalvageDelivery(){
 if(salvageDelivery){$('status').textContent='Hold M to run unloading crane';return false;}
 if(!salvageCargo.length){$('status').textContent='No recovered material aboard';return false;}
 const w=recyclingWorks;if(!w||aircraftMode||!playerSiding||playerSiding.siding!==w.a||Math.abs(playerSiding.progress-w.q)>12||v>.25){$('status').textContent='Select recycling track (Z), stop at the works marker, then press O';return false;}
 salvageDelivery={items:salvageCargo.slice(),elapsed:0,index:0,active:null};$('status').textContent='Unload with M: hold to transfer each piece onto the works conveyor';return true;
}
function worksAccept(mesh,kind='Scrap'){
 const w=recyclingWorks;if(!w){disposeRescueObject(mesh);return;}
 w.yard.attach(mesh);mesh.position.copy(w.receive);const size=new T.Box3().setFromObject(mesh).getSize(new T.Vector3());mesh.scale.multiplyScalar(Math.min(1,1.25/Math.max(.01,size.x,size.z,size.y)));mesh.rotation.set(0,0,0);
 worksScrap.push({mesh,t:0,kind});worksReceived++;
}
function updateRecyclingWorks(dt){
 const w=recyclingWorks;if(!w)return;worksClock+=dt;
 for(const [i,m] of w.drums.entries())m.rotation.y+=dt*(i?2.3:-2.3);for(let i=0;i<w.cleats.length;i++)w.cleats[i].position.z=-7+((i*1.25+worksClock*2.6)%15);
 const job=salvageDelivery;
 if(job){
  const near=playerSiding?.siding===w.a&&Math.abs(playerSiding.progress-w.q)<15&&v<.25&&!aircraftMode;
  if(near&&clearanceCraneHeld){
   const item=job.items[job.index];if(item&&!job.active){job.active={mesh:item.mesh,from:item.mesh.getWorldPosition(new T.Vector3()),scale:item.mesh.scale.clone()};scene.attach(item.mesh);}
   if(job.active){job.elapsed+=dt;const u=Math.min(1,job.elapsed/2.0);job.active.mesh.position.copy(job.active.from).lerp(w.pad,u);job.active.mesh.position.y+=Math.sin(u*Math.PI)*4;w.swing.rotation.y=-w.side*Math.PI/2+Math.sin(u*Math.PI)*1.2;w.hook.position.y=-1.1-Math.sin(u*Math.PI)*.8;
    if(u>=1){worksAccept(job.active.mesh,item.kind);const index=salvageCargo.indexOf(item);if(index>=0)salvageCargo.splice(index,1);job.index++;job.active=null;job.elapsed=0;money+=65;}
   }
   if(job.index>=job.items.length){money+=250;salvageDelivery=null;$('status').textContent='Delivery complete — recovered materials accepted +$'+(job.items.length*65+250);}
  }
  if(!near&&job.active){ // Secure an interrupted load back on the wagon.
   const item=job.items[job.index],hold=playerSalvageHold();if(hold){hold.attach(job.active.mesh);job.active.mesh.position.copy(salvageSlot(Math.max(0,salvageCargo.indexOf(item))));job.active.mesh.scale.copy(job.active.scale);}job.active=null;job.elapsed=0;
  }
 }else{w.swing.rotation.y=.8*Math.sin(worksClock*.55);w.hook.position.y=-1.1+.5*Math.sin(worksClock*.8);}
 // Every item visibly moves through receiving, conveyor and crusher.
 for(let i=worksScrap.length-1;i>=0;i--){const item=worksScrap[i];item.t+=dt;const t=item.t;
  if(t<3)item.mesh.position.copy(w.receive).lerp(new T.Vector3(-5,1,-23),t/3);
  else if(t<9)item.mesh.position.set(-5,1,-23+(t-3)*2.45);
  else if(t<12){item.mesh.position.copy(new T.Vector3(-5,1,-8.3)).lerp(new T.Vector3(0,3.7,-10),(t-9)/3);item.mesh.scale.multiplyScalar(Math.pow(.80,dt));}
  else{disposeRescueObject(item.mesh);worksScrap.splice(i,1);worksProcessed++;worksMaterial++;}
 }
 // Retired stock is dismantled in stages; recovered material produces a new vehicle.
 if(worksMaterial>=4&&!worksBuild){worksMaterial-=4;worksBuild={time:0};w.assembly.position.z=4;w.old.position.z=25;for(const m of w.oldParts)m.visible=true;for(const m of w.oldPanels)m.visible=true;for(const m of w.assemblyParts)m.visible=false;}
 if(worksBuild){worksBuild.time+=dt;const t=worksBuild.time;
  for(let i=0;i<w.assemblyParts.length;i++)w.assemblyParts[i].visible=t>i/w.assemblyParts.length*12;
  w.old.position.z=25-Math.min(5,t*2.5);for(let i=0;i<w.oldParts.length;i++)w.oldParts[i].visible=t<2+i/w.oldParts.length*10;
  for(let i=0;i<w.oldPanels.length;i++){const m=w.oldPanels[i],u=T.MathUtils.clamp((t-2-i*1.7)/3,0,1);m.position.set(5*(1-u),2.2+Math.sin(u*Math.PI)*4+u*1.5,(17+i*.95)*(1-u)-10*u);m.visible=u<1;}
  if(t>12)w.assembly.position.z=4+Math.min(17,(t-12)*2.5);
  if(t>=19){worksBuilt++;worksBuild=null;w.assembly.position.z=21;if(bots.length+branchServiceQueue.length<MAX_AI)branchServiceQueue.push({route:null,roles:['Passenger','Express','Freight'],reverse:false,delay:4});}
 }
 // Automatic crews collect their own materials in support trucks, never deleting debris at the track.
 for(let i=worksTrucks.length-1;i>=0;i--){const tr=worksTrucks[i];tr.t+=dt;const u=Math.min(1,tr.t/tr.duration);let remaining=u*tr.length,k=1;while(k<tr.route.length-1&&remaining>tr.route[k].distanceTo(tr.route[k-1])){remaining-=tr.route[k].distanceTo(tr.route[k-1]);k++;}const a=tr.route[k-1],b=tr.route[k],p=a.clone().lerp(b,Math.min(1,remaining/Math.max(.01,a.distanceTo(b))));tr.g.position.copy(p);tr.g.rotation.y=Math.atan2(b.x-a.x,b.z-a.z);for(const wheel of tr.wheels)wheel.rotation.x+=dt*7;
  if(u>=1){for(const m of tr.loads)if(m.parent)worksAccept(m);disposeRescueObject(tr.g);worksTrucks.splice(i,1);}
 }
}
function worksTruckRoute(from,to){
 // Coarse ground vehicle routing: prefer open land; avoid structure footprints.
 const grid=24,origin=new T.Vector3(Math.floor(Math.min(from.x,to.x)/grid)*grid-240,0,Math.floor(Math.min(from.z,to.z)/grid)*grid-240),width=Math.ceil(Math.abs(from.x-to.x)/grid)+21,height=Math.ceil(Math.abs(from.z-to.z)/grid)+21;
 const cell=p=>[Math.round((p.x-origin.x)/grid),Math.round((p.z-origin.z)/grid)],pos=(x,z)=>new T.Vector3(origin.x+x*grid,0,origin.z+z*grid),key=(x,z)=>z*width+x;
 const [sx,sz]=cell(from),[tx,tz]=cell(to),start=key(sx,sz),end=key(tx,tz),cache=new Map(),blockedCell=(x,z)=>{const k=key(x,z);if(k===start||k===end||Math.hypot(x-tx,z-tz)<2)return false;if(cache.has(k))return cache.get(k);const p=pos(x,z),blocked=rescueStructureBounds.some(b=>p.x>b.min.x-7&&p.x<b.max.x+7&&p.z>b.min.z-7&&p.z<b.max.z+7);cache.set(k,blocked);return blocked;};
 const queue=[{x:sx,z:sz,k:start,g:0,f:Math.hypot(tx-sx,tz-sz)}],best=new Map([[start,0]]),parent=new Map();let found=false;
 for(let steps=0;queue.length&&steps<10000;steps++){queue.sort((a,b)=>b.f-a.f);const n=queue.pop();if(n.k===end){found=true;break;}if(n.g>best.get(n.k))continue;for(const [dx,dz] of [[1,0],[-1,0],[0,1],[0,-1],[1,1],[1,-1],[-1,1],[-1,-1]]){const x=n.x+dx,z=n.z+dz;if(x<0||z<0||x>=width||z>=height||blockedCell(x,z)||dx&&dz&&(blockedCell(n.x+dx,n.z)||blockedCell(n.x,n.z+dz)))continue;const k=key(x,z),g=n.g+Math.hypot(dx,dz);if(best.has(k)&&best.get(k)<=g)continue;best.set(k,g);parent.set(k,n.k);queue.push({x,z,k,g,f:g+Math.hypot(tx-x,tz-z)});}}
 if(!found)return [from,to];const result=[to.clone()];let k=end;while(k!==start){k=parent.get(k);if(k!==start)result.push(pos(k%width,Math.floor(k/width)));}result.push(from.clone());return result.reverse();
}
function autoSalvageTruck(op){
 if(!recyclingWorks||!op.partsStart.length)return false;
 const g=new T.Group();scene.add(g);g.position.copy(op.workPad);box(g,0,.8,0,2.4,.8,6,0x3b5054);box(g,0,1.8,2,2.35,1.65,1.9,0xe1aa49);box(g,0,2.03,3,1.9,.7,.08,0x254653);box(g,0,1.1,-1.1,2.4,.18,3.6,0x7c8888);
 const wheels=[];for(const x of [-1.14,1.14])for(const z of [-2,2]){const m=new T.Mesh(new T.CylinderGeometry(.45,.45,.3,10),mat(0x293236));m.position.set(x,.54,z);m.rotation.z=Math.PI/2;g.add(m);wheels.push(m);}
 const loads=[];for(const item of op.partsStart){const m=item.m;if(!m.parent)continue;g.attach(m);const n=loads.length,dim=new T.Box3().setFromObject(m).getSize(new T.Vector3());m.scale.multiplyScalar(Math.min(1,1.05/Math.max(.01,dim.x,dim.y,dim.z)));m.rotation.set(0,0,0);m.position.set((n%2-.5)*1.1,1.35+Math.floor(n/6)*.3,-2.1+Math.floor(n/2)%3);loads.push(m);const k=wrecks.indexOf(m);if(k>=0)wrecks.splice(k,1);}
 const from=op.workPad.clone(),to=recyclingWorks.pad.clone();const route=worksTruckRoute(from,to);const length=route.reduce((sum,p,i)=>sum+(i?p.distanceTo(route[i-1]):0),0);worksTrucks.push({g,loads,wheels,t:0,from,to,route,duration:Math.max(8,length/23),length});return true;
}
function updateDepotRoleUI(){
 const shown=!!depotRide&&!aircraftMode&&!selfRecoveryMission&&!activeWorksite;routeMenu.style.display=shown?'flex':'none';if(depotRolePanel)depotRolePanel.style.display=shown?'flex':'none';
 updateRecyclingRouteButtons();updateServiceUI();
 if(!worksPanel)return;worksPanel.style.display=(isDutyVehicle()||salvageCargo.length||salvageDelivery||recyclingSidingRequested||onRecyclingTrack())?'block':'none';
 worksPanel.textContent='RECOVERY MANIFEST · '+salvageCargo.length+' pieces aboard\n'+(salvageDelivery?'Hold M to unload · '+salvageDelivery.index+'/'+salvageDelivery.items.length:worksRouteStatus())+'\nRecycled '+worksProcessed+' · New trains '+worksBuilt;
 if(isDutyVehicle())$('mission').textContent=DUTY_NAMES[playerModel]+' · '+(salvageCargo.length?'Deliver scrap to Rail Recycling Works':'Respond to emergencies (R)')+' | Revenue $'+money;
}
function requestHornYield(siren=false,owner=playerSignalOwner){
 if(owner===playerSignalOwner&&(aircraftMode||activeWorksite))return;if(owner===playerSignalOwner&&!siren&&signalDispatchTime-hornClock<2)return;if(owner===playerSignalOwner)hornClock=signalDispatchTime;
 const loc=signalPosition(owner);if(!loc)return;const p=owner===playerSignalOwner?cars[0].position:owner.cars[0].position,range=siren?1250:600;
 const red=signalRed(owner),blockers=new Set(red?[...red.block.occupants,...[...red.block.conflicts].flatMap(b=>[...b.occupants]),red.block.reserved]:[]);
 const ahead=[];for(const b of bots){if(b===owner||b.wrecked||b.finished)continue;const l=signalPosition(b);if(!l)continue;const dist=l.track===loc.track?incidentTravelDistance(loc.track,loc.q,l.q,loc.dir):Infinity;if((dist>0&&dist<range&&l.dir===loc.dir)||blockers.has(b)&&b.cars[0].position.distanceTo(p)<range)ahead.push({b,l,dist});}
 ahead.sort((a,b)=>a.dist-b.dist);let count=0,diverted=0;
 for(const {b,l} of ahead.slice(0,siren?7:4)){b.hornUntil=signalDispatchTime+(siren?75:45);b.wait=Math.min(b.wait||0,siren?.5:1.5);count++;
  if(!l.track.loop||b.siding||b.turn||b.depot)continue;
  const choices=sidings.filter(a=>a.reverse===b.reverse&&a!==recyclingWorks?.a&&playerSiding?.siding!==a&&!isEmergencyProtected(a.signalTrack.blocks[0])&&!bots.some(o=>o!==b&&(o.siding===a||o.hornSiding===a&&o.hornUntil>signalDispatchTime))).map(a=>({a,dist:incidentTravelDistance(l.track,l.q,a.start,1)})).filter(x=>x.dist>12&&x.dist<range).sort((a,b)=>a.dist-b.dist);
  if(choices.length){b.hornSiding=choices[0].a;diverted++;}
 }
 if(owner===playerSignalOwner&&!activeWorksite)$('status').textContent=count?(siren?'Siren priority: ':'Horn acknowledged: ')+count+' train'+(count===1?'':'s')+' requested to clear'+(diverted?' via passing sidings':' when signals permit'):(siren?'Siren active — priority requested':'Horn sounded · no trains ahead in range');
}

// V56 emergency possession: every block intersecting a worksite is closed, including nearby parallel lines.
const EMERGENCY_RADIUS=72;
let protectionCache=new Map(),activeProtection=[],activeProtectedBlocks=new Set(),protectionRevision=0;
function buildProtectionArea(point,radius=EMERGENCY_RADIUS){
 const blocks=new Set(),byTrack=new Map(),cx=Math.floor(point.x/SIGNAL_CELL),cz=Math.floor(point.z/SIGNAL_CELL),n=Math.ceil(radius/SIGNAL_CELL)+1;
 for(let x=cx-n;x<=cx+n;x++)for(let z=cz-n;z<=cz+n;z++)for(const sample of signalGrid.get(x+','+z)||[]){
  if(Math.abs(sample.p.y-point.y)>4.2||Math.hypot(sample.p.x-point.x,sample.p.z-point.z)>radius)continue;
  const b=sample.block;blocks.add(b);if(!byTrack.has(b.track))byTrack.set(b.track,[]);byTrack.get(b.track).push(sample.q);
 }
 const intervals=new Map();
 for(const [track,qs] of byTrack){qs.sort((a,b)=>a-b);const ranges=[];for(const q of qs){const last=ranges[ranges.length-1];if(last&&q<=last.end+6)last.end=q;else ranges.push({start:q,end:q});}for(const r of ranges){r.start=Math.max(0,r.start-2);r.end=Math.min(track.len,r.end+2);}intervals.set(track,ranges);}
 return {point:point.clone(),radius,blocks,intervals};
}
function protectionIntervalDistance(area,loc){
 const ranges=area.intervals.get(loc.track);if(!ranges)return Infinity;let min=Infinity;
 for(const r of ranges){if(loc.q>=r.start&&loc.q<=r.end)return 0;const delta=incidentTravelDistance(loc.track,loc.q,loc.dir>0?r.start:r.end,loc.dir);if(delta>=0)min=Math.min(min,delta);}
 return min;
}
function protectedBlockSources(block){const sources=new Set(block?.protection||[]);if(block)for(const other of block.conflicts)for(const source of other.protection||[])sources.add(source);return sources;}
function isEmergencyProtected(block){if(!block)return false;if(block.protection?.size)return true;for(const x of block.conflicts)if(x.protection?.size)return true;return false;}
function isProtectedBy(block,owner){return protectedBlockSources(block).has(owner);}
function refreshEmergencyProtection(){
 const targets=[];for(const e of incidentList())targets.push({key:e,p:e.g.position,radius:incidentRadius(e)});
 for(const b of bots)if(b.wrecked&&!b.finished)targets.push({key:b,p:b.cars[0].position});
 if(crashed||selfRecoveryMission)targets.push({key:playerSignalOwner,p:cars[0].position});
 for(const w of roadActiveAccess())targets.push(roadPossession(w));
 for(const op of rescueOperations)if(op.finished&&op.phase==='return'&&op.crew.length)targets.push({key:op,p:op.point,radius:incidentRadius(op.target)});if(activeWorksite&&!worksiteNearDock(activeWorksite))targets.push({key:activeWorksite,p:activeWorksite.rig.g.position,radius:22});
 const current=new Set(targets.map(x=>x.key));let changed=targets.length!==protectionCache.size;
 for(const key of [...protectionCache.keys()])if(!current.has(key)){protectionCache.delete(key);changed=true;}
 for(const {key,p,radius,corridor} of targets){const old=protectionCache.get(key);if(!old||old.point.distanceToSquared(p)>(radius?25:9)){protectionCache.set(key,corridor?buildSelfRecoveryAccess(corridor):buildProtectionArea(p,radius||EMERGENCY_RADIUS));changed=true;}}
 if(changed){
  for(const b of activeProtectedBlocks)b.protection?.clear();activeProtectedBlocks.clear();
  activeProtection=[];for(const [key,area] of protectionCache){activeProtection.push({key,...area});for(const b of area.blocks){if(!b.protection)b.protection=new Set();b.protection.add(key);activeProtectedBlocks.add(b);}}
  protectionRevision++;
 }
}
function emergencyBoundaryDistance(owner){
 const loc=signalPosition(owner);if(!loc)return Infinity;let min=Infinity;
 for(const area of activeProtection){if(area.key===owner||area.key===emergencyPassTarget(owner))continue;min=Math.min(min,protectionIntervalDistance(area,loc));}
 return min;
}
function emergencyNearby(point,margin=0){return activeProtection.some(a=>(a.corridor||[a.point]).some(p=>Math.abs(p.y-point.y)<4.2&&Math.hypot(p.x-point.x,p.z-point.z)<a.radius+margin));}
function incidentPossessionSafe(point,radius=EMERGENCY_RADIUS){
 const area=buildProtectionArea(point,radius);
 if(!area.blocks.size)return false;
 // Avoid placing a fresh emergency inside any train's stopping distance, including on parallel routes.
 for(const owner of [playerSignalOwner,...bots,...rescueRailVehicles]){
  if(owner.finished||owner.wrecked)continue;const cs=owner===playerSignalOwner?cars:owner.cars;
  if(cs.some(c=>Math.abs(c.position.y-point.y)<4.2&&Math.hypot(c.position.x-point.x,c.position.z-point.z)<radius+8))return false;
  const loc=signalPosition(owner);if(!loc)continue;
  const d=protectionIntervalDistance(area,loc),speed=owner===playerSignalOwner?v:owner.speed,brakeRate=owner===playerSignalOwner?trainSpec().brake:roleSpec(owner.type).brake;
  const reach=speed*speed/(2*Math.max(.15,brakeRate))+18;if(d<reach)return false;
 }
 return true;
}
function heldByEmergency(owner,depth=0,seen=new Set()){
 if(depth>8||seen.has(owner))return false;seen.add(owner);
 const red=signalRed(owner);if(emergencyBoundaryDistance(owner)<70||red&&isEmergencyProtected(red.block)&&red.dist<240)return true;
 if(!red||red.dist>120)return false;
 for(const b of [red.block,...red.block.conflicts])for(const blocker of b.occupants)if(blocker!==owner&&bots.includes(blocker)&&heldByEmergency(blocker,depth+1,seen))return true;
 return false;
}
function drawEmergencyPossessions(){
 if(!ctx||!mapTransform)return;
 for(const a of activeProtection){
  if(a.corridor){const r=Math.max(2,a.radius*mapTransform.scale);ctx.fillStyle='#4cdfb83d';ctx.beginPath();
   for(const p of a.corridor){const [x,y]=mapPoint(p);if(mapVisible(x,y,-r)){ctx.moveTo(x+r,y);ctx.arc(x,y,r,0,Math.PI*2);}}ctx.fill();continue;}
  const [x,y]=mapPoint(a.point),r=a.radius*mapTransform.scale;if(!mapVisible(x,y,-r))continue;ctx.fillStyle='#f34c4c24';ctx.strokeStyle='#f36f64';ctx.lineWidth=1.2;ctx.beginPath();ctx.arc(x,y,Math.max(2,r),0,Math.PI*2);ctx.fill();ctx.stroke();}
 if(localMap){for(const b of activeProtectedBlocks){const [x,y]=mapPoint(b.p);if(!mapVisible(x,y,4))continue;ctx.fillStyle='#f55d60';ctx.fillRect(x-2,y-2,4,4);}}
}
// V56 hands-on emergency operations. The player drives a small recovery/service machine.
let activeWorksite=null,worksitePanel=null,worksiteTitle=null,worksiteReadout=null,worksiteHint=null,worksiteKeys=new Set(),worksiteActionButton=null,worksiteLiftButton=null;
function worksiteVehicle(kind){
 const g=new T.Group();scene.add(g);const color=kind==='fire'?0xd74b40:kind==='medical'?0xe9eee8:kind==='signal'?0xe47b32:0xe2b448;
 box(g,0,.58,0,1.95,.52,3.45,0x425156);for(const x of [-.94,.94]){box(g,x,.39,0,.44,.62,3.3,0x283436);for(const z of [-1.1,0,1.1]){const w=new T.Mesh(new T.CylinderGeometry(.31,.31,.15,10),mat(0x71777a));w.rotation.z=Math.PI/2;w.position.set(x*1.18,.36,z);g.add(w);}}
 box(g,0,1.0,-.65,1.65,.51,1.55,color);box(g,0,1.68,-.72,1.55,.89,1.35,0x254552);box(g,0,2.17,-.72,1.73,.17,1.52,color);
 for(const x of [-.67,.67]){box(g,x,1.8,.01,.09,.7,.1,color);box(g,x,1.08,1.32,.23,.23,.12,0xfaf0cf);}box(g,0,2.34,-.55,.35,.18,.35,0xffc653);
 const mast=new T.Group();mast.position.set(0,.38,.85);g.add(mast);for(const x of [-.72,.72])box(mast,x,1.1,0,.13,2.15,.14,0x596870);
 const lift=new T.Group();lift.position.set(0,.2,0);mast.add(lift);
 box(lift,0,.25,.16,1.58,.42,.13,0xc7a33b);for(const x of [-.56,.56])box(lift,x,.06,.9,.23,.16,1.65,0x7b8688);
 const hold=new T.Group();hold.position.set(0,.25,.83);lift.add(hold);
 if(kind==='medical'){box(g,0,1.08,-1.05,1.2,.30,1.18,0xdcddd0);box(g,-.87,1.15,-.9,.06,.16,.56,0xc8433a);box(g,-.87,1.15,-.9,.06,.58,.16,0xc8433a);}
 if(kind==='fire'){industrialCylinder(g,0,1.25,.32,.52,.9,0xc64b3d);box(g,0,1.64,.9,.23,.23,1.02,0x475960);}
 const spray=new T.Group();scene.add(spray);const droplets=[];for(let i=0;i<16;i++){const m=new T.Mesh(new T.SphereGeometry(.095+(i%3)*.025,6,4),new T.MeshBasicMaterial({color:0x8dd6f3,transparent:true,opacity:.68}));spray.add(m);droplets.push(m);}spray.visible=false;
 return {g,mast,lift,hold,spray,droplets};
}
function worksiteMarker(color,r=1.6){
 const m=new T.Mesh(new T.RingGeometry(r-.12,r,32),new T.MeshBasicMaterial({color,transparent:true,opacity:.82,side:T.DoubleSide,depthWrite:false}));m.rotation.x=-Math.PI/2;m.position.y=.07;scene.add(m);return m;
}
function worksiteDock(){
 const car=cars[2],yaw=car.rotation.y,base=car.position,options=[];
 for(const side of [1,-1])for(const off of [5.5,8,11,15]){const p=base.clone().add(new T.Vector3(Math.cos(yaw)*off*side,0,-Math.sin(yaw)*off*side));p.y=base.y;if(rescueGround(p)>p.y+1.5)continue;if([...bots,...rescueRailVehicles].some(b=>b.cars.some(c=>c.position.distanceTo(p)<5)))continue;options.push(p);}
 return options[0]||base.clone().add(new T.Vector3(Math.cos(yaw)*7,0,-Math.sin(yaw)*7));
}
function worksiteTargetMarker(w){
 if(w.selfRecovery){selfRecoveryTarget(w);return;}
 let p=w.op.point;
 if(w.transfer)p=w.transfer.targetPoint||p;
 else if(w.returnReady||w.cargo.length>=fleetRoadCapacity(w))p=w.dock;
 else if(w.op.kind==='debris'||w.op.parts.length>0){const available=w.items.filter(i=>i.state==='ground');if(available.length)p=available.sort((a,b)=>a.m.getWorldPosition(new T.Vector3()).distanceTo(w.rig.g.position)-b.m.getWorldPosition(new T.Vector3()).distanceTo(w.rig.g.position))[0].m.getWorldPosition(new T.Vector3());else p=w.dock;}
 else if(w.patient?.carried)p=w.dock;
 else if(w.patient)p=w.patient.g.position;
 else if(w.repairs?.length){const next=w.repairs.find(x=>!x.done);p=next?next.g.position:w.dock;}
 w.target.copy(p);w.targetRing.position.set(p.x,p.y+.08,p.z);
}
function startManualWorksite(op,roadDriver=null){
 const dock=op.restoreDock|| (op.roadMission?op.roadMission.site.dock.clone():op.airMission?op.airMission.pad.clone():worksiteDock()),rig=roadDriver?.rig||(op.roadMission?roadRescueRig(op.roadMission.role):worksiteVehicle(op.kind)),yaw=roadDriver?roadDriver.yaw:Math.atan2(op.point.x-dock.x,op.point.z-dock.z);
 if(!roadDriver)rig.g.position.copy(dock);rig.g.rotation.y=yaw;
 const w={op,rig,dock,yaw,speed:0,raised:false,items:op.parts.filter(m=>m.parent).map(m=>({m,state:'ground',kind:op.target.kind||'Recovered wreck material'})),cargo:[],transfer:null,target:op.point.clone(),targetRing:worksiteMarker(0xffcb52,1.75),dockRing:worksiteMarker(0x69e7a3,3),repairs:[],patient:null,returnReady:false,clock:0,message:'Drive the service vehicle to the marked incident.'};
 if(op.airMission||op.roadMission){w.airRecovery=true;w.roadRecovery=!!op.roadMission;
  const dump=w.roadRecovery?op.roadMission.site.dump:airBasketLocation(dock,yaw);w.airSkip=w.roadRecovery?selfRecoverySkip({dump}):airCargoBasket(dump);op.workPad.copy(dump);
  if(w.roadRecovery){if(roadDriver)w.freeReturn={role:roadDriver.roadRole,home:roadDriver.dock.clone()};w.site=op.roadMission.site;w.accessKey={roadAccess:true};w.accessPoints=roadAccessPoints(w.site);w.priorityAudit=0;w.priorityCleared=0;w.roadSpec=ROAD_ROLES[op.roadMission.role];}
  w.message=w.roadRecovery?'Road access reserved. Drive to the incident; return to the green field pad to unload.':'Air rescue vehicle deployed. Drive to the marked worksite and recover materials.';}w.dockRing.position.set(dock.x,dock.y+.1,dock.z);op.phase='manual';op.stage=0;op.manualWorksite=true;op.playerLoad=!w.airRecovery&&!!op.parts.length;op.partsStart=w.items;op.worksite=w;activeWorksite=w;
 if(!w.items.length&&op.kind==='medical'){
  const g=new T.Group();scene.add(g);g.position.copy(rescueLanding(op.point,op.track,op.q));box(g,0,.48,0,.8,.12,2.0,0xeee6d7);for(const x of [-.35,.35])box(g,x,.47,0,.07,.10,2.25,0xd49d44);box(g,0,.67,-.10,.52,.28,1.4,0x73a19b);const head=new T.Mesh(new T.SphereGeometry(.17,9,6),mat(0xd6b58b));head.position.set(0,.72,.76);g.add(head);w.patient={g,carried:false};
 }else if(!w.items.length&&op.kind!=='fire'){
  const [p,t]=op.track?rescueTrackPoint(op.track,op.q):[op.point,new T.Vector3(0,0,1)];for(let i=0;i<(op.target.major?6:3);i++){const g=new T.Group();scene.add(g);const side=i%2?-1:1;g.position.copy(p).add(new T.Vector3(t.z*side*3,0,-t.x*side*3)).addScaledVector(t,(i-(op.target.major?2.5:1))*(op.target.major?6:8));box(g,0,.52,0,.6,1.04,.6,0x53676a);const lamp=new T.Mesh(new T.BoxGeometry(.36,.22,.36),new T.MeshStandardMaterial({color:0xe59d35,emissive:0x784f04}));lamp.position.y=1.13;g.add(lamp);w.repairs.push({g,lamp,progress:0,done:false});}
 }else if(op.kind==='fire'){for(const f of op.target.g.children)if(f.userData.flame)f.userData.heat=1;}
 heldDriveKeys.clear();worksiteKeys.clear();stop();worksiteTargetMarker(w);$('status').textContent='Worksite vehicle deployed. You have control.';
 return w;
}
function worksiteNearDock(w){return w.rig.g.position.distanceTo(w.dock)<7;}
function worksiteCanMove(p,w){
 if(w.roadFreeDrive)return roadFreeCollision(p,w);if(w.selfRecovery)return selfRecoveryCanMove(p,w);if(w.roadRecovery)return p.distanceTo(w.site.anchor)<150&&selfRecoveryClear(p,w.site.boxes,1.38,true);
 if(Math.abs(p.y-w.dock.y)>3.5||p.distanceTo(w.op.point)>Math.max(350,w.dock.distanceTo(w.op.point)+75)&&p.distanceTo(w.dock)>40)return false;
 // Allow crossing the protected track, but not train bodies or buildings.
 for(const b of [playerSignalOwner,...bots,...rescueRailVehicles]){const cs=b===playerSignalOwner?cars:b.cars;for(const c of cs){if(c.position.distanceTo(p)<3.1)return false;const dx=p.x-c.position.x,dz=p.z-c.position.z,side=Math.abs(dx*Math.cos(c.rotation.y)-dz*Math.sin(c.rotation.y)),ahead=Math.abs(dx*Math.sin(c.rotation.y)+dz*Math.cos(c.rotation.y));if(Math.abs(p.y-c.position.y)<2.5&&side<2.25&&ahead<5.75)return false;}}
 if(rescueGround(p)>p.y+2.2)return false;return true;
}
function worksiteToggleLift(){const w=activeWorksite;if(w?.roadFreeDrive){if(['recovery','clearance','engineering'].includes(fleetRoadBase(w.roadRole)))w.raised=!w.raised;return;}if(w?.selfRecovery)return;if(!w||w.transfer||w.op.kind==='fire'||w.patient||w.repairs.length&&!w.items.length)return;w.raised=!w.raised;w.message=w.raised?'Forks raised. Carry material back to the wagon.':'Forks lowered. Approach debris and press E.';}
function worksiteTransfer(w,item,mode){
 const m=item.m;scene.attach(m);const from=m.position.clone(),scale=m.scale.clone();
 let hold,slot,targetScale;
 if(mode==='pick'){hold=w.rig.hold;const i=w.cargo.length;slot=new T.Vector3((i%2-.5)*.83,.23+Math.floor(i/2)*.24,.05);const bb=new T.Box3().setFromObject(m).getSize(new T.Vector3());targetScale=m.scale.clone().multiplyScalar(Math.min(1,.8/Math.max(.01,bb.x,bb.y,bb.z)));item.state='lifting';}
 else if(w.airRecovery){hold=w.airSkip;const n=w.items.filter(x=>x.state==='stored').length;slot=new T.Vector3((n%4-1.5)*.62,.5+Math.floor(n/16)*.24,(Math.floor(n/4)%4-1.5)*.88);const bb=new T.Box3().setFromObject(m).getSize(new T.Vector3());targetScale=m.scale.clone().multiplyScalar(Math.min(1,.65/Math.max(.05,bb.x,bb.y,bb.z)));}else{const target=salvageTarget(m,playerSalvageHold(),salvageCargo.length);hold=target.hold;slot=target.slot;targetScale=target.scale;item.load=target;item.state='unloading';}
 w.transfer={item,mode,m,from,scale,hold,slot,targetScale,t:0,targetPoint:hold.localToWorld(slot.clone())};
}
function worksiteAction(){
 const w=activeWorksite;if(!w||w.transfer)return false;if(w.selfRecovery)return selfRecoveryAction(w);if(w.roadFreeDrive)return roadFreeRespond(w);const p=w.rig.g.position;
 if(Math.abs(w.speed)>1.1){w.message='Release W/S and stop the vehicle before working.';return false;}
 if(w.returnReady){if(worksiteNearDock(w)){finishManualWorksite(w);return true;}w.message='Return to the green wagon marker to release the railway.';return false;}
 if(w.items.length){
  if(worksiteNearDock(w)&&w.cargo.length){if(!w.raised){w.message='M: raise the loaded forks before unloading.';return false;}worksiteTransfer(w,w.cargo[0],'unload');return true;}
  if(w.raised){w.message='M: lower the forks to collect debris.';return false;}
  if(w.cargo.length>=fleetRoadCapacity(w)){w.message='Loader full. Raise forks and return to wagon.';return false;}
  const near=w.items.filter(i=>i.state==='ground').map(i=>({i,p:i.m.getWorldPosition(new T.Vector3())})).sort((a,b)=>a.p.distanceTo(p)-b.p.distanceTo(p))[0];
  if(!near||near.p.distanceTo(p)>5.5){w.message='Drive close to highlighted debris, then press E.';return false;}
  worksiteTransfer(w,near.i,'pick');return true;
 }
 if(w.patient){
  if(!w.patient.carried&&p.distanceTo(w.patient.g.position)<5.5){w.rig.hold.attach(w.patient.g);w.patient.g.position.set(0,.7,0);w.patient.g.rotation.set(0,0,0);w.patient.carried=true;w.message='Patient aboard. Deliver to the green wagon marker.';return true;}
  if(w.patient.carried&&worksiteNearDock(w)){disposeRescueObject(w.patient.g);w.patient=null;w.returnReady=true;w.message='Passenger delivered. Press E to secure the site and reopen the line.';return true;}
  w.message=w.patient.carried?'Return the patient to the wagon.':'Approach the stretcher and press E.';return false;
 }
 w.message=w.op.kind==='fire'?'Aim the front of the vehicle at flames and hold E.':'Drive close to an amber repair marker and hold E.';return false;
}
function updateWorksiteTransfer(w,dt){
 const tr=w.transfer;if(!tr)return;tr.t+=dt;const u=Math.min(1,tr.t/(tr.mode==='pick'?.65:1.25));tr.targetPoint.copy(tr.hold.localToWorld(tr.slot.clone()));tr.m.position.copy(tr.from).lerp(tr.targetPoint,u);tr.m.position.y+=Math.sin(u*Math.PI)*(tr.mode==='pick'?.75:2.0);tr.m.scale.copy(tr.scale).lerp(tr.targetScale,u);
 if(tr.mode==='unload'){const sh=cars[1].children.find(x=>x.visible&&x.userData.crane);if(sh){sh.userData.crane.rotation.y=.6*Math.sin(u*Math.PI*2);sh.userData.arm.rotation.x=.3*Math.sin(u*Math.PI);}}
 if(u<1)return;
 tr.hold.attach(tr.m);tr.m.position.copy(tr.slot);tr.m.rotation.set(0,0,0);tr.m.scale.copy(tr.targetScale);
 if(tr.mode==='pick'){tr.item.state='carried';w.cargo.push(tr.item);w.message=w.cargo.length>=fleetRoadCapacity(w)?'Full load. M raises forks; return to the wagon.':'Piece collected. Collect more or return to wagon.';}
 else{tr.item.state='stored';if(!w.airRecovery)storeSalvage(tr.item);tr.item.stored=true;w.cargo.splice(w.cargo.indexOf(tr.item),1);w.message=w.airRecovery?(w.roadRecovery?'Debris placed in the road rescue scrap skip.':'Debris loaded into the airlift basket.'):'Debris loaded onto the train.';}
 w.transfer=null;
 if(tr.mode==='unload'&&w.cargo.length&&worksiteNearDock(w))worksiteTransfer(w,w.cargo[0],'unload');
 if(w.items.every(i=>i.state==='stored')){w.returnReady=true;w.message=w.op.airMission?'Basket full. Press E at the service pad to return to your aircraft for pickup.':'All debris loaded. Press E at the wagon to secure the site and reopen the signals.';}
}
function updateManualWorksite(op,dt){
 const w=op.worksite;if(!w||activeWorksite!==w)return;w.clock+=dt;
 const rig=w.rig,p=rig.g.position,key=(...codes)=>codes.some(c=>worksiteKeys.has(c)),thrust=(key('KeyW','ArrowUp')?1:0)-(key('KeyS','ArrowDown')?1:0),turn=(key('KeyD','ArrowRight')?1:0)-(key('KeyA','ArrowLeft')?1:0);
 const creep=key('ShiftLeft','ShiftRight'),hardBrake=key('Space');const targetSpeed=w.transfer||hardBrake?0:thrust*(creep?3.4:w.selfRecovery?w.spec.speed*(w.cargo.length?.78:1):w.roadRecovery||w.roadFreeDrive?w.roadSpec.speed*(w.cargo.length?.7:1):w.cargo.length?10:14);if(hardBrake)w.speed=0;else w.speed+=T.MathUtils.clamp(targetSpeed-w.speed,-28*dt,14*dt);w.yaw+=turn*dt*(Math.abs(w.speed)<1?1.85:1.35);rig.g.rotation.y=w.yaw;
 const next=p.clone().add(new T.Vector3(Math.sin(w.yaw)*w.speed*dt,0,Math.cos(w.yaw)*w.speed*dt));if(worksiteCanMove(next,w))p.copy(next);else w.speed=0;
 rig.lift.position.y+=((w.raised?1.45:.20)-rig.lift.position.y)*Math.min(1,dt*5);
 const using=key('KeyE')&&Math.abs(w.speed)<1.2;
 if(w.selfRecovery){updateSelfRecoveryWork(w,dt,using);return;}if(w.roadFreeDrive){roadFreeNavigation(w,dt);return;}
 updateWorksiteTransfer(w,dt);
 if(op.kind==='fire'&&!w.returnReady){
  const flames=op.target.g.children.filter(m=>m.userData.flame&&m.userData.heat>0);let sprayed=false;
  for(const f of flames){const q=f.getWorldPosition(new T.Vector3()),dx=q.x-p.x,dz=q.z-p.z,dist=Math.hypot(dx,dz),alignment=(dx*Math.sin(w.yaw)+dz*Math.cos(w.yaw))/Math.max(.1,dist);if(using&&dist<14&&alignment>.53){f.userData.heat=Math.max(0,f.userData.heat-dt*(w.roadSpec===ROAD_ROLES.fireTanker?1.05:.65));f.visible=f.userData.heat>0;sprayed=true;}}
  rig.spray.visible=using;if(using){for(let i=0;i<rig.droplets.length;i++){const t=(i/rig.droplets.length+w.clock*.75)%1,d=1.8+t*11;rig.droplets[i].position.set(p.x+Math.sin(w.yaw)*d+Math.cos(w.yaw)*Math.sin(t*17)*.3,p.y+1.8+t*1.2-Math.pow(t,2)*2,p.z+Math.cos(w.yaw)*d-Math.sin(w.yaw)*Math.sin(t*17)*.3);}}if(sprayed)w.message='Water flowing — sweep the remaining flames.';
  if(!op.target.g.children.some(m=>m.userData.flame&&m.userData.heat>0)){w.returnReady=true;rig.spray.visible=false;w.message='Fire extinguished. Return to wagon and press E to release signals.';}
 }
 if(w.repairs.length&&!w.returnReady){
  const near=w.repairs.find(r=>!r.done&&r.g.position.distanceTo(p)<5.5);
  if(near&&using){near.progress=Math.min(1,near.progress+dt*(w.roadSpec===ROAD_ROLES.engineer4x4?1.3:.8));w.message='Repairing equipment · '+Math.round(near.progress*100)+'%';if(near.progress>=1){near.done=true;near.lamp.material.color.setHex(0x47cf82);near.lamp.material.emissive.setHex(0x178d42);w.message='Equipment restored. Move to next amber marker.';}}
  if(w.repairs.every(r=>r.done)){w.returnReady=true;w.message='Repairs complete. Return to wagon and press E.';}
 }
 worksiteTargetMarker(w);
}
function finishManualWorksite(w){
 if(activeWorksite!==w||!worksiteNearDock(w)||w.transfer||!w.returnReady)return false;
 activeWorksite=null;worksiteKeys.clear();w.op.manualWorksite=false;w.op.crewTime=0;w.op.crew=[];w.op.worksite=null;
 // Stow the driveable vehicle once parked beside the wagon. No cargo is discarded.
 if(!w.freeReturn){disposeRescueObject(w.rig.g);disposeRescueObject(w.rig.spray);}disposeRescueObject(w.targetRing);disposeRescueObject(w.dockRing);for(const r of w.repairs)disposeRescueObject(r.g);
 if(w.patient)disposeRescueObject(w.patient.g);
 const airCargo=w.op.airMission?prepareAirCargo(w):null;completeRescueOperation(w.op);if(w.airRecovery){if(w.airSkip&&!airCargo)disposeRescueObject(w.airSkip);if(w.roadRecovery){sirenOn=false;if(w.freeReturn){roadDriveSession(w.freeReturn.role,w.rig,w.yaw,w.freeReturn.home);$('status').textContent='Road rescue complete. Continue driving your vehicle.';}else $('status').textContent='Road rescue complete — materials secured and railway reopened.';}else finishAirManualMission(w.op.airMission);}else $('status').textContent='Worksite secured. Railway protection released.';refreshEmergencyProtection();signalRefresh();return true;
}
function parkManualWorksite(){
 const w=activeWorksite;if(!w)return false;if(w.roadFreeDrive)return parkRoadDrive(w);if(w.airRecovery){if(w.returnReady)return finishManualWorksite(w);w.message='Finish the air rescue worksite before returning to the aircraft.';return false;}if(w.selfRecovery){w.message='Complete all manual recovery tasks and return to the green marker before returning to the train.';if(w.returnReady)return finishSelfRecovery(w);return false;}
 if(w.returnReady)return finishManualWorksite(w);
 if(!worksiteNearDock(w)||w.cargo.length||w.transfer||w.patient?.carried){w.message='Return to the green wagon marker with empty forks before leaving the vehicle.';return false;}
 // The worksite remains closed, and its unfinished mission can be resumed. The train stays parked.
 activeWorksite=null;worksiteKeys.clear();w.op.parked=true;w.rig.spray.visible=false;$('status').textContent='Worksite vehicle parked. Press R to resume your reserved worksite.';return true;
}
function handOverWorksite(){
 const w=activeWorksite;if(w?.roadFreeDrive||w?.selfRecovery||w?.airRecovery){w.message='Manual recovery must be completed by you.';return false;}if(!w||!worksiteNearDock(w)||w.transfer||w.cargo.length||w.patient?.carried){if(w)w.message='Return to the green marker with empty forks before handing over.';return false;}
 const op=w.op;activeWorksite=null;worksiteKeys.clear();disposeRescueObject(w.rig.g);disposeRescueObject(w.rig.spray);disposeRescueObject(w.dockRing);disposeRescueObject(w.targetRing);for(const r of w.repairs)disposeRescueObject(r.g);if(w.patient)disposeRescueObject(w.patient.g);
 if(op.request==='bot')op.target.debris=(op.target.debris||[]).filter(m=>!w.items.some(i=>i.stored&&i.m===m));const at=rescueOperations.indexOf(op);if(at>=0)rescueOperations.splice(at,1);op.target.rescueOperation=null;op.target.playerClaim=false;op.target.claimAway=0;
 if(op.request==='incident'){op.target.remaining=8;op.target.automatic=true;}else{op.target.recovery=8;op.target.autoRecovery=true;}
 startRescueOperation(op.request,op.target,true,'dispatch');$('status').textContent='Worksite handed over to automatic ground team. Collected cargo remains aboard.';return true;
}
function resumeManualWorksite(){
 const op=rescueOperations.find(o=>o.manualWorksite&&o.worksite&&o.parked&&!o.finished);if(!op)return false;
 op.parked=false;activeWorksite=op.worksite;worksiteKeys.clear();heldDriveKeys.clear();stop();return true;
}
function updateWorksiteCamera(){
 if(!activeWorksite)return;const w=activeWorksite,p=w.rig.g.position,yaw=w.yaw;
 camera.position.set(p.x-Math.sin(yaw)*10+Math.cos(yaw)*3.5,p.y+6.3,p.z-Math.cos(yaw)*10-Math.sin(yaw)*3.5);camera.lookAt(p.x+Math.sin(yaw)*3,p.y+.9,p.z+Math.cos(yaw)*3);
}
function updateWorksiteUI(){
 if(!worksitePanel)return;const w=activeWorksite;worksitePanel.style.display=w?'block':'none';if(!w)return;if(w.roadFreeDrive){roadFreeUI(w);return;}worksiteParkButton.textContent='V · Park / return';if(w.selfRecovery){selfRecoveryUI(w);return;}worksiteParkButton.style.display=w.airRecovery?'none':'inline-block';worksiteHandoverButton.style.display=w.airRecovery?'none':'inline-block';worksiteKeysLabel.textContent='W/S drive · A/D steer · Shift slow · Space stop · E interact · M lift · V park';
 const dist=Math.round(w.rig.g.position.distanceTo(w.target)),bearing=Math.atan2(w.target.x-w.rig.g.position.x,w.target.z-w.rig.g.position.z),delta=Math.atan2(Math.sin(bearing-w.yaw),Math.cos(bearing-w.yaw)),direction=Math.abs(delta)<.35?'ahead':Math.abs(delta)>2.6?'behind':delta>0?'right':'left';
 worksiteTitle.textContent=(w.roadRecovery?w.roadSpec.name.toUpperCase():w.op.kind==='fire'?'FIRE RESPONSE':w.op.kind==='medical'?'MEDICAL RESPONSE':w.items.length?'RECOVERY LOADER':'TRACK ENGINEERING')+' · '+Math.round(Math.abs(w.speed)*3.6)+' km/h';
 const progress=w.items.length?'Loaded '+w.items.filter(x=>x.state==='stored').length+'/'+w.items.length+' · Fork cargo '+w.cargo.length+'/'+fleetRoadCapacity(w)+' · '+(w.raised?'RAISED':'LOWERED'):w.repairs.length?'Equipment '+w.repairs.filter(x=>x.done).length+'/'+w.repairs.length:w.patient?(w.patient.carried?'Patient aboard':'Locate the patient'):w.op.kind==='fire'?'Flames remaining '+w.op.target.g.children.filter(x=>x.userData.flame&&x.userData.heat>0).length:'Response complete';
 worksiteReadout.textContent=(w.roadRecovery?'ROAD RESCUE · '+w.priorityCleared+' AI cleared · ':w.airRecovery?'AIR RESCUE · ':'')+progress+' | Target '+dist+' m '+direction+(w.returnReady?(w.airRecovery?' | Return to service pad':' | Return to wagon'):'');
 worksiteHint.textContent=w.airRecovery?w.message.replace(/wagon/g,'service pad').replace(/onto the train/g,w.op.airMission?'into the airlift basket':'into the scrap skip'):w.message;
 worksiteLiftButton.style.display=w.items.length?'inline-block':'none';worksiteLiftButton.textContent=w.raised?'M · Lower forks':'M · Raise forks';
 worksiteActionButton.textContent=w.returnReady?'E · Secure site':w.op.kind==='fire'?'Hold E · Spray water':w.items.length?'E · Collect / unload':w.patient?'E · Pick up / deliver':'Hold E · Repair';
}
function initWorksiteUI(){
 worksitePanel=document.createElement('div');worksitePanel.className='worksitePanel';worksitePanel.style.display='none';worksiteTitle=document.createElement('div');worksiteTitle.className='worksiteTitle';worksiteReadout=document.createElement('div');worksiteReadout.className='worksiteReadout';worksiteHint=document.createElement('div');worksiteHint.className='worksiteHint';const keys=document.createElement('div');worksiteKeysLabel=keys;keys.className='worksiteKeys';keys.textContent='W/S drive · A/D steer · Shift slow · Space stop · E interact · M lift · V park';worksitePanel.append(worksiteTitle,worksiteReadout,worksiteHint,keys);
 worksiteActionButton=document.createElement('button');worksiteActionButton.textContent='E · Interact';worksiteActionButton.onpointerdown=()=>{worksiteKeys.add('KeyE');worksiteAction();};worksiteActionButton.onpointerup=worksiteActionButton.onpointercancel=worksiteActionButton.onpointerleave=()=>worksiteKeys.delete('KeyE');worksiteLiftButton=document.createElement('button');worksiteLiftButton.onclick=worksiteToggleLift;const park=document.createElement('button');worksiteParkButton=park;park.textContent='V · Park / return';park.onclick=parkManualWorksite;const handover=document.createElement('button');worksiteHandoverButton=handover;handover.textContent='Hand over at wagon';handover.onclick=handOverWorksite;worksitePanel.append(worksiteActionButton,worksiteLiftButton,park,handover);document.body.append(worksitePanel);
 addEventListener('keydown',e=>{if(!activeWorksite)return;if(['KeyP','KeyY','KeyN','KeyT'].includes(e.code))return; e.preventDefault();e.stopImmediatePropagation();worksiteKeys.add(e.code);if(e.repeat)return;if(e.code==='KeyM')worksiteToggleLift();else if(e.code==='KeyE'||e.code==='KeyR'&&activeWorksite?.roadFreeDrive)worksiteAction();else if(e.code==='KeyV')parkManualWorksite();},true);
 addEventListener('keyup',e=>{worksiteKeys.delete(e.code);},true);addEventListener('blur',()=>worksiteKeys.clear());
}
// Rescue response lights and audible, signal-aware priority requests.
let sirenOn=false,sirenButton=null,sirenAudio=null,sirenClock=0,lastPriorityRequest=-100,assignedWreck=null;
function addSirenLights(root,y=3.2,z=0,width=.42){
 if(root.userData.sirenLights)return root.userData.sirenLights;
 const lights=[];for(const [i,x] of [-width,width].entries()){const m=new T.Mesh(new T.BoxGeometry(.26,.19,.28),new T.MeshStandardMaterial({color:i?0x214b96:0xaa292a,emissive:0x000000}));m.position.set(x,y,z);root.add(m);lights.push(m);}root.userData.sirenLights=lights;return lights;
}
function updateSirenLights(root,enabled,y,z,width){
 if(!root)return;const lights=addSirenLights(root,y,z,width);
 for(let i=0;i<lights.length;i++){const m=lights[i],on=enabled&&((Math.floor(sirenClock*6)+i)%2===0);m.material.color.setHex(on?(i?0x67a8ff:0xff4a4a):(i?0x1c3a70:0x6c2225));m.material.emissive.setHex(on?(i?0x2f75ff:0xff1414):0x000000);}
}
function playerRescueVehicle(){return aircraftMode||isDutyVehicle()||!!activeWorksite;}
function sirenPriority(owner){return owner===playerSignalOwner?sirenOn&&isDutyVehicle()&&!aircraftMode:!!owner.rescueRail;}
function playerResponsePosition(){return aircraftMode?playerAircraft.rig.root.position:activeWorksite?activeWorksite.rig.g.position:cars[0].position;}
function playerClaimsIncident(e){
 if(!e||!playerRescueVehicle())return false;if(activeWorksite?.roadFreeDrive&&!roadCompatible(activeWorksite.roadRole,rescueTargetFor(e.cars?'bot':'incident',e).kind))return false;
 if(e.rescueOperation)return !e.rescueOperation.auto;if(e.g&&e!==emergency)return false;
 const p=e.g?.position||e.cars?.[0]?.position;if(!p)return false;const dist=p.distanceTo(playerResponsePosition());
 const loc=signalPosition(playerSignalOwner),track=e.track||signalPosition(e)?.track;
 if(e.cars){if(incidentList().some(x=>x.playerClaim&&!x.rescueOperation)||activeWorksite&&!activeWorksite.roadFreeDrive&&activeWorksite.op.target!==e)return false;if(assignedWreck&&(!assignedWreck.wrecked||assignedWreck.rescueOperation?.auto||assignedWreck.cars[0].position.distanceTo(playerResponsePosition())>1500))assignedWreck=null;if(!assignedWreck){const available=bots.filter(b=>b.wrecked&&!b.rescueOperation&&b.cars[0].position.distanceTo(playerResponsePosition())<1100).sort((a,b)=>a.cars[0].position.distanceTo(playerResponsePosition())-b.cars[0].position.distanceTo(playerResponsePosition()));assignedWreck=available[0]||null;}if(assignedWreck!==e)return false;}
 // A rescue driver on the affected route or an aircraft in range owns the call until they leave.
 return aircraftMode?dist<2600:dist<1200||loc&&track&&loc.track===track&&incidentTravelDistance(track,loc.q,e.at??signalPosition(e)?.q??0,loc.dir)<2200;
}
function updatePlayerClaim(e,dt){
 if(!e)return false;if(airManualMission?.target===e){e.playerClaim=true;e.claimAway=0;return true;}if(playerClaimsIncident(e)){e.playerClaim=true;e.claimAway=0;}else if(e.playerClaim){e.claimAway=(e.claimAway||0)+dt;if(e.claimAway>45)e.playerClaim=false;}
 return !!e.playerClaim;
}
function ensureSirenAudio(){
 if(sirenAudio)return;try{const Audio=window.AudioContext||window.webkitAudioContext;if(!Audio)return;const ac=new Audio(),osc=ac.createOscillator(),gain=ac.createGain();osc.type='triangle';osc.frequency.value=700;gain.gain.value=0;osc.connect(gain);gain.connect(ac.destination);osc.start();sirenAudio={ac,osc,gain};}catch{}
}
function toggleSiren(){
 if(!playerRescueVehicle()){sirenOn=false;$('status').textContent='Sirens are available on rescue vehicles.';return false;}
 sirenOn=!sirenOn;if(sirenOn){ensureSirenAudio();sirenAudio?.ac.resume?.();lastPriorityRequest=-100;requestHornYield(true);}else $('status').textContent='Rescue siren off';
 return sirenOn;
}
function updateSirens(dt){
 sirenClock+=dt;
 if(!playerRescueVehicle())sirenOn=false;
 const shell=fleetTrainSelection&&isDutyVehicle()?fleetTrainShells.get(fleetTrainSelection)?.[0]:playerModel==='Recovery'?recoveryShells[0]:playerModel==='Clearance'?clearanceShells[0]:dutyShells[playerModel]?.[0];
 if(shell)updateSirenLights(shell,sirenOn&&!aircraftMode,3.35,1.15,.45);
 for(const [kind,a] of Object.entries(playerAircraftFleet))if(a?.rig)updateSirenLights(a.rig.root,sirenOn&&aircraftMode&&playerAircraft===a,a.kind==='plane'?2.9:2.72,1.2,.4);
 for(const r of rescueRailVehicles)if(!r.wrecked){updateSirenLights(r.cars[0],true,3.3,1.15,.45);if(signalDispatchTime-(r.lastSirenRequest??-100)>7){r.lastSirenRequest=signalDispatchTime;requestHornYield(true,r);}}
 for(const op of rescueOperations){if(op.heli)updateSirenLights(op.heli.root,true,2.65,1.2,.4);if(op.supportHeli)updateSirenLights(op.supportHeli.root,true,2.65,1.2,.4);if(op.road)updateSirenLights(op.road.rig.g,true,2.58,1.1,.4);}
 for(const tr of worksTrucks)updateSirenLights(tr.g,true,2.75,2,.36);
 if(activeWorksite)updateSirenLights(activeWorksite.rig.g,sirenOn,activeWorksite.roadRecovery?2.58:2.47,activeWorksite.roadRecovery?1.1:-.55,.31);
 if(sirenOn&&!aircraftMode&&!activeWorksite&&signalDispatchTime-lastPriorityRequest>5){lastPriorityRequest=signalDispatchTime;requestHornYield(true);}
 if(sirenAudio){const nearAI=rescueRailVehicles.some(r=>r.cars[0].position.distanceTo(playerResponsePosition())<75)||rescueOperations.some(o=>o.heli&&o.heli.root.position.distanceTo(playerResponsePosition())<65||o.road&&o.road.rig.g.position.distanceTo(playerResponsePosition())<65)||worksTrucks.some(r=>r.g.position.distanceTo(playerResponsePosition())<55);const {ac,osc,gain}=sirenAudio,t=ac.currentTime;
  osc.frequency.setTargetAtTime(750+260*Math.sin(sirenClock*5),t,.07);gain.gain.setTargetAtTime(!paused?(sirenOn?.045:nearAI?.012:0):0,t,.06);
 }
 if(sirenButton){sirenButton.style.display=playerRescueVehicle()?'inline-block':'none';sirenButton.textContent=sirenOn?'Siren ON (T)':'Siren OFF (T)';sirenButton.style.background=sirenOn?'#9b3434':'#36566b';}
}
function initSirenUI(){
 sirenButton=document.createElement('button');sirenButton.textContent='Siren OFF (T)';sirenButton.style.display='none';sirenButton.onclick=toggleSiren;$('repair').after(sirenButton);
 const button=document.createElement('button');button.textContent='Siren (T)';button.onclick=toggleSiren;worksitePanel.append(button);rescueFlightPanel.append(Object.assign(document.createElement('button'),{textContent:'Siren (T)',onclick:toggleSiren}));
 addEventListener('keydown',e=>{if(e.code==='KeyT'&&!e.repeat){e.preventDefault();e.stopImmediatePropagation();toggleSiren();}},true);
 addEventListener('pointerdown',()=>{ensureSirenAudio();},{once:true});
}

// V57 independent incident dispatch clock and concurrent, selectable work orders.
const MAJOR_INTERVAL=300,MAJOR_RADIUS=135,MAX_ORDINARY_INCIDENTS=2,MAX_MAJOR_INCIDENTS=2;
let incidentRegistry=[],incidentSequence=0,activeIncidentSeconds=0,nextMajorAt=MAJOR_INTERVAL,majorPending=0,majorRetry=0,majorLaunched=0,majorCompleted=0,incidentFocus=null,incidentBoard=null,incidentBoardSignature='';
function incidentList(){
 // Keep the foreground pointer compatible with the cab and hands-on task panel.
 if(emergency&&!incidentRegistry.includes(emergency))return [...incidentRegistry,emergency];
 return incidentRegistry;
}
function activeIncident(e){return !!e&&incidentList().includes(e);}
function incidentRadius(e){return e?.major?MAJOR_RADIUS:EMERGENCY_RADIUS;}
function ordinaryInterval(){return 18+Math.random()*14;}
function incidentPlayerLocked(){
 return activeWorksite?.op?.target||rescueOperations.find(o=>o.manualWorksite&&!o.finished)?.target||(taskPanel.style.display==='block'?taskIncident:null);
}
function incidentScore(e,loc=signalPosition(playerSignalOwner)){
 const range=e.g.position.distanceTo(playerResponsePosition()),onRoute=loc?.track===incidentTrack(e);
 const ahead=onRoute?incidentDistance(e,loc):Infinity;
 let score=Number.isFinite(ahead)&&ahead<1900?ahead:range+350;
 if(e.major)score-=160;if(e.rescueOperation)score+=450;if(e.playerClaim)score-=300;
 return score;
}
function chooseIncidentFocus(force=false){
 const list=incidentList();if(!list.length){emergency=null;incidentFocus=null;return null;}
 const locked=incidentPlayerLocked();if(locked&&list.includes(locked)){emergency=locked;return locked;}
 if(incidentFocus&&list.includes(incidentFocus)&&!incidentFocus.rescueOperation?.auto){emergency=incidentFocus;return emergency;}if(incidentFocus?.rescueOperation?.auto)incidentFocus=null;
 if(!force&&emergency&&list.includes(emergency)&&emergency.playerClaim&&!emergency.rescueOperation)return emergency;
 emergency=[...list].sort((a,b)=>incidentScore(a)-incidentScore(b))[0];return emergency;
}
function focusIncident(e,explicit=true){
 if(!activeIncident(e))return false;
 const locked=incidentPlayerLocked();if(locked&&locked!==e){$('status').textContent='Finish or hand over the current worksite before changing assignments.';return false;}
 if(e.rescueOperation?.auto){$('status').textContent='Recovery crew already assigned to this incident.';return false;}
 for(const other of incidentList())if(other!==e&&!other.rescueOperation){other.playerClaim=false;other.claimAway=0;}
 emergency=e;incidentFocus=explicit?e:null;if(playerRescueVehicle()&&!e.rescueOperation){e.playerClaim=true;e.claimAway=0;}
 incidentBoardSignature='';return true;
}
function incidentFitsSite(p,radius){
 return !incidentList().some(e=>Math.abs(e.g.position.y-p.y)<5&&e.g.position.distanceTo(p)<incidentRadius(e)+radius+48)&&
 !activeProtection.some(a=>(a.corridor||[a.point]).some(q=>q.distanceTo(p)<a.radius+radius+30));
}
function networkIncidentCandidate(major=false,origin=playerResponsePosition()){
 const radius=major?MAJOR_RADIUS:EMERGENCY_RADIUS,options=[],preferred=signalPosition(playerSignalOwner)?.track;
 for(const track of [signalMain(false),signalMain(true),originalRoute.signalTrack,crossRoute.signalTrack,regionalRoute.signalTrack,internationalRoute.signalTrack,coalRoute.signalTrack]){
  for(const block of track.blocks){
   if(block.junction||block.mergeGate||block.conflicts.size||block.end-block.start<(major?65:30)||block.occupants.size||block.reserved)continue;
   for(const k of [.5,.31,.69]){const at=block.start+(block.end-block.start)*k,[p]=track.sample(at);if(Math.abs(p.y)>1.5||!incidentFitsSite(p,radius))continue;
    const dist=p.distanceTo(origin);if(dist<radius+35||dist>4200)continue;
    options.push({track,at,p,score:dist+(track===preferred?0:180)});
   }
  }
 }
 options.sort((a,b)=>a.score-b.score);
 for(const candidate of options){if(incidentPossessionSafe(candidate.p,radius))return candidate;}
 return null;
}
function makeMajorScene(kind,g){
 // Larger in-world scenes with individually recoverable pieces, not a larger icon.
 if(kind==='Major rockslide'){
  for(let i=0;i<16;i++){const size=.58+Math.random()*.72,m=new T.Mesh(new T.IcosahedronGeometry(size,0),mat(i%3===0?0x918477:0x67665e));m.rotation.set(Math.random(),Math.random(),Math.random());m.position.set((i%3-1)*1.2+(Math.random()-.5)*.6,size*.53,-11+Math.floor(i/3)*4+(Math.random()-.5)*2);g.add(m);}
 }else if(kind==='Major freight derailment'){
  for(const [x,z,angle] of [[-.3,-7,.36],[1.2,5,-.55]]){const m=box(g,x,1.23,z,2.8,2.42,7.5,0x788a8b);m.rotation.set(.36,angle,.78);const roof=box(g,x-.7,1.5,z,2.55,.18,6.9,0xaeb6b2);roof.rotation.set(.36,angle,.78);}
  for(let i=0;i<10;i++){const m=box(g,(i%3-1)*1.3,.48,-12+Math.floor(i/3)*7,.85+.2*(i%2),.88,1.1,i%2?0xc29558:0x6a7580);m.rotation.y=i*.63;}
  for(const z of [-11,9]){const axle=new T.Mesh(new T.CylinderGeometry(.43,.43,2.2,12),mat(0x353c42));axle.rotation.z=Math.PI/2;axle.position.set(.6,.48,z);g.add(axle);}
 }else if(kind==='Severe storm washout'){
  for(let i=0;i<14;i++){const log=i%4===0,m=box(g,(i%3-1)*1.45,log?.44:.35,-12+Math.floor(i/3)*5.6,log?3.7:.9,log?.9:.62,log?.9:1.1,log?0x70523a:i%3?0x676c59:0x8a795f);m.rotation.y=(i*.89)%Math.PI;}
 }else if(kind==='Major lineside fire'){
  for(let j=0;j<3;j++)box(g,2.6,.55,-10+j*10,2.2,1.1,4.3,0x41484b);
  for(let i=0;i<21;i++){const m=new T.Mesh(new T.ConeGeometry(.5+Math.random()*.6,1.6+Math.random()*1.35,8),new T.MeshBasicMaterial({color:i%2?0xffad37:0xf65325}));m.position.set(2+(i%3)*.78,1.35+Math.random()*.4,-11+Math.floor(i/3)*3.6);g.add(m);m.userData.flame=true;m.userData.phase=i;}
 }else{
  for(let i=0;i<6;i++){const z=(i-2.5)*5,side=i%2?1:-1;box(g,side*2.4,.95,z,.4,1.9,.4,0x46565e);const lamp=box(g,side*2.4,2.05,z,.5,.5,.5,0xff382a);lamp.material=new T.MeshStandardMaterial({color:0xff4f3a,emissive:0x8d1f12});}
 }
}
function incidentCountdown(){
 const seconds=Math.max(0,Math.ceil(nextMajorAt-activeIncidentSeconds));return Math.floor(seconds/60)+':'+String(seconds%60).padStart(2,'0');
}
function updateIncidentBoard(){
 if(!incidentBoard)return;const list=incidentList();
 const stamp=[incidentsEnabled,majorPending,incidentCountdown(),majorLaunched,majorCompleted,emergency?.id||emergency?.kind,...list.map(e=>[e.id,e.kind,e.playerClaim,e.remaining>0,e.rescueOperation?.manualWorksite,e===emergency].join(':'))].join('|');if(stamp===incidentBoardSignature)return;incidentBoardSignature=stamp;
 incidentBoard.replaceChildren();const header=document.createElement('div');header.className='incidentBoardHead';header.textContent=!incidentsEnabled?'INCIDENT DISPATCH PAUSED':majorPending?'MAJOR INCIDENT · awaiting safe rail section':'NEXT MAJOR INCIDENT  '+incidentCountdown();incidentBoard.append(header);
 const counter=document.createElement('div');counter.className='incidentBoardStats';counter.textContent=list.length+' active · '+list.filter(e=>e.major).length+' major · '+majorCompleted+' major resolved';incidentBoard.append(counter);
 for(const e of [...list].sort((a,b)=>Number(b===emergency)-Number(a===emergency)||Number(b.major)-Number(a.major))){
  const b=document.createElement('button');b.className='incidentOrder'+(e.major?' majorOrder':'')+(e===emergency?' selectedOrder':'');b.textContent=(e.major?'MAJOR · ':'')+e.kind+' · '+routeTrackName(incidentTrack(e))+' · '+(e.rescueOperation?.manualWorksite?'Working':e.rescueOperation?'Crew en route':e.playerClaim?'Reserved':e===emergency?'Selected':'Open');b.onclick=()=>{if(focusIncident(e)){updateIncidentBoard();$('status').textContent=(e.major?'Major incident selected: ':'Incident selected: ')+e.kind;}};incidentBoard.append(b);
 }
}
function initIncidentBoard(){incidentBoard=document.createElement('div');incidentBoard.className='incidentBoard';emergencyPanel.after(incidentBoard);updateIncidentBoard();}

// V58 visual overhaul. All meshes and effects here are cosmetic; route geometry,
// braking, occupancy, incident work targets and controls are unchanged.
let graphicsSky=null,graphicsBed=[],graphicsFire=new Map(),graphicsFlameTex=null,graphicsSmokeTex=null,graphicsReady=false;
function visualTexture(size,seed,pixel,repeat=1){
 const rand=visualRng(seed),data=new Uint8Array(size*size*4);
 for(let y=0;y<size;y++)for(let x=0;x<size;x++){const c=pixel(x,y,rand,size),i=(y*size+x)*4;data[i]=c[0];data[i+1]=c[1];data[i+2]=c[2];data[i+3]=c[3]??255;}
 const tex=new T.DataTexture(data,size,size,T.RGBAFormat);tex.colorSpace=T.SRGBColorSpace;tex.wrapS=tex.wrapT=T.RepeatWrapping;tex.repeat.set(repeat,repeat);tex.generateMipmaps=true;tex.minFilter=T.LinearMipmapLinearFilter;tex.magFilter=T.LinearFilter;tex.needsUpdate=true;return tex;
}
function groundTextures(){
 const grid=Array.from({length:256},(_,i)=>{const x=Math.sin(i*127.1+91.3)*43758.5453;return x-Math.floor(x);});
 const noise=(x,y)=>{const a=Math.floor(x),b=Math.floor(y),u=x-a,v=y-b,sm=t=>t*t*(3-2*t),at=(i,j)=>grid[((j+16)%16)*16+(i+16)%16];return T.MathUtils.lerp(T.MathUtils.lerp(at(a,b),at(a+1,b),sm(u)),T.MathUtils.lerp(at(a,b+1),at(a+1,b+1),sm(u)),sm(v));};
 const grass=visualTexture(256,6291,(x,y,r)=>{const n=noise(x/16,y/16),m=noise(x/8,y/8),dry=Math.max(0,n-.64)*2.1,k=r()*23-11+(m-.5)*21;return [94+k+dry*52,126+k+dry*12,65+k*.65+dry*7];},190);
 ground.material=new T.MeshStandardMaterial({map:grass,color:0xffffff,roughness:1});ground.receiveShadow=true;
 // Actual pebble pattern, not translucent ground decals.
 const pebble=visualTexture(256,87,(x,y,r)=>{const a=Math.floor(x/4),b=Math.floor(y/4),n=Math.sin(a*51.76+b*132.1)*7919.23,f=n-Math.floor(n),edge=x%4===0||y%4===0,k=65+f*83+(edge?-16:9)+r()*17;return [k*1.04,k,k*.93];},1);
 const bedMaterial=new T.MeshStandardMaterial({map:pebble,roughness:1,color:0xffffff,side:T.DoubleSide});
 const tie=mat(0x55473c);tie.map=visualTexture(128,141,(x,y,r)=>{const n=168+22*Math.sin(y*.9+Math.sin(x*.075)*1.9)+r()*38;return [n,n,n];});tie.roughness=.94;tie.needsUpdate=true;
 const steel=mat(0xbac4cb);steel.roughness=.37;steel.metalness=.42;steel.needsUpdate=true;
 return bedMaterial;
}
function buildBallast(material){
 const cell=4,occupied=new Map(),paths=[...signalTracks,...approach.map(path=>({len:path.getLength(),sample:q=>[path.getPointAt(q/path.getLength()),path.getTangentAt(q/path.getLength())]}))];
 const key=(x,z)=>Math.floor(x/cell)+','+Math.floor(z/cell);
 function overlaps(p){const ix=Math.floor(p.x/cell),iz=Math.floor(p.z/cell);for(let x=ix-1;x<=ix+1;x++)for(let z=iz-1;z<=iz+1;z++)for(const a of occupied.get(x+','+z)||[])if((a.x-p.x)**2+(a.z-p.z)**2<2.85**2&&Math.abs(a.y-p.y)<.45)return true;return false;}
 for(const path of paths){
  const positions=[],uv=[],idx=[],pending=[],n=Math.max(1,Math.ceil(path.len/1.9));
  let prev=null;
  for(let i=0;i<=n;i++){
   const q=path.len*i/n,[p,t]=path.sample(q),h=Math.max(.01,Math.hypot(t.x,t.z)),nx=t.z/h,nz=-t.x/h,now={p,t,q,nx,nz};
   if(prev&&Math.abs(p.y)<.22&&Math.abs(prev.p.y)<.22){
    const mid=p.clone().lerp(prev.p,.5);
    if(!overlaps(mid)){
     const offset=positions.length/3;
     // Sloped ballast shoulder falls below the rail foot and reaches the ground.
     for(const e of [prev,now])for(const [width,height] of [[-1.73,-.026],[-1.20,.049],[1.20,.049],[1.73,-.026]]){positions.push(e.p.x+e.nx*width,e.p.y+height,e.p.z+e.nz*width);uv.push((width+1.73)*.66,e.q*.66);}
     for(let j=0;j<3;j++){let a=offset+j,b=a+4;idx.push(a,b,a+1,b,b+1,a+1);}
     pending.push(mid);
    }
   }
   prev=now;
  }
  for(const p of pending){const k=key(p.x,p.z);if(!occupied.has(k))occupied.set(k,[]);occupied.get(k).push(p);}
  if(!idx.length)continue;
  const geo=new T.BufferGeometry();geo.setAttribute('position',new T.Float32BufferAttribute(positions,3));geo.setAttribute('uv',new T.Float32BufferAttribute(uv,2));geo.setIndex(idx);geo.computeVertexNormals();geo.computeBoundingSphere();const mesh=new T.Mesh(geo,material);mesh.name='Track ballast';mesh.receiveShadow=true;scene.add(mesh);graphicsBed.push(mesh);
 }
}
function softenBody(mesh,radius){
 if(!mesh?.geometry||mesh.geometry.type!=='BoxGeometry')return;
 const {width,height,depth}=mesh.geometry.parameters,old=mesh.geometry,geo=new T.BoxGeometry(1,1,1,6,6,6),p=geo.attributes.position,n=geo.attributes.normal,base=new T.Vector3(),surface=new T.Vector3(),normal=new T.Vector3();
 const r=Math.min(radius,width/2-.005,height/2-.005,depth/2-.005);
 for(let i=0;i<p.count;i++){base.fromBufferAttribute(p,i);surface.copy(base).clampScalar(-.25,.25);normal.copy(base).sub(surface).normalize();p.setXYZ(i,surface.x*4*(width/2-r)+normal.x*r,surface.y*4*(height/2-r)+normal.y*r,surface.z*4*(depth/2-r)+normal.z*r);n.setXYZ(i,normal.x,normal.y,normal.z);}
 geo.computeBoundingBox();geo.computeBoundingSphere();mesh.geometry=geo;old.dispose();
}
function buildingSurfaces(){
 // Wall/roof textures are applied only to existing building boxes and sheds, not new obstacles.
 const cladding=visualTexture(128,221,(x,y,r)=>{const seam=x%16<2,highlight=x%16===2,k=(seam?170:highlight?241:218)+r()*10;return [k,k,k];});
 const masonry=visualTexture(128,222,(x,y,r)=>{const row=Math.floor(y/16),sx=(x+row%2*16)%32,joint=y%16<2||sx<2,k=(joint?162:211)+r()*17;return [k,k,k-3];});
 const roof=visualTexture(128,233,(x,y,r)=>{const seam=x%8<1,k=(seam?150:205)+r()*22;return [k,k,k];});
 const cache=new Map();
 for(const root of [...sceneryClearanceGroups,...depotTracks.map(a=>a.shed)])root.traverse(m=>{
  if(!m.isMesh||m.geometry?.type!=='BoxGeometry'||!m.material?.color||m.material.map)return;
  const {width:w,height:h,depth:d}=m.geometry.parameters;
  const wall=h>2.2&&Math.max(w,d)>3.0,cover=h>.15&&h<.75&&w>=3.6&&d>=5;if(!wall&&!cover)return;
  const map=cover?roof:Math.min(w,d)<.7?cladding:masonry,col=m.material.color.getHex(),k=map.uuid+':'+col;
  if(!cache.has(k))cache.set(k,new T.MeshStandardMaterial({map,color:m.material.color.clone(),roughness:.87,metalness:map===cladding?.16:0}));
  m.material=cache.get(k);
 });
}
function stockDetail(g,kind,front=false,tail=false){
 // Three small instanced batches per car, with no change to collision extents.
 if(kind==='standard'){softenBody(g.children[0],.18);softenBody(g.children[1],.09);}
 const group=new T.Group();group.name='Rolling stock detail';g.add(group);
 const dark=[],metal=[],bright=[];
 const add=(a,x,y,z,w,h,d)=>a.push([x,y,z,w,h,d]);
 if(kind!=='maglev'){
  for(const z of [-3,3])for(const x of [-1,1]){
   add(dark,x,.57,z,.23,.38,1.45);add(metal,x*1.13,.54,z,.12,.17,1.1);
   for(const dz of [-.38,.38]){add(metal,x*1.13,.73,z+dz,.13,.26,.17);add(dark,x*1.19,.72,z+dz,.09,.08,.20);}
  }
 }else for(const x of [-1,1]){for(let z=-3.6;z<=3.6;z+=.8)add(metal,x*.99,.66,z,.09,.13,.45);}
 for(const z of [-4.54,4.54]){if(kind==='maglev'||kind==='bullet')continue;add(dark,0,.65,z,.63,.24,.5);for(const x of [-.38,.38])add(metal,x,.65,z,.11,.16,.32);}
 if(kind==='standard'){
  for(const x of [-1.373,1.373]){
   for(const z of [-4.24,4.24]){add(dark,x,1.8,z,.04,1.9,.045);add(metal,x,1.38,z+.18,.04,.07,.22);add(metal,x,.83,z,.12,.12,.56);}
   for(let j=0;j<7;j++){const z=-3.48+j*1.16;add(metal,x,1.66,z,.045,.055,.85);}
   for(let z=-2.25;z<2.5;z+=.22)add(dark,x,1.02,z,.052,.06,.12);
  }
  for(let z=-1.95;z<.6;z+=.21)add(dark,0,3.08,z,1.22,.035,.07);
  if(front){add(metal,0,2.05,4.81,.052,.83,.024);add(metal,0,1.59,4.81,2.18,.045,.034);for(const x of [-1.1,1.1])add(bright,x,2.68,4.8,.075,.12,.04);}
 }else if(kind==='bullet'||kind==='maglev'){
  const xEdge=kind==='bullet'?1.282:1.272,end=front?1:tail?-1:0;
  for(const x of [-xEdge,xEdge])for(const z of (end?[-end*3.35,-end*2.68]:[-3.85,3.85])){
    add(metal,x,1.63,z,.030,1.16,.035);add(metal,x,1.52,z+.12,.035,.055,.19);
  }
  for(let j=0;j<7;j++){const z=-1.8+j*.3;add(dark,0,kind==='bullet'?2.69:2.54,z,.7,.025,.08);}
 }else if(kind==='rescue'){
  for(const x of [-1.32,1.32]){for(let i=0;i<8;i++)add(dark,x,1.55,-3.7+i*.24,.042,.61,.09);for(const z of [-3,3])add(metal,x,.79,z,.21,.12,.9);}
 }else if(kind==='freight'||kind==='coal'){
  const x=kind==='freight'?1.28:1.33;
  for(const side of [-x,x])for(let z=-4;z<=4;z+=1.3)add(metal,side,kind==='coal'?1.48:1.02,z,.055,kind==='coal'?1.44:.15,.075);
  for(const side of [-x,x])add(bright,side,kind==='coal'?2.22:2.83,0,.048,.05,8.65);
 }
 const obj=new T.Object3D();
 for(const [arr,color] of [[dark,0x26323a],[metal,0x71828b],[bright,0xc4c8c4]]){
  if(!arr.length)continue;const m=new T.InstancedMesh(new T.BoxGeometry(1,1,1),mat(color),arr.length);
  arr.forEach(([x,y,z,w,h,d],i)=>{obj.position.set(x,y,z);obj.scale.set(w,h,d);obj.updateMatrix();m.setMatrixAt(i,obj.matrix);});m.instanceMatrix.needsUpdate=true;m.computeBoundingSphere();group.add(m);m.castShadow=true;
 }
 return group;
}
function decoratePlatforms(){
 const colors=new Set([0xc1c2b9,0xbfc4c6]),platforms=[];
 for(const g of sceneryClearanceGroups)g.traverse(m=>{
  if(m.isMesh&&m.geometry?.type==='BoxGeometry'&&colors.has(m.material?.color?.getHex())){const p=m.geometry.parameters;if(p.width>=2.8&&p.width<=3.2&&p.height>=.4&&p.depth>=16)platforms.push(m);}
 });
 const concrete=visualTexture(128,333,(x,y,r)=>{const seam=x===0||y===0||y===64,shade=seam?138:195+r()*24;return [shade,shade,shade-5];});
 for(const m of platforms){
  const {width:w,height:h,depth:d}=m.geometry.parameters,deck=new T.Group();m.add(deck);deck.position.y=h/2;
  // Keep the entire trim, tactile edging and benches within an already cleared platform.
  m.material=new T.MeshStandardMaterial({color:m.material.color.clone(),map:concrete,roughness:.92});
  for(const x of [-w/2+.16,w/2-.16]){const line=box(deck,x,.02,0,.17,.035,d-.15,0xe9b83e);line.receiveShadow=true;}
  const benchZ=d*.28;box(deck,0,.49,benchZ,.44,.15,1.95,0x5d4535);box(deck,-.22,.77,benchZ,.12,.48,1.95,0x6d5541);
  for(const z of [benchZ-.68,benchZ+.68])box(deck,0,.24,z,.19,.48,.12,0x3d4a51);
  deck.userData.decoratedPlatform=true;
 }
 return platforms.length;
}
function initSky(){
 const u={top:{value:new T.Color(0x2d7fb4)},horizon:{value:new T.Color(0xb7d5e2)},low:{value:new T.Color(0x80989a)},sunDir:{value:new T.Vector3(0,1,0)},sunTint:{value:new T.Color(0xffdfaa)},cloudTint:{value:new T.Color(0xebf0f1)},day:{value:1},clouds:{value:.47},time:{value:0}};
 const material=new T.ShaderMaterial({uniforms:u,side:T.BackSide,depthWrite:false,fog:false,toneMapped:false,vertexShader:`
 varying vec3 direction; void main(){direction=position;gl_Position=projectionMatrix*modelViewMatrix*vec4(position,1.0);}
 `,fragmentShader:`
 varying vec3 direction; uniform vec3 top,horizon,low,sunDir,sunTint,cloudTint;
 uniform float day,clouds,time;
 float hash(vec2 p){return fract(sin(dot(p,vec2(127.1,311.7)))*43758.5453);}
 float noise(vec2 p){vec2 i=floor(p),f=fract(p);f=f*f*(3.0-2.0*f);return mix(mix(hash(i),hash(i+vec2(1,0)),f.x),mix(hash(i+vec2(0,1)),hash(i+vec2(1,1)),f.x),f.y);}
 void main(){vec3 d=normalize(direction);float h=max(d.y,0.0);vec3 c=mix(horizon,top,pow(h,.54));c=mix(c,low,smoothstep(0.0,.22,-d.y));
 float sd=max(0.0,dot(d,sunDir));float glow=pow(sd,22.0)*day*.23;float disk=smoothstep(.99955,.99981,sd)*day;c+=sunTint*(glow+disk*.95);
 vec2 p=d.xz/max(.17,d.y+.31)*2.1+vec2(time*.012,0.0);float n=noise(p)*.54+noise(p*2.2)*.28+noise(p*4.7)*.13+noise(p*10.0)*.05;
 float cloud=smoothstep(1.0-clouds,1.20-clouds,n)*smoothstep(.015,.29,h);c=mix(c,cloudTint,cloud*.82);
 gl_FragColor=vec4(c,1.0);
 #include <colorspace_fragment>
 }
 `});
 graphicsSky=new T.Mesh(new T.SphereGeometry(1060,32,16),material);graphicsSky.renderOrder=-500;graphicsSky.frustumCulled=false;graphicsSky.name='Atmospheric sky';scene.add(graphicsSky);
}
function updateVisualLighting(sun){
 const a=(clock-6)*Math.PI/12,e=Math.sin(a),day=Math.max(0,e),warm=Math.max(0,1-Math.abs(e)*4.5),wet=weather!=='Clear';
 scene.background.copy(skyNight).lerp(skyDay,sun);
 const horizon=new T.Color(0x171e37).lerp(new T.Color(wet?0xacb7bd:0xc5d9df),Math.max(.07,Math.min(1,day*2.5)));
 if(!wet)horizon.lerp(new T.Color(0xf2b17a),warm*.58);
 scene.fog.color.copy(horizon);scene.fog.near=weather==='Fog'?32:weather==='Rain'?105:420;scene.fog.far=weather==='Fog'?150:weather==='Rain'?420:1000;
 light.intensity=.10+day*(wet?1.25:2.65);light.color.setHex(0xfff3de).lerp(new T.Color(0xffb477),warm*.74);
 ambient.intensity=.50+day*(wet?1.7:1.4);ambient.color.setHex(wet?0xdbe5eb:0xcce4ff);ambient.groundColor.setHex(0x7f8270);
 if(graphicsSky){const u=graphicsSky.material.uniforms;u.top.value.setHex(0x101932).lerp(new T.Color(wet?0x788a9a:0x277bae),Math.min(1,day*2.2));u.horizon.value.copy(horizon);u.low.value.copy(horizon);u.sunDir.value.set(Math.cos(a)*.92,e,.32).normalize();u.sunTint.value.setHex(0xffd6a2).lerp(new T.Color(0xffae6b),warm);u.day.value=wet?day*.12:day;u.cloudTint.value.setHex(0x324258).lerp(new T.Color(wet?0xadb7bd:0xf4f2e9),Math.min(1,day*3));u.clouds.value=wet?.8:.46;}
 if(graphicsReady){ground.material.roughness=weather==='Rain'?.88:1;}
}
function graphicsQuality(value){
 if(!graphicsReady)return;
 if(renderer.shadowMap){renderer.shadowMap.enabled=value!=='Performance';renderer.shadowMap.type=T.PCFSoftShadowMap;light.castShadow=value!=='Performance';
  const size=value==='High'?2048:1024;if(light.shadow.mapSize.width!==size){light.shadow.mapSize.set(size,size);if(light.shadow.map){light.shadow.map.dispose();light.shadow.map=null;}}
 }
 for(const bed of graphicsBed)bed.receiveShadow=value!=='Performance';
}
function initGraphics(){
 if(graphicsReady)return;
 // Use opaque rail-bed geometry; shadows are restricted to a local area, not the entire map.
 renderer.outputColorSpace=T.SRGBColorSpace;renderer.toneMapping=T.NeutralToneMapping;renderer.toneMappingExposure=1.12;
 initSky();const bed=groundTextures();buildBallast(bed);decoratePlatforms();buildingSurfaces();
 const glass=[0x284c62,0x203a4d,0x172e42,0x182e45,0x244557,0x203c50,0x233e53,0x2c4357];
 for(const col of glass){const m=mat(col);m.roughness=.23;m.metalness=.24;m.emissive=new T.Color(col);m.emissiveIntensity=.12;}
 for(const root of [...sceneryClearanceGroups,...depotTracks.map(a=>a.shed)])root.traverse(m=>{if(m.isMesh&&!m.material?.transparent){m.castShadow=true;m.receiveShadow=true;}});
 for(const m of sceneryTrees)m.castShadow=true;
 light.shadow.camera.left=-62;light.shadow.camera.right=62;light.shadow.camera.top=62;light.shadow.camera.bottom=-62;light.shadow.camera.near=1;light.shadow.camera.far=250;light.shadow.camera.updateProjectionMatrix();light.shadow.bias=-.00025;light.shadow.normalBias=.035;scene.add(light.target);
 graphicsReady=true;graphicsQuality(quality);updateVisualLighting(Math.max(.08,Math.sin((clock-6)*Math.PI/12)));
}
function fireSpriteTexture(smoke){
 const tex=visualTexture(96,smoke?657:381,(x,y,r,n)=>{
  const u=(x+.5)/n*2-1,v=(y+.5)/n*2-1;
  if(smoke){const b=Math.hypot(u*.96,v*.93),edge=Math.max(0,1-b),n=.7+.14*Math.sin(u*12+v*6)+.14*Math.cos(v*15-u*5)+r()*.13;return [255,255,255,Math.max(0,Math.min(255,255*edge**1.4*n))];}
  const height=(v+1)/2,center=.12*Math.sin(height*8),width=.81*(1-height)**.66+.045,dist=Math.abs(u-center)/width,alpha=Math.max(0,1-dist**1.8)*Math.sin(Math.PI*height)**.45;
  const core=Math.max(0,1-dist*1.5-height*.6);return [255,75+core*176,15+core*178,255*Math.max(0,alpha)*( .82+.18*r())];
 });
 tex.wrapS=tex.wrapT=T.ClampToEdgeWrapping;return tex;
}
function graphicsIncidents(dt){
 if(!graphicsReady)return;
 const list=new Set(incidentList());
 for(const [e,fx] of graphicsFire)if(!list.has(e)){scene.remove(fx.root);for(const s of fx.sprites)s.material.dispose();graphicsFire.delete(e);}
 for(const e of list){
  const flames=e.g.children.filter(m=>m.userData.flame);if(!flames.length){const old=graphicsFire.get(e);if(old)old.root.visible=false;continue;}
  let fx=graphicsFire.get(e);
  if(!fx){
   graphicsFlameTex??=fireSpriteTexture(false);graphicsSmokeTex??=fireSpriteTexture(true);
   const root=new T.Group();root.name='Incident smoke and flame effects';scene.add(root);fx={root,sprites:[],flames:[],smoke:[]};graphicsFire.set(e,fx);
   for(const m of flames){const s=new T.Sprite(new T.SpriteMaterial({map:graphicsFlameTex,depthWrite:false,transparent:true,color:0xffffff,toneMapped:false}));root.add(s);fx.flames.push({m,s});fx.sprites.push(s);}
   for(let i=0;i<(e.major?16:8);i++){const s=new T.Sprite(new T.SpriteMaterial({map:graphicsSmokeTex,depthWrite:false,transparent:true,color:0x4b5051,opacity:.75}));root.add(s);fx.smoke.push(s);fx.sprites.push(s);}
  }
  const detailed=quality!=='Performance';fx.root.visible=detailed;fx.root.position.copy(e.g.position);fx.root.rotation.copy(e.g.rotation);
  let heat=0;
  for(const {m,s} of fx.flames){
   const h=m.parent===e.g?(m.userData.heat??1):0;heat+=h;m.material.visible=!detailed;
   const scale=(.86+.15*Math.sin(e.age*13+m.userData.phase))*Math.sqrt(Math.max(0,h));s.position.copy(m.position);s.position.y+=.36*scale;s.scale.set(1.65*scale,3.0*scale,1);s.material.opacity=h>0?.98:0;s.visible=h>0;
  }
  heat/=Math.max(1,fx.flames.length);
  for(let i=0;i<fx.smoke.length;i++){const s=fx.smoke[i],phase=(e.age*.28+i/fx.smoke.length)%1,source=flames[i%flames.length].position;const scale=(1.7+phase*5.4)*Math.sqrt(Math.max(0,heat));s.position.set(source.x+phase*4.3,source.y+1.8+phase*10.7,source.z+Math.sin(i*4+phase*4)*phase*1.7);s.scale.set(scale,scale,1);s.material.opacity=Math.min(.75,(1-phase)*.72*heat);s.visible=heat>.025;}
 }
}
function renderV58(dt=0){
 if(graphicsReady){
  if(graphicsSky){graphicsSky.position.copy(camera.position);graphicsSky.material.uniforms.time.value=clock*2;graphicsSky.visible=camera.position.y>-2;}
  // Follow the viewing area with a compact sun shadow map. It never affects signals or movement.
  const a=(clock-6)*Math.PI/12,dir=new T.Vector3(Math.cos(a)*.92,Math.max(.24,Math.sin(a)),.32).normalize();
  light.target.position.copy(camera.position);light.target.position.y=Math.max(0,camera.position.y-8);light.position.copy(light.target.position).addScaledVector(dir,110);
  for(const g of [...cars,...bots.flatMap(b=>b.cars)]){const near=g.position.distanceToSquared(camera.position)<145**2;if(g.userData.visualShadow!==near){g.userData.visualShadow=near;g.traverse(m=>{if(m.isMesh){m.castShadow=near;m.receiveShadow=near;}});}}
  graphicsIncidents(dt);
 }
 renderer.render(scene,camera);
}

// V61: free player-operated recovery of the player's own train.
// Self-recovery is never dispatched to the AI rescue state machine.
let selfRecoveryMission=null,selfRecoveryMenu=null,selfRecoveryButton=null,worksiteParkButton=null,worksiteHandoverButton=null,worksiteKeysLabel=null;
const selfRecoveryChoices=new Map();const SELF_VEHICLES={
 loader:{name:'Tracked recovery loader',speed:10,capacity:2,repairTime:9,color:0xe5b348},
 truck:{name:'Engineering service truck',speed:14,capacity:1,repairTime:6,color:0xe07b39},
 road:{name:'Heavy road recovery truck',speed:17,capacity:3,repairTime:7,color:0xe4b340},
 mammoth:{name:'Mammoth recovery crane',speed:19,capacity:5,repairTime:5,color:0xc79b28,requires:'heavyCrane'}
};
function requestPaidRecovery(road=false){
 if(selfRecoveryMission||rescueJob||playerSignalOwner.rescueOperation)return false;
 if(v>.25||health===100||aircraftMode){$('status').textContent='Stop a damaged train before calling rescue';return false;}
 if(money<300){openSelfRecoveryMenu();return false;}
 money-=300;stop();rescueJob={time:20,phase:0};startRescueOperation('player',playerSignalOwner,false,road===true?'dispatch-road':'dispatch');$('status').textContent=road===true?'Road rescue crew requested':'Rescue crew dispatched';return true;
}
function openSelfRecoveryMenu(){
 if(selfRecoveryMission){$('status').textContent='Finish your current self-recovery worksite.';return false;}
 if(rescueJob||playerSignalOwner.rescueOperation||activeWorksite||aircraftMode||v>.25||health===100){$('status').textContent='Stop a damaged train and finish any active rescue first';return false;}
 if(!selfRecoveryMenu)return false;
 for(const [id,b] of selfRecoveryChoices){b.disabled=!!SELF_VEHICLES[id].requires&&!fleetOwns(SELF_VEHICLES[id].requires);}
 selfRecoveryMenu.style.display='block';heldDriveKeys.clear();stop();return true;
}
function initSelfRecoveryUI(){
 selfRecoveryButton=document.createElement('button');selfRecoveryButton.className='selfRecoveryButton';selfRecoveryButton.textContent='Free self-recovery';selfRecoveryButton.onclick=openSelfRecoveryMenu;$('repair').after(selfRecoveryButton);
 selfRecoveryMenu=document.createElement('div');selfRecoveryMenu.className='selfRecoveryMenu';selfRecoveryMenu.style.display='none';
 const title=document.createElement('h2');title.textContent='FREE SELF-RECOVERY';selfRecoveryMenu.append(title);
 const desc=document.createElement('p');desc.textContent='Choose an off-track vehicle from the road rescue fleet at the nearby maintenance access point. Drive to your train, carry the wreckage to the scrap skip, repair the carriages, and return the vehicle. No AI crew or fee.';selfRecoveryMenu.append(desc);
 for(const [id,spec] of Object.entries(SELF_VEHICLES)){const b=document.createElement('button');b.className='selfRecoveryChoice';b.textContent=spec.name+' · '+spec.capacity+' debris '+(spec.capacity===1?'load':'loads')+' · '+spec.repairTime+' s per repair';b.onclick=()=>beginSelfRecovery(id);selfRecoveryChoices.set(id,b);selfRecoveryMenu.append(b);}
 const cancel=document.createElement('button');cancel.textContent='Cancel';cancel.onclick=()=>selfRecoveryMenu.style.display='none';selfRecoveryMenu.append(cancel);document.body.append(selfRecoveryMenu);
}
function selfRecoveryTruck(){
 const g=new T.Group();scene.add(g);
 box(g,0,.69,0,2.08,.38,4.6,0x46515a);
 for(const x of [-1.02,1.02])for(const z of [-1.5,1.5]){
  const tire=new T.Mesh(new T.CylinderGeometry(.49,.49,.32,14),mat(0x272d31));tire.rotation.z=Math.PI/2;tire.position.set(x,.5,z);g.add(tire);
  const hub=new T.Mesh(new T.CylinderGeometry(.22,.22,.35,12),mat(0x849198));hub.rotation.z=Math.PI/2;hub.position.copy(tire.position);g.add(hub);
 }
 box(g,0,1.45,1.1,2,1.26,1.72,0xe07b39);box(g,0,1.96,1.98,1.75,.52,.07,0x243e52);
 for(const x of [-1.02,1.02]){box(g,x,1.95,1.2,.05,.51,.72,0x243e52);box(g,x,1.2,1.15,.07,.14,.65,0xe8cd9b);}
 box(g,0,2.15,1.15,2.12,.20,1.85,0xe07b39);box(g,0,.94,-.8,2.1,.23,2.3,0x6f7d85);
 for(const x of [-.99,.99])box(g,x,1.2,-.8,.13,.48,2.3,0xe07b39);
 const mast=new T.Group();mast.position.set(0,1,-.85);g.add(mast);box(mast,-.72,.65,.15,.25,1.3,.25,0xd7b348);
 const lift=new T.Group();lift.position.set(0,.2,0);mast.add(lift);box(lift,-.3,.66,0,1.15,.16,.16,0xdcb34d);
 const hold=new T.Group();hold.position.set(.05,.25,-.35);lift.add(hold);
 const spray=new T.Group();scene.add(spray);spray.visible=false;return {g,mast,lift,hold,spray,droplets:[]};
}
function selfRecoveryBoxes(anchor){
 scene.updateMatrixWorld(true);const bounds=[],range=155;
 for(const root of [...sceneryClearanceGroups,...depotTracks.map(a=>a.shed)]){
  if(!root?.parent)continue;
  root.traverse(m=>{if(!m.isMesh||!m.visible||m.material?.transparent)return;
   for(let parent=m.parent;parent;parent=parent.parent){if(!parent.visible)return;if(parent===root)break;}
   if(m.geometry?.type==='PlaneGeometry'||m.geometry?.type==='RingGeometry')return;
   const b=new T.Box3().setFromObject(m),size=b.getSize(new T.Vector3());
   if(b.isEmpty()||size.y<.15||b.max.y<anchor.y+.12||b.min.y>anchor.y+2.65||b.max.x<anchor.x-range||b.min.x>anchor.x+range||b.max.z<anchor.z-range||b.min.z>anchor.z+range)return;
   bounds.push(b);
  });
 }
 return bounds;
}
function selfRecoveryClear(p,boxes,padding=1.45,allTrains=true){
 for(const b of boxes)if(p.x>b.min.x-padding&&p.x<b.max.x+padding&&p.z>b.min.z-padding&&p.z<b.max.z+padding&&p.y+2.4>b.min.y&&p.y+.18<b.max.y)return false;
 const vehicles=[...cars,...bots.filter(b=>allTrains||b.wrecked||b.rescueOperation).flatMap(b=>b.cars),...rescueRailVehicles.flatMap(b=>b.cars)];
 for(const c of vehicles){
  if(Math.abs(c.position.y-p.y)>2.6||Math.abs(c.position.x-p.x)>9||Math.abs(c.position.z-p.z)>9)continue;
  const dx=p.x-c.position.x,dz=p.z-c.position.z,side=Math.abs(dx*Math.cos(c.rotation.y)-dz*Math.sin(c.rotation.y)),ahead=Math.abs(dx*Math.sin(c.rotation.y)+dz*Math.cos(c.rotation.y));
  if(side<1.4+padding&&ahead<4.9+padding)return false;
 }
 return true;
}
function selfRecoverySite(){
 const anchor=trainPose(0)[0].clone(),boxes=selfRecoveryBoxes(anchor),step=4,n=34,size=n*2+1;
 const cell=(ix,iz)=>ix+iz*size,at=k=>new T.Vector3(anchor.x+(k%size-n)*step,anchor.y,anchor.z+(Math.floor(k/size)-n)*step),allowed=new Map();
 const safe=k=>{if(!allowed.has(k)){const p=at(k);allowed.set(k,selfRecoveryClear(p,boxes,1.6,false));}return allowed.get(k);};
 const all=Array.from({length:size*size},(_,k)=>k),distance=(k,p)=>{const a=at(k);return Math.hypot(a.x-p.x,a.z-p.z);};
 const railClear=p=>!industryTrackSamples.some(q=>Math.abs(q.y-p.y)<2.8&&Math.hypot(q.x-p.x,q.z-p.z)<7);
 const starts=all.filter(k=>distance(k,anchor)<26&&safe(k)).sort((a,b)=>distance(a,anchor)-distance(b,anchor));
 const visited=new Set();let best=null;
 for(const initial of starts){
  if(visited.has(initial))continue;const queue=[initial],prev=new Map([[initial,null]]);visited.add(initial);
  for(let i=0;i<queue.length;i++){const k=queue[i],x=k%size,z=Math.floor(k/size);
   for(const [dx,dz] of [[1,0],[-1,0],[0,1],[0,-1]]){const xx=x+dx,zz=z+dz;if(xx<0||zz<0||xx>=size||zz>=size)continue;const kk=cell(xx,zz);if(!prev.has(kk)&&safe(kk)){prev.set(kk,k);visited.add(kk);queue.push(kk);}}
  }
  const targets=cars.map((car,i)=>{const p=car.position,options=queue.filter(k=>distance(k,p)<26).sort((a,b)=>distance(a,p)-distance(b,p));return options[0]??queue.reduce((a,k)=>distance(k,p)<distance(a,p)?k:a,initial);});
  if(!targets.length)continue;
  const pads=queue.filter(k=>distance(k,anchor)>=68&&distance(k,anchor)<=118).sort((a,b)=>Math.abs(distance(a,anchor)-86)-Math.abs(distance(b,anchor)-86));
  let dockKey=null,dump=null;
  for(const k of pads){const p=at(k);if(!selfRecoveryClear(p,boxes,3,false)||!railClear(p))continue;
   for(const [x,z] of [[6,0],[-6,0],[0,6],[0,-6]]){const v=p.clone().add(new T.Vector3(x,0,z));if(selfRecoveryClear(v,boxes,2.4,false)&&railClear(v)){dockKey=k;dump=v;break;}}
   if(dockKey!==null)break;
  }
  if(dockKey===null)continue;
  const cost=targets.reduce((sum,k,i)=>sum+distance(k,cars[i].position),0);
  if(!best||cost<best.cost){const routeKeys=new Set();for(const k of [dockKey,...targets]){let i=k;while(i!==null&&i!==undefined){routeKeys.add(i);i=prev.get(i);}}best={anchor,boxes,dock:at(dockKey),dump,access:targets.map(at),route:[...routeKeys].map(at),cost};}
  if(cost<28)break;
 }
 if(best)return best;
 // A maintenance access point is selected on clear cells even on awkward curved track.
 // The fallback uses the largest reachable shoulder rather than teleporting the train.
 const target=starts[0];if(target===undefined)return null;
 const access=cars.map(c=>all.filter(k=>safe(k)).reduce((a,k)=>distance(k,c.position)<distance(a,c.position)?k:a,target)).map(at);
 const pad=all.filter(k=>safe(k)&&distance(k,anchor)>45&&distance(k,anchor)<118&&railClear(at(k))).sort((a,b)=>distance(a,anchor)-distance(b,anchor))[0];
 if(pad===undefined)return null;
 const dock=at(pad),dump=dock.clone().add(new T.Vector3(5,0,0));return {anchor,boxes,dock,dump,access,route:[dock,...access],cost:99};
}
function selfRecoveryPlatform(site){
 // On an elevated bridge or in a tunnel the maintenance vehicle runs on temporary
 // access decking at track level, rather than dropping through the ground.
 if(Math.abs(site.anchor.y)<1.5)return null;
 const cells=new Map();for(const p of site.route)for(const dx of [-4,0,4])for(const dz of [-4,0,4]){const x=p.x+dx,z=p.z+dz;cells.set(x.toFixed(2)+','+z.toFixed(2),new T.Vector3(x,site.anchor.y-.11,z));}
 const mesh=new T.InstancedMesh(new T.BoxGeometry(3.99,.18,3.99),mat(0x57666c),cells.size),obj=new T.Object3D();let i=0;
 for(const p of cells.values()){obj.position.copy(p);obj.updateMatrix();mesh.setMatrixAt(i++,obj.matrix);}mesh.instanceMatrix.needsUpdate=true;mesh.computeBoundingSphere();scene.add(mesh);return mesh;
}
function selfRecoverySkip(site){
 const g=new T.Group();scene.add(g);g.position.copy(site.dump);box(g,0,.22,0,3.5,.42,5.2,0x596971);
 for(const x of [-1.73,1.73])box(g,x,.85,0,.15,1.25,5.2,0x397b65);
 for(const z of [-2.52,2.52])box(g,0,.85,z,3.5,1.25,.15,0x397b65);
 return g;
}
function beginSelfRecovery(kind,restoredSite=null){
 if(!SELF_VEHICLES[kind]||SELF_VEHICLES[kind].requires&&!fleetOwns(SELF_VEHICLES[kind].requires)||selfRecoveryMission||rescueJob||playerSignalOwner.rescueOperation||activeWorksite||aircraftMode||health===100||v>.25)return false;
 const site=restoredSite||selfRecoverySite();if(!site){$('status').textContent='No safe maintenance access available. Retry from another vehicle position.';return false;}
 if(selfRecoveryMenu)selfRecoveryMenu.style.display='none';
 const spec=SELF_VEHICLES[kind],rig=kind==='mammoth'?roadRescueRig('heavyCrane'):kind==='road'?roadRescueRig('recovery'):kind==='truck'?selfRecoveryTruck():worksiteVehicle('debris'),point=cars[0].position.clone(),loc=signalPosition(playerSignalOwner),yaw=Math.atan2(site.access[0].x-site.dock.x,site.access[0].z-site.dock.z);
 rig.g.position.copy(site.dock);rig.g.rotation.y=yaw;
 const skip=selfRecoverySkip(site),deck=selfRecoveryPlatform(site);
 const op={request:'self',target:playerSignalOwner,phase:'manual',manualWorksite:true,finished:false,kind:'repair',point,track:loc?.track,q:loc?.q??0,age:0,stage:0,crew:[],partsStart:[],parts:[]};
 const bundles=cars.map((c,i)=>({car:i,point:site.access[i].clone(),pieces:[],state:'ground'}));
 for(const m of playerDebris){if(!m.parent)continue;let closest=0;for(let i=1;i<cars.length;i++)if(cars[i].position.distanceToSquared(m.position)<cars[closest].position.distanceToSquared(m.position))closest=i;bundles[closest].pieces.push(m);}
 const items=bundles.filter(b=>b.pieces.length);
 const repairs=site.access.map((p,i)=>{const g=new T.Group();scene.add(g);g.position.copy(p);const lamp=new T.Mesh(new T.BoxGeometry(.32,.28,.32),new T.MeshStandardMaterial({color:0xe8b148,emissive:0x9c6517}));lamp.position.y=.78;g.add(lamp);box(g,0,.32,0,.35,.65,.35,0x53656c);return {g,lamp,car:i,progress:0,done:false};});
 const w={selfRecovery:true,accessKey:{selfRecoveryAccess:true},accessPoints:[...site.route,...site.access,site.dock,site.dump,site.anchor],priorityAudit:0,priorityCleared:0,site,op,rig,spec,kind,dock:site.dock.clone(),skip,deck,yaw,speed:0,raised:false,items,cargo:[],transfer:null,target:site.access[0].clone(),targetRing:worksiteMarker(0xffb650,1.75),dockRing:worksiteMarker(0x69e7a3,3.0),repairs,patient:null,returnReady:false,clock:0,storedPieces:0,message:'Drive to the amber marker beside the wreck. Stop before using the crane.'};
 w.dockRing.position.copy(w.dock).y+=.12;op.worksite=w;selfRecoveryMission=w;activeWorksite=w;playerSignalOwner.rescueOperation=op;rescueOperations.push(op);
 heldDriveKeys.clear();worksiteKeys.clear();v=0;stop();refreshEmergencyProtection();signalRefresh();clearSelfRecoveryTraffic(0,true);selfRecoveryTarget(w);
 $('status').textContent='Free self-recovery — protected access secured · '+w.priorityCleared+' AI trains cleared';return true;
}
function selfRecoveryCanMove(p,w){
 if(p.distanceTo(w.site.anchor)>150)return false;
 if(w.deck&&!w.site.route.some(q=>Math.hypot(q.x-p.x,q.z-p.z)<9))return false;
 return selfRecoveryClear(p,w.site.boxes,1.38,true);
}
function selfRecoveryTarget(w){
 const allStored=w.items.every(b=>b.state==='stored');
 const open=w.items.filter(b=>b.state==='ground').sort((a,b)=>a.point.distanceToSquared(w.rig.g.position)-b.point.distanceToSquared(w.rig.g.position));
 let p=w.dock;
 if(!w.returnReady&&!allStored&&w.cargo.length<w.spec.capacity&&open.length)p=open[0].point;
 else if(allStored&&!w.returnReady){const r=w.repairs.filter(x=>!x.done).sort((a,b)=>a.g.position.distanceToSquared(w.rig.g.position)-b.g.position.distanceToSquared(w.rig.g.position))[0];if(r)p=r.g.position;}
 if(w.transfer)p=w.transfer.point;
 w.target.copy(p);w.targetRing.position.copy(p).y+=.10;
}
function selfRecoveryTransfer(w,bundle,mode){
 const load=mode==='pick',hold=load?w.rig.hold:w.skip,at=load?w.cargo.length:w.storedPieces,arr=[];
 for(let i=0;i<bundle.pieces.length;i++){
  const m=bundle.pieces[i];scene.attach(m);const from=m.position.clone(),scale=m.scale.clone(),bb=new T.Box3().setFromObject(m).getSize(new T.Vector3()),n=load?at*10+i:at+i;
  const slot=load?new T.Vector3((n%3-1)*.38,.25+Math.floor((n%10)/6)*.20,(Math.floor(n/3)%3-1)*.35):new T.Vector3((n%4-1.5)*.63,.52+Math.floor(n/16)*.27,(Math.floor(n/4)%4-1.5)*.94);
  const targetScale=scale.clone().multiplyScalar(Math.min(1,(load?.42:.65)/Math.max(.05,bb.x,bb.y,bb.z)));
  arr.push({m,from,scale,slot,targetScale});
 }
 bundle.state=load?'lifting':'unloading';w.transfer={bundle,mode,hold,arr,t:0,point:load?bundle.point.clone():w.dock.clone()};w.raised=true;
}
function selfRecoveryAction(w){
 if(w.transfer)return false;
 if(Math.abs(w.speed)>1.1){w.message='Brake with Space before operating the equipment.';return false;}
 if(w.returnReady){
  if(w.rig.g.position.distanceTo(w.dock)<5.5)return finishSelfRecovery(w);
  w.message='All repairs complete. Drive back to the green service marker and press E.';return false;
 }
 if(w.cargo.length&&w.rig.g.position.distanceTo(w.dock)<5.5){selfRecoveryTransfer(w,w.cargo[0],'unload');return true;}
 if(!w.items.every(b=>b.state==='stored')){
  if(w.cargo.length>=w.spec.capacity){w.message='Vehicle full. Drive to the green service marker and press E to unload.';return false;}
  const b=w.items.filter(x=>x.state==='ground').sort((a,b)=>a.point.distanceToSquared(w.rig.g.position)-b.point.distanceToSquared(w.rig.g.position))[0];
  if(b&&b.point.distanceTo(w.rig.g.position)<5.5){selfRecoveryTransfer(w,b,'pick');return true;}
  w.message=w.cargo.length?'Collect the next load or return to the scrap skip.':'Drive within 5 m of the highlighted wreck load, then stop and press E.';return false;
 }
 w.message='Stop beside an amber carriage marker and HOLD E to repair it.';return true;
}
function updateSelfRecoveryWork(w,dt,using){
 const tr=w.transfer;
 if(tr){
  tr.t+=dt;const u=Math.min(1,tr.t/(tr.mode==='pick'?2.2:2.5));
  w.rig.lift.position.y=.20+Math.sin(u*Math.PI)*.82;
  for(const a of tr.arr){const to=tr.hold.localToWorld(a.slot.clone());a.m.position.copy(a.from).lerp(to,u);a.m.position.y+=Math.sin(u*Math.PI)*1.8;a.m.scale.copy(a.scale).lerp(a.targetScale,u);}
  if(u>=1){
   for(const a of tr.arr){tr.hold.attach(a.m);a.m.position.copy(a.slot);a.m.rotation.set(0,0,0);a.m.scale.copy(a.targetScale);}
   if(tr.mode==='pick'){tr.bundle.state='carried';w.cargo.push(tr.bundle);w.message='Wreck material loaded. Return to the scrap skip or collect the next load.';}
   else{tr.bundle.state='stored';w.cargo.splice(w.cargo.indexOf(tr.bundle),1);w.storedPieces+=tr.bundle.pieces.length;w.message='Debris unloaded. '+(w.items.every(b=>b.state==='stored')?'Drive to the amber repair markers.':'Return to the wreck for remaining material.');}
   w.transfer=null;w.raised=false;w.rig.lift.position.y=.2;
  }
 }
 if(!w.transfer&&w.items.every(b=>b.state==='stored')&&!w.returnReady){
  const r=w.repairs.find(r=>!r.done&&r.g.position.distanceTo(w.rig.g.position)<5.5);
  if(r&&using){r.progress=Math.min(1,r.progress+dt/w.spec.repairTime);w.message='Repairing carriage '+(r.car+1)+' · '+Math.floor(r.progress*100)+'%';
   if(r.progress>=1-1e-7){r.done=true;r.progress=1;r.lamp.material.color.setHex(0x52d18b);r.lamp.material.emissive.setHex(0x216a38);w.message='Carriage repaired. Move to the next amber marker.';}}
  if(w.repairs.every(r=>r.done)){w.returnReady=true;w.message='All carriages repaired. Return to the green service marker and press E to finish.';}
 }
 selfRecoveryTarget(w);
}
function finishSelfRecovery(w){
 if(selfRecoveryMission!==w||!w.returnReady||w.transfer||w.rig.g.position.distanceTo(w.dock)>=5.5||!w.items.every(b=>b.state==='stored')||!w.repairs.every(r=>r.done))return false;
 // The player carried every piece to this skip. Only AFTER repairs are complete
 // transport the collected material to the recycling factory through the existing freight truck.
 const parts=w.items.flatMap(b=>b.pieces).filter(m=>m.parent).map(m=>({m}));let transported=false;
 if(parts.length&&recyclingWorks&&Math.abs(w.dock.y)<1.5){
  transported=autoSalvageTruck({partsStart:parts,workPad:w.site.dump.clone()});
 }
 if(transported)for(const {m} of parts){const i=playerDebris.indexOf(m);if(i>=0)playerDebris.splice(i,1);}
 else for(const {m} of parts){m.removeFromParent();const i=wrecks.indexOf(m);if(i>=0)wrecks.splice(i,1);const j=playerDebris.indexOf(m);if(j>=0)playerDebris.splice(j,1);m.geometry.dispose();}
 w.op.finished=true;const index=rescueOperations.indexOf(w.op);if(index>=0)rescueOperations.splice(index,1);playerSignalOwner.rescueOperation=null;
 selfRecoveryMission=null;activeWorksite=null;worksiteKeys.clear();heldDriveKeys.clear();sirenOn=false;
 for(const g of [w.rig.g,w.rig.spray,w.skip,w.deck,w.targetRing,w.dockRing,...w.repairs.map(r=>r.g)])if(g)disposeRescueObject(g);
 restoreTrain();cars.forEach((g,i)=>{const [p,t]=trainPose(i*10.5);g.position.copy(p);g.rotation.set(0,Math.atan2(t.x,t.z),0);});
 v=0;stop();refreshEmergencyProtection();signalRefresh();$('status').textContent='Self-recovery complete — train repaired for $0. Return to driving.';return true;
}
function selfRecoveryUI(w){
 worksiteTitle.textContent='SELF-RECOVERY · '+w.spec.name.toUpperCase()+' · '+Math.round(Math.abs(w.speed)*3.6)+' km/h';
 const dist=Math.round(w.rig.g.position.distanceTo(w.target)),bearing=Math.atan2(w.target.x-w.rig.g.position.x,w.target.z-w.rig.g.position.z),delta=Math.atan2(Math.sin(bearing-w.yaw),Math.cos(bearing-w.yaw)),direction=Math.abs(delta)<.35?'ahead':Math.abs(delta)>2.6?'behind':delta>0?'right':'left';
 worksiteReadout.textContent='Debris delivered '+w.items.filter(b=>b.state==='stored').length+'/'+w.items.length+' · Load '+w.cargo.length+'/'+w.spec.capacity+' · Repairs '+w.repairs.filter(r=>r.done).length+'/'+w.repairs.length+' · Target '+dist+' m '+direction+' · Access reserved · '+w.priorityCleared+' AI cleared';
 worksiteHint.textContent=w.message;
 worksiteActionButton.textContent=w.returnReady?'E · Finish recovery':w.items.every(b=>b.state==='stored')?'Hold E · Repair carriage':'E · Collect / unload wreckage';
 worksiteLiftButton.style.display='none';worksiteParkButton.style.display='none';worksiteHandoverButton.style.display='none';worksiteKeysLabel.textContent='W/S drive · A/D steer · Shift creep · Space brake · E work · T siren';
}

// Aircraft-enabled manual rescue. A plane drops an actual remote service kit;
// the pilot lands before operating it. A helicopter deploys a local vehicle
// beside its landing site. The incident is never completed by the drop itself.
let airManualMission=null,airCancelButton=null;
function chooseAirGroundPad(target,aircraft,plane){
 const loc=target.kind==='incident'?{track:incidentTrack(target.target),q:target.target.at}:signalPosition(target.target),base=target.point;
 let pad=rescueLanding(base,loc?.track,loc?.q);
 if(!plane){
  const p=aircraft.rig.root.position,yaw=aircraft.yaw;
  const choices=[[-5,0],[5,0],[-8,0],[8,0],[0,6],[0,-6]].map(([x,z])=>p.clone().add(new T.Vector3(Math.cos(yaw)*x+Math.sin(yaw)*z,0,-Math.sin(yaw)*x+Math.cos(yaw)*z)));
  pad=choices.find(q=>rescueGround(q)<=q.y+1.5&&!industryTrackSamples.some(x=>Math.hypot(x.x-q.x,x.z-q.z)<4))||pad;
 }
 pad.y=0;return pad;
}
function reserveAirManual(target,a,pad,ready){
 if(airManualMission||target.target.rescueOperation)return null;
 const data=rescueTargetFor(target.kind,target.target),op={...data,request:target.kind,target:target.target,auto:false,source:'player-air-manual',phase:'air-staged',age:0,stage:0,rail:null,heli:null,crew:[],finished:false,workTime:15,partsStart:[],workPad:pad.clone(),pad:pad.clone()};
 const mission={aircraft:a,target:target.target,kind:target.kind,pad:pad.clone(),ready,op,crate:null,completed:false};
 op.airMission=mission;target.target.rescueOperation=op;target.target.playerClaim=true;target.target.claimAway=0;if(target.kind==='incident'){target.target.remaining=1;target.target.automatic=false;}else{target.target.recovery=1;target.target.autoRecovery=false;}
 rescueOperations.push(op);airManualMission=mission;return mission;
}
function startAirManualWorksite(mission){
 if(airManualMission!==mission||!mission.ready||activeWorksite||!aircraftMode||playerAircraft!==mission.aircraft||!playerAircraft.landed||Math.abs(playerAircraft.speed)>1.1)return false;
 if(mission.aircraft.kind==='plane'&&!rescueAirfieldContains(playerAircraft.rig.root.position))return false;
 aircraftMode=false;aircraftKeys.clear();heldDriveKeys.clear();const op=mission.op;
 startManualWorksite(op);op.playerLoad=false;
 if(mission.crate){disposeRescueObject(mission.crate);mission.crate=null;}
 $('status').textContent='You have control of the air rescue ground vehicle. Recover all material and secure the site yourself.';return true;
}
function cancelAirManualMission(){
 const m=airManualMission;if(!m||activeWorksite)return false;if(m.cargo){$('status').textContent='Deliver the loaded basket before leaving this assignment.';return false;}
 for(let i=airDrops.length-1;i>=0;i--)if(airDrops[i].manualMission===m){disposeRescueObject(airDrops[i].g);airDrops.splice(i,1);}
 if(m.crate)disposeRescueObject(m.crate);const i=rescueOperations.indexOf(m.op);if(i>=0)rescueOperations.splice(i,1);
 if(m.target.rescueOperation===m.op)m.target.rescueOperation=null;m.target.playerClaim=false;m.target.claimAway=0;
 if(m.kind==='incident')m.target.remaining=0;else m.target.recovery=0;
 airManualMission=null;$('status').textContent='Air rescue assignment cancelled. The incident remains open.';return true;
}
function landManualAirDrop(drop){
 const m=drop.manualMission;if(!m||airManualMission!==m)return;
 m.ready=true;const crate=new T.Group();scene.add(crate);crate.position.copy(m.pad);box(crate,0,.63,0,1.45,1.2,1.4,0xe4a451);box(crate,0,1.26,0,1.55,.18,1.5,0x566971);m.crate=crate;
 $('status').textContent='Remote rescue equipment landed. Return to the runway, land, stop, then press R to operate it.';
}
function finishAirManualMission(m){
 if(!m||airManualMission!==m)return;
 m.completed=!m.cargo;if(!m.cargo)airManualMission=null;aircraftMode=true;playerAircraft=m.aircraft;aircraftKeys.clear();worksiteKeys.clear();heldDriveKeys.clear();m.aircraft.speed=0;m.aircraft.target=0;
 if(m.crate)disposeRescueObject(m.crate);m.crate=null;$('status').textContent=m.cargo?'Ground work complete. Take off, attach the loaded basket, then fly it to Rail Recycling Works.':'Air rescue completed by you — returned to the parked aircraft.';
}

// V63 road rescue fleet. Local field deployments remain available even when
// the depot's railway cannot be reached. Road units never occupy rail slots.
const ROAD_ROLES={
 recovery:{name:'Road recovery truck',kind:'repair',speed:17,color:0xe4b340},
 clearance:{name:'Road debris loader',kind:'debris',speed:12,color:0xe6b03a},
 engineering:{name:'Road engineering truck',kind:'signal',speed:19,color:0xe07b39},
 fire:{name:'Road fire engine',kind:'fire',speed:18,color:0xc43e35},
 medical:{name:'Road ambulance',kind:'medical',speed:21,color:0xe7eee7}
};
let roadGarage=null,roadGarageMenu=null,roadGarageButton=null,roadPaidButton=null,roadStandby=null;
function roadRoleFor(kind){return kind==='repair'?'recovery':kind==='debris'?'clearance':kind==='signal'?'engineering':kind==='fire'?'fire':'medical';}
function roadRescueRig(role){
 if(FLEET_ROADS[role])return upgradeRoadRig(roadRescueRig(FLEET_ROADS[role].base),role);if(role==='clearance')return worksiteVehicle('debris');
 const rig=selfRecoveryTruck(),g=rig.g,c=ROAD_ROLES[role]?.color||0xe4b340;
 // Different bodies on a common wheeled service chassis, with functional lift,
 // cargo attachment points and the same water nozzle as the fire worksite.
 g.traverse(m=>{if(m.isMesh&&m.material?.color?.getHex()===0xe07b39)m.material=mat(c);});
 if(role==='recovery'){box(g,0,1.22,-.42,2.15,.26,2.7,0x9caaa9);box(g,-.8,1.38,-.35,.32,.35,2.45,0x535e65);box(g,.8,1.38,-.35,.32,.35,2.45,0x535e65);box(rig.mast,0,1.18,-.18,.24,.28,1.9,c);}
 if(role==='engineering'){for(const x of [-.61,.61]){box(g,x,1.38,-.8,.81,.8,2,0xe2a25b);box(g,x,1.47,-1.85,.57,.28,.08,0x6b7477);}}
 if(role==='fire'||role==='medical'){
  rig.mast.visible=false;rig.hold.position.set(0,.45,-.35);
  box(g,0,1.53,-.75,2.1,1.32,2.45,c);box(g,0,2.24,-.75,2.18,.13,2.55,role==='fire'?0xced4cf:0xe7eee7);
  for(const side of [-1,1]){if(role==='fire'){box(g,side*1.06,1.47,-.7,.06,.94,1.7,0x8c9ba1);for(let y=1.15;y<1.9;y+=.18)box(g,side*1.1,y,-.7,.045,.045,1.68,0x58646a);}else{box(g,side*1.07,1.6,-.72,.05,.58,.16,0xb83f3d);box(g,side*1.08,1.6,-.72,.05,.18,.58,0xb83f3d);box(g,side*1.07,1.13,-.72,.05,.14,2.3,0xe5b24e);}}
  if(role==='fire'){box(g,0,2.42,-.4,.28,.25,.75,0x344b54);disposeRescueObject(rig.spray);const donor=worksiteVehicle('fire');rig.spray=donor.spray;rig.droplets=donor.droplets;disposeRescueObject(donor.g);}
 }
 for(const x of [-.78,.78])box(g,x,1.05,2.02,.35,.2,.08,0xffefc9);
 return rig;
}
function initRoadGarage(){
 const g=new T.Group();scene.add(g);let site=null;
 for(const r of [76,105,145,190,245,330,440]){for(let i=0;i<24;i++){
  const a=i*Math.PI/12;g.position.set(dp.x+Math.cos(a)*r,0,dp.z+Math.sin(a)*r);g.rotation.y=a+Math.PI/2;g.updateMatrixWorld(true);
  const bb=new T.Box3(new T.Vector3(-18,0,-9),new T.Vector3(18,5,15)).applyMatrix4(g.matrixWorld);
  if(industryBoxClear(g,[-18,0,-9],[18,5,15])&&!rescueStructureBounds.some(b=>b.clone().expandByScalar(5).intersectsBox(bb))){site=g.position.clone();break;}
 }if(site)break;}
 if(!site){scene.remove(g);return false;}
 box(g,0,.035,3,36,.08,24,0x59666a);box(g,0,2,-8,35,4,.4,0x52636c);for(const x of [-17.3,17.3])box(g,x,2,-2.9,.4,4,10.5,0x52636c);
 for(const x of [-10.5,-3.5,3.5,10.5])box(g,x,2,2,.25,4,.4,0x9da9ab);
 box(g,0,4.2,-2.5,35.4,.35,11.4,0x7d9298);box(g,0,3.65,3.2,35.4,.72,.25,0x264a57);
 const sign=document.createElement('canvas');sign.width=1024;sign.height=128;const sc=sign.getContext('2d');sc.fillStyle='#264a57';sc.fillRect(0,0,1024,128);sc.fillStyle='#edf5f4';sc.font='bold 67px sans-serif';sc.textAlign='center';sc.fillText('ROAD RESCUE GARAGE',512,88);
 const board=new T.Mesh(new T.PlaneGeometry(17,1.55),new T.MeshBasicMaterial({map:new T.CanvasTexture(sign),side:T.DoubleSide}));board.position.set(0,4.05,3.39);g.add(board);
 const fleet={};for(const [i,role] of Object.keys(ROAD_ROLES).entries()){
  const x=(i-2)*7;box(g,x-3.3,.09,8,.12,.03,10,0xf4c66b);
  const rig=roadRescueRig(role);g.add(rig.g);rig.g.position.set(x,.09,-2);rig.g.rotation.y=0;rig.spray.visible=false;
  fleet[role]={rig,point:new T.Vector3(x,.09,7)};
 }
 g.updateMatrixWorld(true);roadGarage={g,fleet,point:g.localToWorld(new T.Vector3(0,0,11))};sceneryClearanceGroups.push(g);
 // Include the physical walls, but not the open bays or elevated canopy.
 for(const m of g.children)if(m.isMesh&&m.geometry?.type==='BoxGeometry'&&m.geometry.parameters.height>2&&m.geometry.parameters.width<36)rescueStructureBounds.push(new T.Box3().setFromObject(m));
 return true;
}
function roadFieldSite(point,track,q){
 if(Math.abs(point.y)>2.5)return null;
 const anchor=point.clone();anchor.y=0;const boxes=selfRecoveryBoxes(anchor),n=34,size=69,step=4;
 const cell=(x,z)=>x+z*size,at=k=>new T.Vector3(anchor.x+(k%size-n)*step,0,anchor.z+(Math.floor(k/size)-n)*step);
 const cache=new Map(),trackFree=p=>!industryTrackSamples.some(r=>Math.abs(r.y-p.y)<3&&Math.hypot(r.x-p.x,r.z-p.z)<6);
 const safe=k=>{if(!cache.has(k))cache.set(k,selfRecoveryClear(at(k),boxes,1.8,false));return cache.get(k);};
 const all=Array.from({length:size*size},(_,k)=>k);
 // Begin near the site but away from the rails, then find a connected access road.
 const garageDistance=roadGarage?.point.distanceTo(anchor)??Infinity,preferGarage=garageDistance>=64&&garageDistance<=110;
 const goals=all.filter(k=>{const p=at(k),d=p.distanceTo(anchor);return d>12&&d<28&&safe(k)&&trackFree(p);}).sort((a,b)=>at(a).distanceTo(anchor)-at(b).distanceTo(anchor));
 for(const goal of goals.slice(0,12)){
  const queue=[goal],parent=new Map([[goal,null]]);let fallback=null;
  for(let i=0;i<queue.length;i++){
   const k=queue[i],p=at(k),distance=p.distanceTo(anchor);
   if(distance>=64&&distance<=110&&safe(k)&&selfRecoveryClear(p,boxes,3.4,false)&&trackFree(p)){
    const dump=[new T.Vector3(6,0,0),new T.Vector3(-6,0,0),new T.Vector3(0,0,6),new T.Vector3(0,0,-6)].map(v=>p.clone().add(v)).find(v=>selfRecoveryClear(v,boxes,2.6,false)&&trackFree(v));
    if(dump){const route=[];let next=k;while(next!==null){route.push(at(next));next=parent.get(next);}const workPad=at(goal),fromGarage=preferGarage&&p.distanceTo(roadGarage.point)<5.5;const result={anchor,boxes,dock:p,dump,route,workPad,access:[workPad],fromGarage};if(!preferGarage||fromGarage)return result;if(!fallback)fallback=result;}
   }
   for(const [dx,dz] of [[1,0],[-1,0],[0,1],[0,-1]]){const x=k%size+dx,z=Math.floor(k/size)+dz;if(x<0||x>=size||z<0||z>=size)continue;const next=cell(x,z);if(parent.has(next)||!safe(next))continue;parent.set(next,k);queue.push(next);}
  }
 if(fallback)return fallback;
 }
 return null;
}
function roadAccessPoints(site){return [...site.route,site.dock,site.workPad,site.dump,site.anchor];}
function roadPossession(w){return {key:w.accessKey,p:w.site.anchor,radius:SELF_ACCESS_RADIUS,corridor:w};}
function roadActiveAccess(){return [selfRecoveryMission,activeWorksite?.roadRecovery?activeWorksite:null,...rescueOperations.map(o=>o.road)].filter(Boolean);}
function roadJamNear(op){
 return bots.some(b=>!b.wrecked&&!b.finished&&b.speed<.5&&!(b.wait>0)&&b.cars[0].position.distanceTo(op.point)<240)||op.rail&&op.rail.speed<.25&&op.age>6;
}
function dispatchRoadSupport(op){
 if(op.road||op.finished||op.phase!=='approach')return false;
 const site=roadFieldSite(op.point,op.track,op.q);if(!site)return false;
 const role=roadRoleFor(op.kind),rig=roadRescueRig(role);rig.g.position.copy(site.dock);
 const road={op,role,rig,site,accessKey:{roadAccess:true},accessPoints:roadAccessPoints(site),priorityAudit:0,priorityCleared:0,route:site.route,index:1,speed:ROAD_ROLES[role].speed*.65,returning:false};
 op.road=road;op.pad.copy(site.workPad);op.workPad.copy(site.workPad);op.source='dispatch-road';
 if(op.rail&&!op.rail.wrecked)retireRescueRail(op.rail);
 if(op.heli){disposeRescueObject(op.heli.root);op.heli=null;}
 refreshEmergencyProtection();signalRefresh();clearSelfRecoveryTraffic(0,true);return true;
}
function updateRoadSupport(road,dt){
 const p=road.rig.g.position,target=road.route[road.index];if(!target)return true;
 const delta=target.clone().sub(p),dist=delta.length();road.rig.g.rotation.y=Math.atan2(delta.x,delta.z);
 const next=p.clone().addScaledVector(delta,Math.min(1,road.speed*dt/Math.max(.001,dist)));
 if(!selfRecoveryClear(next,road.site.boxes,1.35,true))return false;
 p.copy(next);if(dist<=road.speed*dt+.01){road.index++;if(road.index>=road.route.length)return true;}return false;
}
function roadTarget(role=null,origin=cars[0].position){
 const fits=(kind,target)=>!role||roadCompatible(role,rescueTargetFor(kind,target).kind);
 if(emergency&&activeIncident(emergency)&&!emergency.rescueOperation&&fits('incident',emergency))return {target:emergency,kind:'incident'};
 const candidates=[...incidentList().filter(e=>!e.rescueOperation&&fits('incident',e)).map(e=>({target:e,kind:'incident'})),...bots.filter(b=>b.wrecked&&!b.rescueOperation&&fits('bot',b)).map(b=>({target:b,kind:'bot'}))];
 return candidates.sort((a,b)=>rescueTargetFor(a.kind,a.target).point.distanceTo(origin)-rescueTargetFor(b.kind,b.target).point.distanceTo(origin))[0]||null;
}
function beginRoadRescue(role,chosen=roadTarget(),roadDriver=null){
 if(!chosen||!ROAD_ROLES[role]||!fleetOwns(role)||activeWorksite&&activeWorksite!==roadDriver||aircraftMode||selfRecoveryMission||rescueJob||crashed||v>.25||cargoJob||depotJob||rescueOperations.some(o=>o.manualWorksite&&!o.finished&&o!==roadDriver?.op))return false;
 if(roadDriver&&(!roadDriver.roadFreeDrive||roadDriver.roadRole!==role||Math.abs(roadDriver.speed)>1.1))return false;
 const {target,kind}=chosen;if(target.rescueOperation||kind==='incident'&&!activeIncident(target)||kind==='bot'&&!target.wrecked)return false;
 const data=rescueTargetFor(kind,target);
 const compatible=roadCompatible(role,data.kind);
 if(!compatible){$('status').textContent='Choose '+ROAD_ROLES[roadRoleFor(data.kind)].name+' for this incident.';return false;}
 const site=roadFieldSite(data.point,data.track,data.q);if(!site){$('status').textContent='No safe road access at this site. Use a rail or air rescue vehicle.';return false;}
 const op={...data,request:kind,target,auto:false,source:'player-road',phase:'manual',age:0,stage:0,rail:null,heli:null,crew:[],finished:false,workTime:10,partsStart:[],pad:site.dock.clone(),workPad:site.dump.clone(),roadMission:{role,site}};
 target.rescueOperation=op;target.playerClaim=true;target.claimAway=0;
 if(kind==='incident'){target.remaining=1;target.automatic=false;}else{target.recovery=1;target.autoRecovery=false;}
 if(roadDriver){removeRoadDriveSession(roadDriver);roadDriver.rig.spray.visible=false;}rescueOperations.push(op);const w=startManualWorksite(op,roadDriver);stop();v=0;sirenOn=true;
 if(roadGarageMenu)roadGarageMenu.style.display='none';roadStandby=role;
 refreshEmergencyProtection();signalRefresh();clearSelfRecoveryTraffic(0,true);
 $('status').textContent=ROAD_ROLES[role].name+(roadDriver?' on scene. Complete the incident and return to the green field pad.':site.fromGarage?' ready on the garage apron. Drive to the incident.':' dispatched to the field access pad. Drive to the incident.');return !!w;
}
function openRoadGarage(){
 if(activeWorksite||aircraftMode||rescueJob||selfRecoveryMission||crashed||v>.25){$('status').textContent='Stop your train before using the road rescue fleet. For your own wreck, choose Free self-recovery.';return false;}
 if(!roadGarageMenu)return false;const chosen=roadTarget(),data=chosen?rescueTargetFor(chosen.kind,chosen.target):null;roadGarageMenu.replaceChildren();
 const title=document.createElement('h2');title.textContent='DEPLOY FROM TRAIN';roadGarageMenu.append(title);
 const desc=document.createElement('p');desc.textContent='Deploy a vehicle at the nearest clear shoulder beside your stopped train. Drive to an incident and press R to respond.'+(chosen?' Selected incident: '+(chosen.target.kind||'Damaged train')+'.':'');roadGarageMenu.append(desc);
 for(const [role,spec] of Object.entries(ROAD_ROLES)){if(!fleetOwns(role))continue;const b=document.createElement('button');b.className='selfRecoveryChoice';b.textContent=(roadParkedFleet.has(role)?'Resume parked ':'Deploy ')+spec.name+' · '+Math.round(spec.speed*3.6)+' km/h';b.onclick=()=>beginRoadFreeDrive(role);roadGarageMenu.append(b);}
 if(chosen){const role=roadRoleFor(data.kind),quick=document.createElement('button');quick.className='selfRecoveryChoice';quick.textContent='Recommended · '+ROAD_ROLES[role].name;quick.onclick=()=>beginRoadFreeDrive(role);roadGarageMenu.append(quick);}
 const cancel=document.createElement('button');cancel.textContent='Cancel';cancel.onclick=()=>roadGarageMenu.style.display='none';roadGarageMenu.append(cancel);roadGarageMenu.style.display='block';return true;
}
function updateRoadGarageFleet(){
 if(!roadGarage)return;
 const away=new Set(rescueOperations.flatMap(o=>o.road?[o.road.role]:o.roadMission&&!o.finished?[o.roadMission.role]:[]));
 if(selfRecoveryMission)away.add(selfRecoveryMission.kind==='loader'?'clearance':selfRecoveryMission.kind==='truck'?'engineering':'recovery');if(activeWorksite?.roadFreeDrive)away.add(activeWorksite.roadRole);for(const role of roadParkedFleet.keys())away.add(role);for(const role of [...away])away.add(fleetRoadBase(role));
 for(const [role,bay] of Object.entries(roadGarage.fleet))bay.rig.g.visible=!away.has(role);
}
function initRoadGarageUI(){
 roadGarageMenu=document.createElement('div');roadGarageMenu.className='selfRecoveryMenu';roadGarageMenu.style.display='none';document.body.append(roadGarageMenu);
 roadGarageButton=document.createElement('button');roadGarageButton.textContent='Deploy road vehicle';roadGarageButton.onclick=openRoadGarage;$('repair').after(roadGarageButton);
 roadPaidButton=document.createElement('button');roadPaidButton.textContent='Call road rescue crew ($300)';roadPaidButton.onclick=()=>requestPaidRecovery(true);roadGarageButton.after(roadPaidButton);
 if(depotRolePanel){const b=document.createElement('button');b.textContent='Deploy from train';b.onclick=openRoadGarage;depotRolePanel.append(b);}
}

// V64: a selectable road role is an actual independently driven vehicle,
// not just an incident-bound worksite. Parked vehicles remain in the world.
const roadParkedFleet=new Map();
function roadCompatible(role,kind){
 role=fleetRoadBase(role);return roadRoleFor(kind)===role||kind==='repair'&&role==='engineering'||kind==='debris'&&role==='recovery';
}
function roadDriveSession(role,rig,yaw,home){
 const op={request:'road-free',source:'player-road-drive',phase:'manual',manualWorksite:true,finished:false,stage:0,age:0,target:null,kind:ROAD_ROLES[role].kind,parts:[]};
 const w={roadFreeDrive:true,roadRole:role,roadSpec:ROAD_ROLES[role],op,rig,dock:home.clone(),yaw,speed:0,raised:false,cargo:[],items:[],repairs:[],transfer:null,target:home.clone(),targetRing:worksiteMarker(0xffcb52,2),dockRing:worksiteMarker(0x69e7a3,3),clock:0,priorityAudit:0,navAudit:0,boxes:null,boxesAt:null,message:'You have control. Drive anywhere, or respond to a compatible incident.'};
 w.dockRing.position.copy(home).y+=.1;rig.g.rotation.y=yaw;op.worksite=w;rescueOperations.push(op);activeWorksite=w;roadStandby=role;
 heldDriveKeys.clear();worksiteKeys.clear();v=0;stop();roadFreeNavigation(w,0,true);updateRoadGarageFleet();refreshEmergencyProtection();signalRefresh();updateWorksiteCamera();updateWorksiteUI();return w;
}
// V69: the player's mobile road fleet unloads beside the parked train,
// rather than spawning at the fixed depot garage. NPC garage operations stay unchanged.
function roadTrainDeployment(){
 const carPoses=[2,1,0].map(i=>trainPose(i*10.5)).filter(([p])=>Math.abs(p.y)<=2.5);
 if(!carPoses.length)return null;
 const anchor=carPoses[0][0],boxes=selfRecoveryBoxes(anchor),water=new T.Box3().setFromObject(sea);
 const rails=industryTrackSamples.filter(p=>Math.abs(p.y)<3.5&&Math.hypot(p.x-anchor.x,p.z-anchor.z)<125);
 const groundSafe=(p,padding)=>Math.abs(p.x)<4940&&Math.abs(p.z)<4940&&
  !(p.x>water.min.x-2&&p.x<water.max.x+2&&p.z>water.min.z-2&&p.z<water.max.z+2)&&
  !rails.some(q=>Math.hypot(q.x-p.x,q.z-p.z)<5.2)&&
  rescueGround(p)<.85&&selfRecoveryClear(p,boxes,padding,true)&&
  ![...roadParkedFleet.values()].some(a=>a.rig.g.position.distanceTo(p)<4.8)&&
  !rescueOperations.some(op=>op.road?.rig.g.position.distanceTo(p)<4.8);
 // Prefer the loading end of the consist; progressively search both shoulders.
 // A clear exit lane is required as well as an unobstructed unload footprint.
 for(const [base,t] of carPoses){
  if(Math.abs(base.y)>2.5)continue;
  const heading=Math.atan2(t.x,t.z),side=new T.Vector3(t.z,0,-t.x).normalize(),along=new T.Vector3(t.x,0,t.z).normalize();
  for(const offset of [7,10,13,17,22,28,35,43,52,62])for(const shift of [0,5,-5,10,-10,17,-17,25,-25])for(const sign of [1,-1]){
   const point=base.clone().addScaledVector(side,sign*offset).addScaledVector(along,shift);point.y=0;
   if(!groundSafe(point,2.55))continue;
   // Face away from the railway if possible; otherwise parallel to it.
   for(const yaw of [heading+sign*Math.PI/2,heading,heading+Math.PI,heading+sign*Math.PI/4,heading+sign*3*Math.PI/4]){
    const forward=new T.Vector3(Math.sin(yaw),0,Math.cos(yaw));
    if([3,6,9,12,15].every(m=>groundSafe(point.clone().addScaledVector(forward,m),1.8)))return {point,yaw};
   }
  }
 }
 return null;
}
function roadHomeNearTrain(point){return [0,10.5,21].some(offset=>{const p=trainPose(offset)[0];return Math.abs(p.y)<2.5&&p.distanceTo(point)<82;});}
function beginRoadFreeDrive(role){
 if(!ROAD_ROLES[role]||!fleetOwns(role)||activeWorksite||aircraftMode||selfRecoveryMission||rescueJob||crashed||v>.25||cargoJob||depotJob||rescueOperations.some(o=>o.manualWorksite&&!o.finished)){
  $('status').textContent='Stop a healthy train and finish any current rescue before selecting a road vehicle.';return false;
 }
 const parked=roadParkedFleet.get(role),launch=!parked||!roadHomeNearTrain(parked.home)?roadTrainDeployment():null;
 if(!parked&&!launch){if(roadGarageMenu)roadGarageMenu.style.display='none';$('status').textContent='No safe ground access beside this train. Stop on open, level track and try again.';return false;}
 const home=launch?.point||parked.home,rig=parked?.rig||roadRescueRig(role),yaw=parked?parked.yaw:launch.yaw;
 if(parked)roadParkedFleet.delete(role);
 else rig.g.position.copy(home);
 if(roadGarageMenu)roadGarageMenu.style.display='none';
 const w=roadDriveSession(role,rig,yaw,home);
 w.message=parked?'Resumed parked vehicle. Green ring marks your train return point.':'Deployed beside your train. Drive with W/S and A/D; return to the green ring to stow.';
 $('status').textContent=parked?'Resumed '+w.roadSpec.name:w.roadSpec.name+' deployed from your train — you have control.';return true;
}
function removeRoadDriveSession(w){
 const at=rescueOperations.indexOf(w.op);if(at>=0)rescueOperations.splice(at,1);
 for(const m of [w.targetRing,w.dockRing])disposeRescueObject(m);
 if(activeWorksite===w)activeWorksite=null;worksiteKeys.clear();
}
function parkRoadDrive(w){
 if(activeWorksite!==w||Math.abs(w.speed)>1.1){w.message='Stop before parking the road vehicle.';return false;}
 const p=w.rig.g.position;
 const stowed=p.distanceTo(w.dock)<8&&roadHomeNearTrain(w.dock);
 if(stowed){disposeRescueObject(w.rig.g);disposeRescueObject(w.rig.spray);roadParkedFleet.delete(w.roadRole);}
 else{w.rig.spray.visible=false;roadParkedFleet.set(w.roadRole,{rig:w.rig,yaw:w.yaw,home:w.dock.clone()});}
 removeRoadDriveSession(w);sirenOn=false;updateRoadGarageFleet();refreshEmergencyProtection();signalRefresh();
 $('status').textContent=stowed?'Road vehicle stowed aboard your train. Rail controls restored.':'Road vehicle parked here. Use Deploy road vehicle to resume it or select another vehicle.';return true;
}
function roadFreeCollision(p,w){
 if(Math.abs(p.x)>4950||Math.abs(p.z)>4950)return false;
 if(!w.boxesAt||w.boxesAt.distanceToSquared(p)>65**2){w.boxes=selfRecoveryBoxes(p);w.boxesAt=p.clone();}
 if(!selfRecoveryClear(p,w.boxes,1.38,true))return false;
 for(const parked of roadParkedFleet.values())if(parked.rig.g!==w.rig.g&&parked.rig.g.position.distanceTo(p)<3.5)return false;
 for(const op of rescueOperations)if(op.road?.rig.g.position.distanceTo(p)<3.8)return false;
 return true;
}
function roadFreeNavigation(w,dt=0,force=false){
 w.navAudit-=dt;if(!force&&w.navAudit>0)return;w.navAudit=.35;
 const chosen=roadTarget(w.roadRole,w.rig.g.position);w.chosen=chosen;
 const p=chosen?rescueTargetFor(chosen.kind,chosen.target).point:w.dock;
 w.target.copy(p);w.targetRing.position.copy(p).y+=.1;w.targetRing.visible=!!chosen;
}
function roadFreeRespond(w){
 if(activeWorksite!==w)return false;
 if(Math.abs(w.speed)>1.1){w.message='Stop the road vehicle before starting work.';return false;}
 roadFreeNavigation(w,0,true);const chosen=w.chosen;
 if(!chosen){w.message='No compatible emergency is available. Continue patrolling or park to change vehicles.';return false;}
 const point=rescueTargetFor(chosen.kind,chosen.target).point;
 if(w.rig.g.position.distanceTo(point)>120){w.message='Drive within 120 m of the highlighted incident, then press R or E.';return false;}
 return beginRoadRescue(w.roadRole,chosen,w);
}
function roadFreePriority(dt){
 const w=activeWorksite;if(!w?.roadFreeDrive||!sirenOn)return 0;
 w.priorityAudit-=dt;if(w.priorityAudit>0)return 0;w.priorityAudit=.3;
 const p=w.rig.g.position,blocking=bots.filter(b=>!b.finished&&!b.wrecked&&!b.rescueOperation&&b.cars.some(c=>Math.abs(c.position.y-p.y)<3&&Math.hypot(c.position.x-p.x,c.position.z-p.z)<15));
 let count=0;for(const b of blocking)if(stageTrafficTrain(b))count++;if(count)signalRefresh();return count;
}
function roadFreeUI(w){
 const p=w.rig.g.position,dist=Math.round(p.distanceTo(w.target)),bearing=Math.atan2(w.target.x-p.x,w.target.z-p.z),delta=Math.atan2(Math.sin(bearing-w.yaw),Math.cos(bearing-w.yaw)),direction=Math.abs(delta)<.35?'ahead':Math.abs(delta)>2.6?'behind':delta>0?'right':'left';
 worksiteTitle.textContent=w.roadSpec.name.toUpperCase()+' · '+Math.round(Math.abs(w.speed)*3.6)+' km/h';
 worksiteReadout.textContent=(w.chosen?'DISPATCH · '+(w.chosen.target.kind||'Damaged train'):'FREE DRIVE · Train return point')+' · '+dist+' m '+direction;
 worksiteHint.textContent=w.message;
 worksiteKeysLabel.textContent='W/S drive · A/D steer · Shift creep · Space brake · R/E respond · T siren · V park';
 worksiteActionButton.textContent='R / E · Respond to incident';worksiteActionButton.disabled=false;
 worksiteLiftButton.style.display=['recovery','clearance','engineering'].includes(fleetRoadBase(w.roadRole))?'inline-block':'none';worksiteLiftButton.textContent=w.raised?'M · Lower equipment':'M · Raise equipment';
 worksiteParkButton.style.display='inline-block';worksiteParkButton.textContent=p.distanceTo(w.dock)<8&&roadHomeNearTrain(w.dock)?'V · Stow on train':'V · Park / return to train';worksiteHandoverButton.style.display='none';
}

// V65 air cargo. The same pieces that the ground loader puts in the
// basket remain in that physical basket through pickup, flight and delivery.
let airCargoPad=null,airResponseButton=null;
function initAirCargoPad(){
 if(!recyclingWorks)return false;
 const yard=recyclingWorks.yard,g=new T.Group(),bounds=[...sceneryClearanceGroups,...depotTracks.map(a=>a.shed)].map(r=>new T.Box3().setFromObject(r));
 scene.add(g);let chosen=false;
 for(const r of [38,48,60,76,94,122,150]){for(let i=0;i<16;i++){
  const angle=i*Math.PI/8,p=yard.localToWorld(new T.Vector3(Math.cos(angle)*r,0,Math.sin(angle)*r));p.y=0;g.position.copy(p);g.rotation.y=recyclingWorks.group.rotation.y;g.updateMatrixWorld(true);
  const bb=new T.Box3(new T.Vector3(-9,0,-9),new T.Vector3(9,3,9)).applyMatrix4(g.matrixWorld);
  if(industryBoxClear(g,[-9,0,-9],[9,3,9])&&!bounds.some(b=>b.intersectsBox(bb))){chosen=true;break;}
 }if(chosen)break;}
 if(!chosen){scene.remove(g);return false;}
 box(g,0,.04,0,17,.085,17,0x58686c);
 const circle=new T.Mesh(new T.RingGeometry(5.7,6.1,48),new T.MeshBasicMaterial({color:0xffc857,side:T.DoubleSide}));circle.rotation.x=-Math.PI/2;circle.position.y=.10;g.add(circle);
 for(const x of [-7.8,7.8])for(const z of [-7.8,7.8]){box(g,x,.11,z,.45,.14,.45,0xf2b64a);box(g,x,.15,z,.17,.15,.17,0xe8f5df);}
 for(const x of [-1.9,1.9])box(g,x,.105,0,.42,.035,4.6,0xf4e7bd);box(g,0,.105,0,3.9,.035,.42,0xf4e7bd);
 worksSign(g,'AIR CARGO RECEIVING','Lower basket here · R / B',0,2.3,-8.0);
 g.updateMatrixWorld(true);airCargoPad={g,point:g.position.clone(),receive:recyclingWorks.pad.clone()};sceneryClearanceGroups.push(g);return true;
}
function airBasketLocation(dock,yaw){
 const options=[[-5,0],[5,0],[-7,0],[7,0],[0,7],[0,-7],[-6,6],[6,6],[-6,-6],[6,-6]];
 const points=options.map(([x,z])=>dock.clone().add(new T.Vector3(Math.cos(yaw)*x+Math.sin(yaw)*z,0,-Math.sin(yaw)*x+Math.cos(yaw)*z)));
 return points.find(p=>rescueGround(p)<1.2&&!industryTrackSamples.some(q=>Math.abs(q.y-p.y)<3&&Math.hypot(q.x-p.x,q.z-p.z)<5))||points[0];
}
function airCargoBasket(dump){
 const g=new T.Group();scene.add(g);g.position.copy(dump);
 box(g,0,.19,0,3.5,.36,5.1,0x65777e);
 for(const x of [-1.7,1.7]){box(g,x,.49,0,.12,.38,5.1,0x607b80);box(g,x,1.32,0,.14,.13,5.1,0xffc75c);}
 for(const z of [-2.48,2.48]){box(g,0,.49,z,3.5,.38,.13,0x607b80);box(g,0,1.32,z,3.5,.13,.14,0xffc75c);}
 for(const x of [-1.7,1.7])for(const z of [-2.48,-1.24,0,1.24,2.48])box(g,x,.94,z,.10,.90,.10,0x869ca1);
 for(const z of [-2.48,2.48])for(const x of [-.85,0,.85])box(g,x,.94,z,.10,.90,.10,0x869ca1);
 for(const x of [-1.55,1.55])for(const z of [-2.35,2.35])box(g,x,1.51,z,.24,.32,.24,0xe2a431);
 return g;
}
function prepareAirCargo(w){
 const mission=w.op.airMission;if(!mission||!w.airSkip||!w.items.length||!w.items.every(i=>i.state==='stored'))return null;
 const meshes=w.items.filter(i=>i.m.parent&&i.stored).map(i=>({m:i.m,kind:i.kind||'Recovered debris'}));
 if(!meshes.length)return null;
 const cargo={basket:w.airSkip,items:meshes,stage:'pickup',elapsed:0,reward:0,lines:null,canopy:null,from:null,delivery:null,index:0,transfer:null};
 mission.cargo=cargo;w.op.airCargo=cargo;
 // Ownership transfers out of the incident and wreck registries; the actual
 // mesh instances remain in the basket instead of the automatic scrap truck.
 for(const {m} of meshes){const i=wrecks.indexOf(m);if(i>=0)wrecks.splice(i,1);}
 return cargo;
}
function airCargoTarget(m){
 if(!m?.cargo)return null;const c=m.cargo;
 return c.stage==='pickup'||c.stage==='hoisting'?c.basket.getWorldPosition(new T.Vector3()):airCargoPad?.point||recyclingWorks?.pad||null;
}
function airCargoLimits(a,delivery=false){
 return a.kind==='plane'?{radius:delivery?22:a.spec?.pickup||18,min:9,max:34,speed:28}:{radius:delivery?10:a.spec?.pickup||11,min:5,max:18,speed:4.5};
}
function airCargoCheck(m,delivery){
 const a=m.aircraft,c=m.cargo,p=a.rig.root.position,target=delivery?(airCargoPad?.point||recyclingWorks?.pad):c.basket.getWorldPosition(new T.Vector3()),limits=airCargoLimits(a,delivery);
 if(!target)return 'Recycling air cargo receiving pad unavailable.';
 const distance=Math.hypot(p.x-target.x,p.z-target.z),height=p.y-target.y;
 if(a.landed||distance>limits.radius||height<limits.min||height>limits.max||Math.abs(a.speed)>limits.speed||a.landing)
  return (delivery?'Drop zone':'Basket')+': '+Math.round(distance)+' m away. '+(a.kind==='plane'?'Fly slowly over the marker':'Hover over the marker')+' at '+limits.min+'–'+limits.max+' m, below '+Math.round(limits.speed*3.6)+' km/h.';
 return '';
}
function airCargoSling(c){
 if(c.lines)return;
 const geometry=new T.BufferGeometry();geometry.setAttribute('position',new T.BufferAttribute(new Float32Array(4*6),3));
 c.lines=new T.LineSegments(geometry,new T.LineBasicMaterial({color:0xe9dcac}));c.lines.frustumCulled=false;scene.add(c.lines);
}
function clearCargoSling(c){if(c.lines){c.lines.removeFromParent();c.lines.geometry.dispose();c.lines.material.dispose();c.lines=null;}}
function airCargoOffset(a){return new T.Vector3(0,a.kind==='plane'?-2.55:-5.1,a.kind==='plane'?-.35:0);}
function updateCargoSling(m){
 const c=m.cargo,a=m.aircraft;if(!c.lines)return;
 const hook=a.rig.root.localToWorld(new T.Vector3(0,.65,a.kind==='plane'?-.35:0)),arr=c.lines.geometry.attributes.position.array;let i=0;
 for(const x of [-1.55,1.55])for(const z of [-2.35,2.35]){
  const p=c.basket.localToWorld(new T.Vector3(x,1.58,z));arr[i++]=p.x;arr[i++]=p.y;arr[i++]=p.z;arr[i++]=hook.x;arr[i++]=hook.y;arr[i++]=hook.z;
 }c.lines.geometry.attributes.position.needsUpdate=true;
}
function airCargoAction(m=airManualMission){
 if(!m?.cargo||!aircraftMode||playerAircraft!==m.aircraft)return false;
 const c=m.cargo;
 if(c.stage==='pickup'){
  const problem=airCargoCheck(m,false);if(problem){$('status').textContent=problem;return false;}
  c.stage='hoisting';c.elapsed=0;c.from=c.basket.position.clone();airCargoSling(c);$('status').textContent='Sling connected — raising the loaded basket.';return true;
 }
 if(c.stage==='carrying'){
  const problem=airCargoCheck(m,true);if(problem){$('status').textContent=problem;return false;}
  const p=c.basket.getWorldPosition(new T.Vector3());scene.attach(c.basket);c.basket.position.copy(p);c.basket.rotation.set(0,m.aircraft.yaw,0);clearCargoSling(c);
  c.stage='lowering';c.from=p.clone();c.elapsed=0;c.delivery=(airCargoPad?.point||recyclingWorks.pad).clone();c.delivery.y=.08;
  if(m.aircraft.kind==='plane'){
   const chute=new T.Group();scene.add(chute);const canopy=new T.Mesh(new T.SphereGeometry(3.1,18,9,0,Math.PI*2,0,Math.PI/2),mat(0xe8bc58));canopy.position.y=4.8;chute.add(canopy);
   for(const x of [-1.45,1.45])for(const z of [-2.1,2.1]){const line=new T.Mesh(new T.CylinderGeometry(.035,.035,1,5),mat(0xe1e4d8));const from=new T.Vector3(x,1.52,z),to=new T.Vector3(x*.63,4.8,z*.63),d=to.clone().sub(from);line.scale.y=d.length();line.position.copy(from).addScaledVector(d,.5);line.quaternion.setFromUnitVectors(new T.Vector3(0,1,0),d.normalize());chute.add(line);}
   c.canopy=chute;chute.position.copy(p);
  }
  $('status').textContent='Basket released over the recycling receiving pad.';return true;
 }
 $('status').textContent=c.stage==='hoisting'?'Basket being lifted — keep flying steadily.':'Receiving crew unloading your delivered basket.';return false;
}
function airCargoCarrier(a){
 const m=airManualMission;return m?.aircraft===a&&m.cargo&&['hoisting','carrying'].includes(m.cargo.stage)?m.cargo:null;
}
function updateAirCargo(dt){
 const m=airManualMission;if(!m?.cargo)return;const c=m.cargo,a=m.aircraft;
 if(c.stage==='pickup')return;
 if(c.stage==='hoisting'){
  c.elapsed+=dt;const u=Math.min(1,c.elapsed/(a.kind==='plane'?1.25:2.4)),dest=a.rig.root.localToWorld(airCargoOffset(a));
  c.basket.position.copy(c.from).lerp(dest,u);c.basket.rotation.y=a.yaw;updateCargoSling(m);
  if(u>=1){a.rig.root.attach(c.basket);c.basket.position.copy(airCargoOffset(a));c.basket.rotation.set(0,0,0);c.stage='carrying';$('status').textContent='Basket attached. Fly to the gold air cargo marker at Rail Recycling Works.';}
  return;
 }
 if(c.stage==='carrying'){updateCargoSling(m);return;}
 if(c.stage==='lowering'){
  c.elapsed+=dt;const duration=Math.max(1.4,(c.from.y-c.delivery.y)/(a.kind==='plane'?5:4)),u=Math.min(1,c.elapsed/duration);
  c.basket.position.copy(c.from).lerp(c.delivery,u);if(c.canopy)c.canopy.position.copy(c.basket.position);
  if(u>=1){if(c.canopy){disposeRescueObject(c.canopy);c.canopy=null;}c.stage='receiving';c.elapsed=0;$('status').textContent='Basket received at Rail Recycling Works. Unloading to the conveyor.';}return;
 }
 if(c.stage==='receiving'){
  if(!c.transfer&&c.index<c.items.length){
   const item=c.items[c.index];scene.attach(item.m);c.transfer={item,from:item.m.position.clone(),to:recyclingWorks.pad.clone(),t:0};
  }
  const tr=c.transfer;if(tr){tr.t+=dt;const u=Math.min(1,tr.t/.75);tr.item.m.position.copy(tr.from).lerp(tr.to,u);tr.item.m.position.y+=Math.sin(u*Math.PI)*3.1;if(u>=1){worksAccept(tr.item.m,tr.item.kind);c.index++;c.transfer=null;}}
  if(c.index>=c.items.length&&!c.transfer){disposeRescueObject(c.basket);money+=c.reward;rescues++;m.completed=true;airManualMission=null;$('status').textContent='Air delivery complete — '+c.items.length+' debris pieces recycled, +$'+c.reward+'.';}
 }
}
function airCargoHUD(m){
 const c=m.cargo,a=m.aircraft,p=a.rig.root.position,target=airCargoTarget(m);
 if(c.stage==='hoisting')return 'SLING CONNECTED · raising basket';
 if(c.stage==='lowering')return 'BASKET RELEASED · descending to receiving pad';
 if(c.stage==='receiving')return 'UNLOADING AT PLANT · '+c.index+'/'+c.items.length+' pieces';
 const distance=target?Math.round(Math.hypot(p.x-target.x,p.z-target.z)):0,bearing=target?Math.atan2(target.x-p.x,target.z-p.z):a.yaw,delta=Math.atan2(Math.sin(bearing-a.yaw),Math.cos(bearing-a.yaw)),direction=Math.abs(delta)<.25?'ahead':Math.abs(delta)>2.7?'behind':delta>0?'right':'left',limits=airCargoLimits(a,c.stage==='carrying');
 return (c.stage==='pickup'?'PICK UP LOADED BASKET':'SLING LOAD · FLY TO RECYCLING PLANT')+' · '+c.items.length+' pieces · '+distance+' m '+direction+'\n'+(a.kind==='plane'?'Fly over marker':'Hover over marker')+' at '+limits.min+'–'+limits.max+' m, below '+Math.round(limits.speed*3.6)+' km/h · B / R '+(c.stage==='pickup'?'attach':'release');
}

// V66 depot fleet dealership. All prices are in-game credits, never real money.
const FLEET_TRAINS={
 metroX:{name:'Metro X EMU',base:'Standard',route:0,price:1100,color:0x27b7b5,accent:0xe1f4ef,design:'metro',accel:1.45,brake:2.3,maxKmh:210,cargo:false,desc:'Quick station acceleration and strong brakes.'},
 regionalR:{name:'Regional Ranger',base:'Standard',route:3,price:1750,color:0x24618a,accent:0xf1bd4e,design:'diesel',accel:1.16,brake:1.9,maxKmh:235,cargo:false,desc:'Fast regional and cross-country services.'},
 aurora:{name:'Aurora Express',base:'Shinkansen',route:4,price:3500,color:0x5748a3,accent:0xe4d9ff,design:'bullet',accel:2.05,brake:2.45,maxKmh:385,cargo:false,desc:'Higher-speed international passenger train.'},
 hyperMag:{name:'Hyper Maglev',base:'Maglev',route:4,price:5500,color:0x137d96,accent:0x67e6ed,design:'maglev',accel:3.15,brake:3.35,maxKmh:560,cargo:false,desc:'Rapid acceleration; passenger service only.'},
 atlasFreight:{name:'Atlas Freight',base:'Freight',route:4,price:1800,color:0x416d59,accent:0xf4be52,design:'freight',accel:.86,brake:1.55,maxKmh:150,cargo:true,desc:'Higher traction and stronger freight braking.'},
 titanCoal:{name:'Titan Coal Hauler',base:'Coal',route:5,price:2100,color:0x333d48,accent:0xe09d36,design:'freight',accel:.69,brake:1.25,maxKmh:120,cargo:true,desc:'Heavy-duty locomotive for coal services.'},
 railCrane:{name:'Titan Rail Recovery',base:'Recovery',price:1500,color:0xe6a93a,accent:0x40515a,design:'duty',accel:.92,brake:2.15,maxKmh:155,cargo:false,desc:'Heavy rail crane and improved rescue traction.'},
 fireRapid:{name:'Rapid Rail Fire Unit',base:'Fire',price:1250,color:0xc93c35,accent:0xffd6b0,design:'duty',accel:1.18,brake:2.35,maxKmh:175,cargo:false,desc:'Fast rail fire response with additional water equipment.'},
 railEngineer:{name:'Trackmaster Engineering',base:'Engineering',price:1350,color:0xe57d32,accent:0xefe5c2,design:'duty',accel:.94,brake:2.5,maxKmh:140,cargo:false,desc:'Fast track repair locomotive with strong brakes.'}
};
const FLEET_ROADS={
 heavyCrane:{name:'Mammoth Recovery Crane',base:'recovery',kind:'repair',price:1150,color:0xc79b28,speed:19,capacity:5,desc:'Heavy crane truck; carries five debris pieces.'},
 bulldozer:{name:'Armoured Track Bulldozer',base:'clearance',kind:'debris',price:900,color:0xd3a434,speed:14,capacity:5,desc:'Heavy blade and increased debris handling.'},
 engineer4x4:{name:'Engineering 4×4',base:'engineering',kind:'signal',price:750,color:0xf08a2f,speed:26,capacity:3,desc:'Fast off-road repairs and equipment response.'},
 fireTanker:{name:'Fire & Rescue Tanker',base:'fire',kind:'fire',price:1050,color:0xb92f2c,speed:24,capacity:3,desc:'Faster water jet response and larger tank.'},
 rescueAmbulance:{name:'Rapid Rescue Ambulance',base:'medical',kind:'medical',price:800,color:0xe8f0e9,speed:29,capacity:3,desc:'Rapid medical evacuation and passenger collection.'}
};
const FLEET_AIR={
 skyCrane:{name:'Skycrane Heavy-Lift Helicopter',base:'helicopter',price:1800,color:0xe0a135,accent:0x404f5a,speed:38,loaded:31,climb:11,pickup:15,desc:'Heavy-lift sling, wider pickup range and improved loaded speed.'},
 twinRescue:{name:'Twin-Rotor Rescue Helicopter',base:'helicopter',price:2400,color:0xdb6c2f,accent:0xf2eee3,speed:43,loaded:34,climb:12,pickup:16,desc:'Twin rotor rescue aircraft with fast climbing and cargo transport.'},
 cargoHawk:{name:'Cargo Hawk Rescue Plane',base:'plane',price:2700,color:0x39798a,accent:0xe8c65b,speed:53,loaded:43,climb:7.5,pickup:24,desc:'Faster cargo aircraft with an improved pickup envelope.'}
};
const fleetCatalog={...Object.fromEntries(Object.entries(FLEET_TRAINS).map(([id,s])=>[id,{...s,category:'train'}])),...Object.fromEntries(Object.entries(FLEET_ROADS).map(([id,s])=>[id,{...s,category:'road'}])),...Object.fromEntries(Object.entries(FLEET_AIR).map(([id,s])=>[id,{...s,category:'air'}]))};
let fleetOwned=new Set(),fleetShopMenu=null,fleetShopButton=null,fleetShopTab='train',fleetLastSave='',fleetSaveTimer=0;
const fleetTrainShells=new Map();
function fleetOwns(id){return !fleetCatalog[id]||fleetOwned.has(id);}
function loadFleetProgress(){
 try{const raw=JSON.parse(localStorage.getItem('railworks-fleet-v66')||'{}');if(Array.isArray(raw.owned))fleetOwned=new Set(raw.owned.filter(id=>fleetCatalog[id]));if(Number.isFinite(raw.money)&&raw.money>=0)money=Math.floor(raw.money);}
 catch{}fleetLastSave='';
}
function saveFleetProgress(force=false){
 const data=JSON.stringify({money:Math.max(0,Math.floor(money)),owned:[...fleetOwned].sort()});if(force||data!==fleetLastSave){try{localStorage.setItem('railworks-fleet-v66',data);fleetLastSave=data;}catch{}}
 if(progressReady)saveGameProgress(force);
}
function fleetReady(){
 return !!depotRide&&v<.25&&!aircraftMode&&!activeWorksite&&!rescueJob&&!cargoJob&&!depotJob&&!cargoLoaded&&!salvageCargo.length&&!salvageDelivery&&!crashed&&health===100&&!airManualMission&&!rescueOperations.some(o=>o.manualWorksite&&!o.finished);
}
function buyFleetVehicle(id){
 const item=fleetCatalog[id];if(!item||fleetOwned.has(id))return false;
 if(!fleetReady()){$('status').textContent='Stop at the depot, empty the train and finish current rescue work to use the fleet shop.';return false;}
 if(money<item.price){$('status').textContent='Not enough credits. Earn money with passenger, freight or rescue jobs.';return false;}
 money-=item.price;fleetOwned.add(id);saveFleetProgress(true);$('status').textContent=item.name+' purchased. Select it in the fleet shop.';renderFleetShop();return true;
}
function fleetRoadBase(role){return FLEET_ROADS[role]?.base||role;}
function fleetRoadCapacity(w){return w.roadSpec?.capacity||3;}
function fleetRepaint(root,primary,accent){
 root.traverse(m=>{if(!m.isMesh||!m.material?.color)return;const c=m.material.color.getHex();if([0xe7f4f7,0xe4e8e9,0xf1f2e9,0xf2f4ed,0xe7eae6,0xe6e9e6,0xe7a929,0xe8ad38,0xf5c447,0xe5b94f,0xe87926,0xc93e36,0xe09c24,0xdca039,0xe07b39,0xe6b03a,0xe4b340].includes(c))m.material=mat(primary);else if([0x087a9e,0x92c5d3,0xf0a938,0xe8cd9b,0xf4f2dd,0xe1aa49].includes(c))m.material=mat(accent);});
}
function fleetStandardShell(s,index){
 const g=new T.Group(),front=index===0,freight=s.design==='freight',metro=s.design==='metro';
 box(g,0,.7,0,2.75,.42,9.15,0x3b444a);for(const x of [-.9,.9])for(const z of [-3.2,-2.35,2.35,3.2]){const m=new T.Mesh(new T.CylinderGeometry(.42,.42,.25,12),mat(0x272d32));m.rotation.z=Math.PI/2;m.position.set(x,.43,z);g.add(m);}
 box(g,0,1.67,0,2.64,1.95,9.0,s.color);box(g,0,2.66,0,2.68,.29,9.1,s.accent);
 for(const side of [-1,1]){
  box(g,side*1.34,1.05,0,.055,.25,9,s.accent);
  if(freight){for(let z=-3;z<1.5;z+=.53)box(g,side*1.35,1.8,z,.06,.75,.30,0x344753);box(g,side*1.35,2.03,2.7,.06,.65,1.4,0x254657);}
  else{for(let z=-3.75;z<=3.75;z+=1.25)box(g,side*1.34,1.96,z,.056,.73,metro?.89:1.02,0x1e4358);for(const z of [-2.5,2.5])box(g,side*1.37,1.64,z,.045,1.82,.12,s.accent);}
 }
 if(front){box(g,0,2.0,4.54,2.12,.78,.09,0x203b4d);for(const x of [-.89,.89]){box(g,x,1.12,4.57,.34,.28,.1,0xfff2ce);box(g,x,.72,4.61,.6,.15,.15,0x303f45);}box(g,0,1.13,4.59,.94,.22,.12,s.accent);}
 if(freight||!metro){for(const z of [-2.0,0,2])box(g,0,2.92,z,1.55,.23,.9,0x64747e);}else{box(g,0,2.91,-1.3,1.75,.19,2.5,0x869b9d);box(g,0,2.94,1.45,.9,.22,1.5,0x627680);}
 return g;
}
function fleetRailShell(id,index){
 const s=FLEET_TRAINS[id];let g;
 if(s.design==='maglev'){g=maglevBody(index===0,index===2);fleetRepaint(g,s.color,s.accent);}
 else if(s.design==='bullet'){g=bulletBody(index===0,index===2);fleetRepaint(g,s.color,s.accent);for(const x of [-1.15,1.15])box(g,x,1.1,0,.06,.17,8.0,s.color);}
 else if(s.design==='duty'){
  g=dutyRailBody(s.base,index);fleetRepaint(g,s.color,s.accent);
  if(index===0){box(g,0,3.24,-1.25,1.75,.19,2.25,s.accent);}
  if(index===1&&s.base==='Recovery'){const arm=g.userData.arm;if(arm){box(arm,0,1.05,1.1,.48,.33,2.9,0xd0ac44);box(arm,.3,.82,.4,.12,.15,2.1,0x68737a);}}
  if(index===1&&s.base==='Fire')box(g,0,2.65,-2,1.5,.24,2.75,0xffe9bb);
 }
 else g=fleetStandardShell(s,index);
 g.userData.fleetTrainShell=true;g.traverse(m=>{if(m.isMesh)originalPaint.set(m,m.material);});return g;
}
function activateFleetTrain(id){
 const s=FLEET_TRAINS[id];if(!s||!fleetOwns(id)||!fleetReady())return false;
 if(['Recovery','Fire','Engineering'].includes(s.base)){if(!selectRescueRail(s.base))return false;}
 else{const idx=s.base==='Maglev'?4:s.base==='Shinkansen'?5:s.base==='Freight'?6:s.base==='Coal'?7:s.route===3?2:0;routeButtons[idx].onclick();if(playerModel!==s.base)return false;}
 let shells=fleetTrainShells.get(id);
 if(!shells){shells=cars.map((g,i)=>{if(s.cargo&&i>0)return null;const sh=fleetRailShell(id,i);g.add(sh);return sh;});fleetTrainShells.set(id,shells);}
 fleetTrainSelection=id;cars.forEach((g,i)=>{for(const child of g.children)child.visible=child===shells[i]||s.cargo&&cargoMeshes.includes(child);});updateTrainSpecs();
 $('status').textContent=s.name+' selected — '+s.maxKmh+' km/h maximum';return true;
}
function upgradeRoadRig(rig,role){
 const spec=FLEET_ROADS[role];if(!spec)return rig;const g=rig.g;
 fleetRepaint(g,spec.color,0xf4d47a);
 if(role==='heavyCrane'){box(rig.mast,0,1.55,-.32,.32,.35,2.55,0xd7ac39);box(g,0,1.12,-1.25,2.34,.27,2.1,0x6b7c83);for(const x of [-1.2,1.2])box(g,x,.65,-1.0,.2,.18,2.2,0x7a8b92);}
 if(role==='bulldozer'){box(g,0,.6,1.96,2.75,.78,.24,0x9ba8a9);for(const x of [-.86,.86])box(g,x,.68,1.6,.16,.18,.93,0x69777d);}
 if(role==='engineer4x4'){box(g,0,2.39,1.15,1.75,.16,1.25,0x495a62);for(const x of [-.64,.64])box(g,x,2.48,1.67,.32,.23,.14,0xfdf1cd);box(g,0,1.29,-1.1,1.8,.43,1.27,0x777f83);}
 if(role==='fireTanker'){box(g,0,2.4,-.68,1.9,.28,2.22,0xe2b35a);box(g,0,2.75,.05,.35,.27,1.05,0x4d5a60);}
 if(role==='rescueAmbulance'){for(const x of [-1.06,1.06])box(g,x,1.15,-.44,.06,.22,2.3,0x43ad8e);box(g,0,2.4,-.6,1.9,.16,1.95,0x7b9ca3);}
 return rig;
}
function fleetAirRig(base,id){
 const rig=base==='plane'?rescuePlaneBody():rescueHelicopterBody(),s=FLEET_AIR[id];if(!s)return rig;
 const g=rig.root;fleetRepaint(g,s.color,s.accent);
 if(id==='skyCrane'||id==='twinRescue'){
  box(g,0,1.45,-.8,2.8,.78,3.1,s.color);for(const x of [-1.4,1.4])box(g,x,1.45,-.7,.2,.35,2.1,s.accent);
  if(id==='twinRescue'){const rotor=new T.Group();rotor.position.set(0,3.08,-3.25);g.add(rotor);box(rotor,0,0,0,7.4,.10,.24,0x404b50);box(rotor,0,0,0,.24,.10,7.4,0x404b50);rig.extraRotors=[rotor];}
 }else{for(const x of [-4.6,4.6]){box(g,x,1.48,.4,.7,.71,1.5,s.accent);const prop=new T.Group();prop.position.set(x,1.48,1.25);g.add(prop);box(prop,0,0,0,.12,1.7,.09,0x425059);rig.props.push(prop);}}
 return rig;
}
function fleetChoose(id){
 const item=fleetCatalog[id];if(!item||!fleetOwns(id)||!fleetReady())return false;
 const ok=item.category==='train'?activateFleetTrain(id):item.category==='road'?beginRoadFreeDrive(id):chooseRescueAircraft(item.base,id);
 if(ok&&fleetShopMenu)fleetShopMenu.style.display='none';return ok;
}
function renderFleetShop(){
 if(!fleetShopMenu||fleetShopMenu.style.display==='none')return;
 fleetShopMenu.replaceChildren();const header=document.createElement('div');header.className='fleetHeader';
 const h=document.createElement('h2');h.textContent='DEPOT FLEET SHOP';const close=document.createElement('button');close.textContent='Close';close.onclick=()=>fleetShopMenu.style.display='none';header.append(h,close);fleetShopMenu.append(header);
 const wallet=document.createElement('p');wallet.className='fleetWallet';wallet.textContent='$'+Math.floor(money).toLocaleString()+' credits · '+fleetOwned.size+' purchased vehicles';fleetShopMenu.append(wallet);
 const tabs=document.createElement('div');tabs.className='fleetTabs';for(const [key,label] of [['train','Trains'],['road','Road rescue'],['air','Aircraft']]){const b=document.createElement('button');b.textContent=label;b.className=key===fleetShopTab?'fleetSelected':'';b.onclick=()=>{fleetShopTab=key;renderFleetShop();};tabs.append(b);}fleetShopMenu.append(tabs);
 const list=document.createElement('div');list.className='fleetList';
 for(const [id,item] of Object.entries(fleetCatalog).filter(([_,s])=>s.category===fleetShopTab)){
  const row=document.createElement('div');row.className='fleetRow';const stripe=document.createElement('span');stripe.className='fleetStripe';stripe.style.background='#'+item.color.toString(16).padStart(6,'0');row.append(stripe);
  const content=document.createElement('div'),name=document.createElement('strong');name.textContent=item.name;const specs=document.createElement('small');specs.textContent=item.category==='train'?item.maxKmh+' km/h · '+item.accel.toFixed(2)+' m/s² traction · '+item.brake.toFixed(2)+' m/s² brake':Math.round(item.speed*3.6)+' km/h · '+(item.category==='air'?'loaded '+Math.round(item.loaded*3.6)+' km/h':item.capacity+' piece capacity');const desc=document.createElement('p');desc.textContent=item.desc;content.append(name,specs,desc);row.append(content);
  const btn=document.createElement('button');const owned=fleetOwns(id);btn.className=owned?'fleetOwned':'fleetBuy';btn.textContent=owned?'Select':'Buy $'+item.price.toLocaleString();btn.disabled=!owned&&money<item.price;btn.onclick=()=>owned?fleetChoose(id):buyFleetVehicle(id);row.append(btn);list.append(row);
 }fleetShopMenu.append(list);
 const foot=document.createElement('small');foot.textContent='Existing vehicles remain free. Purchases and your wallet are saved on this browser.';fleetShopMenu.append(foot);
}
function openFleetShop(){
 if(!fleetReady()){$('status').textContent='Fleet shop: stop at the depot with a healthy train and empty cargo.';return false;}
 fleetShopMenu.style.display='block';renderFleetShop();return true;
}
function initFleetShop(){
 loadFleetProgress();Object.assign(ROAD_ROLES,FLEET_ROADS);
 fleetShopMenu=document.createElement('div');fleetShopMenu.className='fleetShop';fleetShopMenu.style.display='none';document.body.append(fleetShopMenu);
 fleetShopButton=document.createElement('button');fleetShopButton.className='fleetShopButton';fleetShopButton.textContent='Fleet shop';fleetShopButton.onclick=openFleetShop;$('repair').after(fleetShopButton);
 const depotBtn=document.createElement('button');depotBtn.className='fleetShopButton';depotBtn.textContent='Buy / select vehicles';depotBtn.onclick=openFleetShop;routeMenu.prepend(depotBtn);
 addEventListener('pagehide',()=>saveFleetProgress(true));
}
function updateFleetShop(dt){
 fleetSaveTimer+=dt;if(fleetSaveTimer>=1){fleetSaveTimer=0;const before=fleetLastSave;saveFleetProgress();if(fleetShopMenu?.style.display==='block'&&before!==fleetLastSave)renderFleetShop();}
 if(fleetShopButton){fleetShopButton.textContent='Fleet shop · $'+Math.floor(money).toLocaleString();fleetShopButton.disabled=!fleetReady();}
 if(fleetShopMenu?.style.display==='block'&&!fleetReady())fleetShopMenu.style.display='none';
}

// V71: playable rail service assignments. Service vehicles use the same manual
// controls, signals and collisions as other trains; contracts never drive them.
const SERVICE_JOBS={
 Inspector:{name:'Track inspector',reward:480,xp:65,color:0x63cfcb,description:'Scan two rail sections at 10–60 km/h with the inspection scanner enabled.'},
 SignalTech:{name:'Signal technician',reward:650,xp:90,color:0xc29aff,description:'Stop at two maintenance cabinets. Test power, test the track circuit, then verify.'},
 Supply:{name:'Rail supply courier',reward:780,xp:100,color:0x77b6ee,description:'Load five maintenance crates at the pickup point and unload them at the delivery point.'}
};
let serviceContract=null,serviceCompleted=0,serviceEarnings=0,serviceTotals={Inspector:0,SignalTech:0,Supply:0},serviceBoard=null,serviceReadout=null,serviceHint=null,serviceStartButton=null,serviceToolButton=null,serviceCancelButton=null,serviceTechButtons=[],serviceMarker=null,serviceSite=null,serviceCargoVisual=null,serviceMarkerSignature='',serviceMessage='';
function isServiceRole(){return SERVICE_MODELS.includes(playerModel);}
function serviceTarget(){
 const c=serviceContract,track=c&&checkpointTrack(c.track),q=c?.points[c.index];
 if(!track||!Number.isFinite(q))return null;const [point,tangent]=track.sample(q);
 return {c,track,q,point,tangent,label:c.role==='Inspector'?'Survey zone '+(c.index+1):c.role==='SignalTech'?'Signal cabinet '+(c.index+1):c.index===0?'Supply pickup':'Supply delivery'};
}
function serviceActive(){return !!(serviceContract&&serviceContract.role===playerModel&&!aircraftMode&&!activeWorksite&&!crashed);}
function serviceRailDistance(target,loc=signalPosition(playerSignalOwner)){
 if(!target||loc?.track!==target.track)return Infinity;
 const delta=Math.abs(loc.q-target.q);return target.track.loop?Math.min(delta%target.track.len,target.track.len-delta%target.track.len):delta;
}
function serviceChooseTrack(){
 const loc=signalPosition(playerSignalOwner),branches=[originalRoute,crossRoute,regionalRoute,internationalRoute,coalRoute];
 if(loc&&!loc.track.loop&&branches.includes(loc.track.route))return {track:loc.track,from:loc.q,dir:loc.dir};
 if(routeChoice>0&&branches[routeChoice-1])return {track:branches[routeChoice-1].signalTrack,from:0,dir:1};
 const track=signalMain(reverse&&!depotRide),from=loc?.track===track?loc.q:depotEnd;return {track,from,dir:1};
}
function serviceChoosePoints(role){
 const {track,from,dir}=serviceChooseTrack();if(!track)return null;
 const candidates=[];
 for(const b of track.blocks){
  if(b.junction||b.mergeGate||b.end-b.start<(role==='Inspector'?82:48)||isEmergencyProtected(b))continue;
  const q=(b.start+b.end)/2,p=track.sample(q)[0],dist=incidentTravelDistance(track,from,q,dir);
  if(dist<110||(!track.loop&&(q<55||q>track.len-65))||Math.abs(p.y)>1.5)continue;
  candidates.push({q,dist});
 }
 candidates.sort((a,b)=>a.dist-b.dist);
 const first=candidates[0],second=first&&candidates.find(x=>x.dist-first.dist>=160);
 return second?{track:track.id,points:[first.q,second.q]}:null;
}
function serviceStart(){
 if(!isServiceRole()||aircraftMode||activeWorksite||crashed){serviceMessage='Select a service train in the depot first.';return false;}
 if(serviceContract){serviceMessage='An assignment is already active. Resume it or cancel it first.';return false;}
 if(v>.25){serviceMessage='Stop your train before accepting an assignment.';return false;}
 const chosen=serviceChoosePoints(playerModel);
 if(!chosen){serviceMessage='No suitable work locations ahead. Select another route with J, or rejoin the main line.';return false;}
 serviceContract={role:playerModel,track:chosen.track,points:chosen.points,index:0,progress:0,step:0,tool:false};
 serviceMessage='Assignment accepted. Follow the turquoise work marker.';serviceMarkerSignature='';updateServiceVisual();updateServiceUI();if(progressReady)saveGameProgress(true);return true;
}
function disposeServiceMarker(){
 if(serviceMarker)disposeRescueObject(serviceMarker);if(serviceCargoVisual)disposeRescueObject(serviceCargoVisual);serviceMarker=null;serviceSite=null;serviceCargoVisual=null;
}
function servicePayloadCount(){
 const c=serviceContract;if(c?.role!=='Supply')return 0;return c.index===0?Math.floor(c.progress+1e-7):5-Math.floor(c.progress+1e-7);
}
function updateServicePayload(){
 const shell=dutyShells.Supply?.[2],crates=shell?.userData.serviceCrates||[],count=servicePayloadCount();crates.forEach((m,i)=>m.visible=i<count);
}
function updateServiceVisual(){
 const target=serviceActive()?serviceTarget():null,signature=target?target.c.role+':'+target.c.track+':'+target.q:'';
 if(signature!==serviceMarkerSignature){
  disposeServiceMarker();serviceMarkerSignature=signature;
  if(target){
   const {c,track,q,point,tangent}=target,root=new T.Group();scene.add(root);serviceMarker=root;
   const ring=worksiteMarker(0x69e2df,c.role==='Inspector'?3.2:2.5);root.add(ring);ring.position.copy(point).y+=.34;
   const p=rescueLanding(point,track,q);const rig=new T.Group();root.add(rig);rig.position.copy(p);rig.rotation.y=Math.atan2(tangent.x,tangent.z);
   if(industryBoxClear(rig,[-2.2,0,-2.2],[2.2,3,2.2])&&rescueGround(p)<1){
    box(rig,0,.1,0,3.8,.2,4.2,0x48565b);box(rig,0,1.18,-.8,.18,2.2,.18,0x47646a);
    const lamp=new T.Mesh(new T.SphereGeometry(.23,10,8),new T.MeshStandardMaterial({color:0x69e2df,emissive:0x2b9b98}));lamp.position.set(0,2.4,-.8);rig.add(lamp);
    if(c.role==='SignalTech'){box(rig,0,.82,.3,1.25,1.55,.66,0x7a8a95);const panel=box(rig,0,1.1,.66,.93,.66,.05,0x263942);rig.userData.lights=[];for(let i=0;i<3;i++){const m=box(rig,(i-1)*.27,1.15,.7,.15,.22,.07,0x565d62);m.material=new T.MeshStandardMaterial({color:0x565d62,emissive:0});rig.userData.lights.push(m);}}
    if(c.role==='Inspector'){const sensor=box(rig,0,1.2,.4,1.5,.3,.75,0x52b8b3);sensor.rotation.y=.6;box(rig,0,.38,.4,.8,.65,.9,0x7a8a90);}
    if(c.role==='Supply'){rig.userData.crates=[];for(let i=0;i<5;i++){const m=box(rig,(i%2-.5)*1.05,.48,-.55+Math.floor(i/2)*.95,.9,.74,.8,i%2?0xd39b53:0x7a9eb1);rig.userData.crates.push(m);}serviceCargoVisual=box(scene,0,0,0,.9,.74,.8,0xd39b53);serviceCargoVisual.visible=false;}
    serviceSite=rig;
   }
  }
 }
 updateServicePayload();
 const c=target?.c;if(!c)return;
 if(c.role==='SignalTech')serviceSite?.userData.lights?.forEach((m,i)=>{m.material.color.setHex(i<c.step?0x79fdb2:0x565d62);m.material.emissive.setHex(i<c.step?0x249c4d:0);});
 if(c.role==='Supply'){
  const n=Math.floor(c.progress+1e-7),fraction=c.progress-n,site=serviceSite?.userData.crates||[];
  site.forEach((m,i)=>m.visible=c.index===0?i>=n&&!(c.tool&&fraction>.01&&i===n):i<n);
  if(serviceCargoVisual){const cargo=dutyShells.Supply[2].userData.serviceCrates,slot=c.index===0?cargo[Math.min(4,n)]:cargo[Math.max(0,4-n)];serviceCargoVisual.visible=!!(c.tool&&fraction>.01&&slot&&serviceSite);if(serviceCargoVisual.visible){const a=site[Math.min(4,n)].getWorldPosition(new T.Vector3()),b=slot.getWorldPosition(new T.Vector3());serviceCargoVisual.position.copy(c.index===0?a:b).lerp(c.index===0?b:a,fraction).y+=Math.sin(fraction*Math.PI)*2;}}
 }
 const scanner=dutyShells.Inspector?.[1]?.userData.scanner;if(scanner&&c.role==='Inspector'&&c.tool)scanner.rotation.y=signalDispatchTime*3.2;
}
function serviceStopped(target){return !!(serviceActive()&&target&&v<=.25&&serviceRailDistance(target)<=19&&!rescueJob&&!depotJob&&!paused);}
function serviceAdvance(){
 const c=serviceContract,job=SERVICE_JOBS[c.role];c.index++;c.progress=0;c.step=0;c.tool=false;
 if(c.index>=c.points.length){serviceCompleted++;serviceEarnings+=job.reward;serviceTotals[c.role]++;money+=job.reward;careerXP+=job.xp;serviceMessage='Assignment complete! +$'+job.reward+' · +'+job.xp+' XP';$('status').textContent=serviceMessage;serviceContract=null;saveCareer();}
 else{serviceMessage=c.role==='Supply'?'Supplies aboard — drive to the delivery marker.':'Location complete — proceed to the next marker.';if(progressReady)saveGameProgress(true);}
 disposeServiceMarker();serviceMarkerSignature='';updateServiceVisual();updateServiceUI();
}
function serviceTechAction(step){
 const target=serviceTarget(),c=target?.c;if(!serviceStopped(target)||c?.role!=='SignalTech'){serviceMessage='Stop within 19 m of the marked cabinet.';return false;}
 if(step!==c.step){serviceMessage='Complete the checks in order: power, track circuit, verify.';return false;}
 c.step++;serviceMessage=['Power test passed. Check the track circuit.','Track circuit test passed. Verify the cabinet.','Cabinet verified.'][step];
 if(c.step>=3)serviceAdvance();else{updateServiceVisual();if(progressReady)saveGameProgress(true);}
 return true;
}
function serviceInteract(){
 if(!isServiceRole())return false;
 const target=serviceTarget();if(!serviceActive()||!target){serviceMessage='Accept an assignment from the service panel.';return false;}
 const c=target.c;
 if(c.role==='SignalTech')return serviceTechAction(c.step);
 if(c.role==='Supply'&&!serviceStopped(target)){serviceMessage='Stop within 19 m of the marked supply point.';return false;}
 c.tool=!c.tool;serviceMessage=c.tool?(c.role==='Inspector'?'Scanner enabled. Drive through the marked zone at 10–60 km/h.':'Transfer enabled. Remain stopped as crates move.'):'Equipment stopped.';updateServiceUI();return true;
}
function updateServiceContract(dt){
 const target=serviceTarget();if(!serviceActive()||!target||!target.c.tool)return;
 const c=target.c,range=serviceRailDistance(target);
 if(c.role==='Inspector'){
  if(range<=40&&v*3.6>=10&&v*3.6<=60){c.progress=Math.min(50,c.progress+v*dt);if(c.progress>=50-1e-6)serviceAdvance();}
 }else if(c.role==='Supply'){
  if(!serviceStopped(target)){c.tool=false;serviceMessage='Transfer interrupted — stop at the marked supply point.';return;}
  c.progress=Math.min(5,c.progress+dt/1.2);if(c.progress>=5-1e-6)serviceAdvance();
 }
}
function serviceCancel(){
 if(!serviceContract)return false;
 if(typeof window.confirm==='function'&&!window.confirm('Cancel the current service assignment? Any uncompleted work and cargo will be discarded.'))return false;
 serviceContract=null;serviceMessage='Assignment cancelled.';serviceMarkerSignature='';disposeServiceMarker();updateServicePayload();updateServiceUI();if(progressReady)saveGameProgress(true);return true;
}
function updateServiceUI(){
 if(!serviceBoard)return;
 const visible=isServiceRole()&&!aircraftMode&&!activeWorksite;serviceBoard.style.display=visible?'block':'none';updateServiceVisual();if(!visible)return;
 const job=SERVICE_JOBS[playerModel],target=serviceTarget(),c=serviceContract;
 serviceStartButton.style.display=c?'none':'block';serviceCancelButton.style.display=c?'inline-block':'none';serviceToolButton.style.display=c&&c.role===playerModel&&c.role!=='SignalTech'?'block':'none';
 serviceReadout.textContent=job.name+' · '+serviceCompleted+' jobs completed · $'+serviceEarnings+' earned';
 if(!c){serviceHint.textContent=job.description+' Reward $'+job.reward+' + '+job.xp+' XP. '+serviceMessage;serviceStartButton.disabled=v>.25||crashed;}
 else if(c.role!==playerModel){serviceHint.textContent='Active '+SERVICE_JOBS[c.role].name+' assignment is suspended. Return to that role or cancel.';}
 else if(target){
  const loc=signalPosition(playerSignalOwner),d=serviceRailDistance(target,loc),ahead=loc?.track===target.track?incidentTravelDistance(target.track,loc.q,target.q,loc.dir):Infinity,where=Number.isFinite(d)?Math.round(loc?.track.loop&&ahead>loc.track.len/2?d:ahead>=0?ahead:d)+' m '+(ahead<0||loc?.track.loop&&ahead>loc.track.len/2?'behind':'to marker'):routeTrackName(target.track)+' route';
  const progress=c.role==='Inspector'?Math.floor(c.progress)+'/50 m scanned':c.role==='SignalTech'?c.step+'/3 checks':Math.floor(c.progress)+'/5 crates '+(c.index===0?'loaded':'delivered');
  serviceHint.textContent=target.label+' · '+where+'\n'+progress+' · '+(c.index+1)+'/2 locations\n'+(serviceMessage||job.description);
  serviceToolButton.textContent=c.role==='Inspector'?(c.tool?'Scanner ON (I)':'Enable scanner (I)'):(c.tool?'Transfer ON (I)':'Start transfer (I)');
  serviceToolButton.disabled=c.role==='Supply'&&!serviceStopped(target);
 }
 for(const [i,b] of serviceTechButtons.entries()){b.style.display=c?.role==='SignalTech'&&c.role===playerModel?'inline-block':'none';b.disabled=!serviceStopped(target)||c?.step!==i;}
 $('mission').textContent=job.name+' · '+(c?.role===playerModel?'Assignment '+(c.index+1)+'/2':'Accept service assignment')+' | Revenue $'+money;
}
function initServiceUI(){
 serviceBoard=document.createElement('div');serviceBoard.className='serviceBoard';serviceBoard.style.display='none';$('mission').after(serviceBoard);
 serviceReadout=document.createElement('div');serviceReadout.className='serviceReadout';serviceHint=document.createElement('div');serviceHint.className='serviceHint';serviceBoard.append(serviceReadout,serviceHint);
 const button=(label,fn)=>{const b=document.createElement('button');b.textContent=label;b.onclick=fn;serviceBoard.append(b);return b;};
 serviceStartButton=button('Accept assignment',serviceStart);serviceToolButton=button('Operate equipment (I)',serviceInteract);
 serviceTechButtons=['Power test','Track circuit','Verify'].map((label,i)=>button(label,()=>serviceTechAction(i)));serviceCancelButton=button('Cancel assignment',serviceCancel);
 addEventListener('keydown',e=>{if(e.code==='KeyI'&&!e.repeat&&isServiceRole()&&!aircraftMode&&!activeWorksite){e.preventDefault();serviceInteract();}});
}
function restoreServiceContract(saved){
 if(!saved||!SERVICE_JOBS[saved.role]||!Array.isArray(saved.points)||saved.points.length!==2)return;
 const track=checkpointTrack(saved.track);if(!track||!saved.points.every(q=>Number.isFinite(q)&&q>=0&&q<=track.len)||![0,1].includes(saved.index))return;
 serviceContract={role:saved.role,track:saved.track,points:saved.points.slice(),index:saved.index,progress:Math.max(0,Math.min(saved.role==='Inspector'?50:5,Number(saved.progress)||0)),step:Math.max(0,Math.min(2,Math.floor(saved.step)||0)),tool:false};
 serviceMessage='Assignment restored. Resume work at the marked location.';serviceMarkerSignature='';updateServiceVisual();
}

// V68: serialize live world references by stable track/fleet/incident IDs.
// Only dynamic meshes are stored; the static map and vehicle models are rebuilt.
const checkpointXYZ=p=>p?.toArray()||null;
const checkpointVector=p=>new T.Vector3(...(p||[0,0,0]));
const checkpointTrack=id=>signalTracks.find(t=>t.id===id);
const checkpointTransform=g=>({p:g.position.toArray(),q:g.quaternion.toArray(),s:g.scale.toArray()});
function applyCheckpointTransform(g,x){if(!g||!x)return;g.position.fromArray(x.p);g.quaternion.fromArray(x.q);g.scale.fromArray(x.s);g.updateMatrixWorld(true);}
function checkpointSite(s){return s?{anchor:checkpointXYZ(s.anchor),dock:checkpointXYZ(s.dock),dump:checkpointXYZ(s.dump),workPad:checkpointXYZ(s.workPad),access:s.access?.map(checkpointXYZ),route:s.route?.map(checkpointXYZ),cost:s.cost}:null;}
function restoreCheckpointSite(s){
 if(!s)return null;const site={...s,anchor:checkpointVector(s.anchor),dock:checkpointVector(s.dock),dump:checkpointVector(s.dump),workPad:checkpointVector(s.workPad||s.dump),access:(s.access||[]).map(checkpointVector),route:(s.route||[]).map(checkpointVector)};
 site.boxes=selfRecoveryBoxes(site.anchor);return site;
}
function snapshotWorld(){
 const meshes=[],ids=new Map(),track=a=>a?.signalTrack?.id||null,airKey=a=>a?.variant||a?.kind||null;
 function meshId(m){
  if(!m?.isMesh||!m.parent)return null;if(ids.has(m))return ids.get(m);
  const id=meshes.length;ids.set(m,id);const mat=m.material;
  meshes.push({geometry:m.geometry.type,params:m.geometry.parameters||{},color:mat?.color?.getHex()??0x777777,basic:!!mat?.isMeshBasicMaterial,emissive:mat?.emissive?.getHex()||0,visible:m.visible,flame:m.userData.flame,phase:m.userData.phase,heat:m.userData.heat,
   p:m.getWorldPosition(new T.Vector3()).toArray(),q:m.getWorldQuaternion(new T.Quaternion()).toArray(),s:m.getWorldScale(new T.Vector3()).toArray(),local:checkpointTransform(m)});
  return id;
 }
 const parts=ms=>(ms||[]).map(meshId).filter(x=>x!==null);
 const targetRef=(kind,target)=>kind==='incident'?target?.id:kind==='bot'?bots.indexOf(target):kind==='player'?'player':null;
 const incidents=incidentList().map(e=>({id:e.id,kind:e.kind,track:incidentTrack(e)?.id,at:e.at,major:!!e.major,remaining:e.remaining,age:e.age,nearAge:e.nearAge,automatic:!!e.automatic,playerClaim:!!e.playerClaim,claimAway:e.claimAway,group:checkpointTransform(e.g),parts:parts(e.g.children)}));
 const traffic=bots.map(b=>({type:b.type,d:b.d,reverse:b.reverse,branch:track(b.branchRoute),q:b.q,dir:b.dir,roles:b.roles,progress:b.progress,siding:track(b.siding),depot:b.depot?{track:track(b.depot.track),progress:b.depot.progress}:null,turn:b.turn,v:b.v,speed:b.speed,wait:b.wait,lastStop:b.lastStop,wrecked:!!b.wrecked,wreckAge:b.wreckAge,recovery:b.recovery,autoRecovery:b.autoRecovery,playerClaim:b.playerClaim,claimAway:b.claimAway,finished:b.finished,hornSiding:track(b.hornSiding),hornRemaining:Math.max(0,(b.hornUntil||0)-signalDispatchTime),parts:parts(b.debris),cars:b.cars.map(checkpointTransform)}));
 const rail={d,bt,routeChoice,reverse,reverseGear,turn,turnRequested,camera:checkpointTransform(camera),tripElapsed,peakSpeed,dispatchClock,trafficEnabled,served:[...regionalStops,...internationalStops].map(st=>!!st.served),depot:depotRide?{track:track(depotRide.track),progress:depotRide.progress}:null,depotChoice,siding:playerSiding?{track:track(playerSiding.siding),progress:playerSiding.progress}:null,sidingRequested,recyclingSidingRequested,v,power,brake,health,crashed,fuel,doors,dwell,passengers,next,parkingBrake,view,paused,manualLights,cargoLoaded,trip,cars:cars.map(checkpointTransform),parts:parts(playerDebris),depotJob,cargoJob:cargoJob?{site:cargoSites.indexOf(cargoJob.site),destination:cargoSites.indexOf(cargoJob.destination),loading:cargoJob.loading,remaining:cargoJob.remaining}:null,rescueJob};
 const aircraft=Object.entries(playerAircraftFleet).map(([key,a])=>({key,kind:a.kind,variant:a.variant,pose:checkpointTransform(a.rig.root),yaw:a.yaw,speed:a.speed,target:a.target,landed:a.landed,landing:a.landing||null}));
 const parked=[...roadParkedFleet].map(([role,a])=>({role,pose:checkpointTransform(a.rig.g),yaw:a.yaw,home:checkpointXYZ(a.home)}));
 const w=activeWorksite;
 let work=null;
 if(w){
  work={mode:w.roadFreeDrive?'road':w.selfRecovery?'self':'work',kind:w.kind,role:w.roadRole||w.op.roadMission?.role,pose:checkpointTransform(w.rig.g),dock:checkpointXYZ(w.dock),yaw:w.yaw,speed:w.speed,raised:w.raised,returnReady:w.returnReady,clock:w.clock,message:w.message,site:checkpointSite(w.site),priorityCleared:w.priorityCleared,storedPieces:w.storedPieces,
   request:w.op.request,target:targetRef(w.op.request,w.op.target),source:w.op.source,air:!!w.op.airMission,road:!!w.op.roadMission,freeReturn:w.freeReturn?{role:w.freeReturn.role,home:checkpointXYZ(w.freeReturn.home)}:null,
   items:w.items.map(b=>({state:b.state==='lifting'||b.state==='unloading'?'carried':b.state,stored:b.stored,kind:b.kind,m:meshId(b.m),car:b.car,point:checkpointXYZ(b.point),pieces:parts(b.pieces)})),
   repairs:w.repairs.map(r=>({progress:r.progress,done:r.done,pose:checkpointTransform(r.g)})),patient:w.patient?{carried:w.patient.carried,pose:checkpointTransform(w.patient.g)}:null,
   skip:w.airSkip?checkpointTransform(w.airSkip):w.skip?checkpointTransform(w.skip):null};
 }
 let airMission=null;
 if(airManualMission){
  const m=airManualMission,c=m.cargo;
  airMission={key:airKey(m.aircraft),kind:m.kind,target:targetRef(m.kind,m.target),pad:checkpointXYZ(m.pad),ready:m.ready,cargo:c?{basket:checkpointTransform(c.basket),world:checkpointXYZ(c.basket.getWorldPosition(new T.Vector3())),items:c.items.slice(c.index||0).map(i=>({m:meshId(i.m),kind:i.kind})).filter(i=>i.m!==null),stage:c.stage,elapsed:c.elapsed,reward:c.reward,from:checkpointXYZ(c.from),delivery:checkpointXYZ(c.delivery)}:null};
 }
 const salvage=salvageCargo.map(i=>({m:meshId(i.mesh),kind:i.kind,inTransfer:salvageDelivery?.active?.mesh===i.mesh})).filter(i=>i.m!==null);
 const trucks=worksTrucks.map(t=>({point:checkpointXYZ(t.g.position),parts:parts(t.loads)}));
 const scrap=worksScrap.map(i=>({m:meshId(i.mesh),kind:i.kind,t:i.t})).filter(i=>i.m!==null);
 const dispatch=rescueOperations.filter(o=>!o.finished&&!o.manualWorksite&&!o.airMission).map(o=>({request:o.request,target:targetRef(o.request,o.target),auto:o.auto,source:o.source}));
 return {version:1,rail,serviceContract:serviceContract?{...serviceContract,points:serviceContract.points.slice()}:null,weather:{clock,weather,weatherTimer,weatherLock},incidentState:{incidentClock,activeIncidentSeconds,nextMajorAt,majorPending,majorRetry,majorLaunched,incidentSequence,incidentsEnabled,selected:emergency?.id,focus:incidentFocus?.id,lastTrack:lastIncidentTrack?.id},incidents,traffic,queue:branchServiceQueue.map(j=>({route:track(j.route),roles:j.roles,reverse:j.reverse,delay:j.delay})),
  aircraft,activeAir:aircraftMode?airKey(playerAircraft):null,roadStandby,parked,work,airMission,salvage,salvageUnloading:!!salvageDelivery,scrap,trucks,dispatch,sirenOn,task:taskIncident?{id:taskIncident.id,step:taskStep,work:taskWork?{...taskWork,drag:null}:null,open:taskPanel.style.display==='block'}:null,meshes};
}
function createCheckpointMesh(x){
 const p=x.params||{};let g;
 switch(x.geometry){
 case 'BoxGeometry':g=new T.BoxGeometry(p.width,p.height,p.depth);break;
 case 'ConeGeometry':g=new T.ConeGeometry(p.radius,p.height,p.radialSegments,p.heightSegments,p.openEnded,p.thetaStart,p.thetaLength);break;
 case 'CylinderGeometry':g=new T.CylinderGeometry(p.radiusTop,p.radiusBottom,p.height,p.radialSegments,p.heightSegments,p.openEnded,p.thetaStart,p.thetaLength);break;
 case 'IcosahedronGeometry':g=new T.IcosahedronGeometry(p.radius,p.detail);break;
 case 'SphereGeometry':g=new T.SphereGeometry(p.radius,p.widthSegments,p.heightSegments,p.phiStart,p.phiLength,p.thetaStart,p.thetaLength);break;
 default:g=new T.BoxGeometry(1,1,1);
 }
 const m=new T.Mesh(g,x.basic?new T.MeshBasicMaterial({color:x.color}):new T.MeshStandardMaterial({color:x.color,emissive:x.emissive||0}));scene.add(m);applyCheckpointTransform(m,x);m.visible=x.visible!==false;
 if(x.flame){m.userData.flame=true;m.userData.phase=x.phase||0;m.userData.heat=x.heat??1;}return m;
}
function restoreWorld(s){
 if(!s||s.version!==1||!s.rail||!Array.isArray(s.meshes)||!Array.isArray(s.incidents)||!Array.isArray(s.traffic))return false;
 const rr=s.rail,meshes=s.meshes.map(createCheckpointMesh),parts=a=>(a||[]).map(i=>meshes[i]).filter(Boolean),route=id=>checkpointTrack(id)?.route;
 const attach=(m,hold,id,slot=null)=>{if(!m||!hold)return;hold.add(m);applyCheckpointTransform(m,s.meshes[id].local);if(slot){m.position.copy(slot);m.rotation.set(0,0,0);}m.updateMatrixWorld(true);};
 const restoreCars=(list,poses)=>list.forEach((g,i)=>applyCheckpointTransform(g,poses?.[i]));
 const clearGenerated=ms=>{for(const m of ms){const at=wrecks.indexOf(m);if(at>=0)wrecks.splice(at,1);disposeRescueObject(m);}};
 selectRoute(rr.routeChoice||0);d=rr.d;bt=rr.bt;reverse=!!rr.reverse;reverseGear=!!rr.reverseGear;turn=rr.turn||null;turnRequested=!!rr.turnRequested;depotChoice=rr.depotChoice||0;depotRide=rr.depot&&route(rr.depot.track)?{track:route(rr.depot.track),progress:rr.depot.progress}:null;playerSiding=rr.siding&&route(rr.siding.track)?{siding:route(rr.siding.track),progress:rr.siding.progress}:null;
 sidingRequested=!!rr.sidingRequested;recyclingSidingRequested=!!rr.recyclingSidingRequested;health=rr.health;crashed=!!rr.crashed;fuel=rr.fuel;doors=!!rr.doors;dwell=rr.dwell;passengers=rr.passengers;next=rr.next;parkingBrake=!!rr.parkingBrake;view=rr.view||0;paused=!!rr.paused;manualLights=!!rr.manualLights;trip=rr.trip||0;tripElapsed=rr.tripElapsed||0;peakSpeed=rr.peakSpeed||0;dispatchClock=rr.dispatchClock??20;trafficEnabled=rr.trafficEnabled!==false;[...regionalStops,...internationalStops].forEach((st,i)=>{st.served=!!rr.served?.[i];});if(rr.camera)applyCheckpointTransform(camera,rr.camera);
 cargoLoaded=!!rr.cargoLoaded;for(const m of cargoMeshes)if(m.userData.cargoPayload)m.visible=cargoLoaded;
 depotJob=rr.depotJob||null;cargoJob=rr.cargoJob&&cargoSites[rr.cargoJob.site]&&cargoSites[rr.cargoJob.destination]?{...rr.cargoJob,site:cargoSites[rr.cargoJob.site],destination:cargoSites[rr.cargoJob.destination]}:null;
 restoreCars(cars,rr.cars);
 if(crashed){wreckTrain(cars);clearGenerated(playerDebris.splice(0));restoreCars(cars,rr.cars);}else if(health<100){markCrashCar(cars[0],playerSignalOwner,false,reverseGear?-1:1);attachCrashSmoke(cars[0],playerSignalOwner,.55);}
 playerDebris.push(...parts(rr.parts));wrecks.push(...playerDebris);
 for(const b of bots)for(const g of b.cars)disposeRescueObject(g);bots.length=0;branchServiceQueue.length=0;
 for(const x of s.traffic){
  if(!allRoles.includes(x.type))continue;
  const b=makeBot([x.type],{d:x.d,reverse:x.reverse,branchRoute:route(x.branch),q:x.q,dir:x.dir,roles:x.roles,progress:x.progress,siding:route(x.siding),depot:x.depot&&route(x.depot.track)?{track:route(x.depot.track),progress:x.depot.progress}:null,turn:x.turn||null});
  Object.assign(b,{v:x.v,speed:x.speed,wait:x.wait,lastStop:x.lastStop,wreckAge:x.wreckAge,recovery:x.recovery,autoRecovery:x.autoRecovery,playerClaim:x.playerClaim,claimAway:x.claimAway,finished:x.finished,hornSiding:route(x.hornSiding),hornUntil:signalDispatchTime+(x.hornRemaining||0)});restoreCars(b.cars,x.cars);
  if(x.wrecked){b.recoveryPaint=new Map();for(const g of b.cars)g.traverse(m=>{if(m.isMesh)b.recoveryPaint.set(m,m.material);});b.wrecked=true;clearGenerated(wreckTrain(b.cars,b));restoreCars(b.cars,x.cars);b.debris=parts(x.parts);wrecks.push(...b.debris);}
  bots.push(b);
 }
 for(const j of s.queue||[])branchServiceQueue.push({...j,route:route(j.route)||null});
 for(const e of [...incidentList()])removeIncident(e);incidentRegistry=[];emergency=null;incidentFocus=null;
 for(const x of s.incidents){const t=checkpointTrack(x.track);if(!t)continue;const g=new T.Group();scene.add(g);applyCheckpointTransform(g,x.group);
  // Reattach the original pieces, leaving carried/stored pieces in their saved holds below.
  for(const id of x.parts||[])attach(meshes[id],g,id);
  incidentRegistry.push({...x,track:t,lane:t.id==='reverse',g});
 }
 const ist=s.incidentState||{};incidentClock=ist.incidentClock??9;activeIncidentSeconds=ist.activeIncidentSeconds??0;nextMajorAt=ist.nextMajorAt??MAJOR_INTERVAL;majorPending=ist.majorPending||0;majorRetry=ist.majorRetry||0;majorLaunched=ist.majorLaunched||0;incidentSequence=Math.max(ist.incidentSequence||0,...incidentRegistry.map(e=>e.id));incidentsEnabled=ist.incidentsEnabled!==false;lastIncidentTrack=checkpointTrack(ist.lastTrack);emergency=incidentRegistry.find(e=>e.id===ist.selected)||incidentRegistry[0]||null;incidentFocus=incidentRegistry.find(e=>e.id===ist.focus)||null;
 const findTarget=(kind,id)=>kind==='incident'?incidentRegistry.find(e=>e.id===id):kind==='bot'?bots[id]:kind==='player'?playerSignalOwner:null;
 for(const x of s.aircraft||[]){if(!['plane','helicopter'].includes(x.kind)||x.variant&&!fleetOwns(x.variant))continue;const rig=fleetAirRig(x.kind,x.variant);applyCheckpointTransform(rig.root,x.pose);playerAircraftFleet[x.key]={kind:x.kind,variant:x.variant,spec:FLEET_AIR[x.variant]||null,rig,yaw:x.yaw,speed:x.speed,target:x.target,landed:x.landed,landing:x.landing};}
 playerAircraft=playerAircraftFleet[s.activeAir]||null;aircraftMode=!!playerAircraft;rescueRole=aircraftMode||rescueRole;
 for(const x of s.parked||[]){if(!ROAD_ROLES[x.role]||!fleetOwns(x.role))continue;const rig=roadRescueRig(x.role);applyCheckpointTransform(rig.g,x.pose);roadParkedFleet.set(x.role,{rig,yaw:x.yaw,home:checkpointVector(x.home)});}
 if(s.roadStandby&&ROAD_ROLES[s.roadStandby])roadStandby=s.roadStandby;
 const hold=playerSalvageHold();
 if(hold)for(const x of s.salvage||[]){const m=meshes[x.m];if(!m)continue;attach(m,hold,x.m,x.inTransfer?salvageSlot(salvageCargo.length):null);salvageCargo.push({mesh:m,kind:x.kind});}
 if(s.salvageUnloading&&salvageCargo.length)salvageDelivery={items:salvageCargo.slice(),elapsed:0,index:0,active:null};
 if(recyclingWorks)for(const x of s.scrap||[]){const m=meshes[x.m];if(!m)continue;attach(m,recyclingWorks.yard,x.m);worksScrap.push({mesh:m,kind:x.kind,t:x.t});}
 if(recyclingWorks)for(const t of s.trucks||[]){const loads=parts(t.parts);if(loads.length)autoSalvageTruck({workPad:checkpointVector(t.point),partsStart:loads.map(m=>({m}))});}
 const am=s.airMission;
 if(am&&playerAircraftFleet[am.key]){
  const a=playerAircraftFleet[am.key],target=findTarget(am.kind,am.target);
  if(am.cargo){
   const x=am.cargo,basket=airCargoBasket(checkpointVector(x.world)),c={basket,items:x.items.map(i=>({m:meshes[i.m],kind:i.kind})).filter(i=>i.m),stage:x.stage,elapsed:x.elapsed||0,reward:x.reward,index:0,from:x.from?checkpointVector(x.from):null,delivery:x.delivery?checkpointVector(x.delivery):null,lines:null,canopy:null,transfer:null};
   basket.quaternion.fromArray(x.basket.q);
   for(const i of x.items)attach(meshes[i.m],basket,i.m);
   airManualMission={aircraft:a,kind:am.kind,target:null,pad:checkpointVector(am.pad),ready:true,completed:false,cargo:c};playerAircraft=a;aircraftMode=true;
   if(c.stage==='carrying'||c.stage==='hoisting'){c.stage='carrying';a.rig.root.add(basket);basket.position.copy(airCargoOffset(a));basket.rotation.set(0,0,0);airCargoSling(c);updateCargoSling(airManualMission);}
  }else if(target){reserveAirManual({kind:am.kind,target},a,checkpointVector(am.pad),true);playerAircraft=a;}
 }
 const x=s.work;
 if(x){
  let w=null;aircraftMode=false;v=0;
  if(x.mode==='road'&&ROAD_ROLES[x.role]&&fleetOwns(x.role)){const rig=roadRescueRig(x.role);applyCheckpointTransform(rig.g,x.pose);w=roadDriveSession(x.role,rig,x.yaw,checkpointVector(x.dock));}
  else if(x.mode==='self'){if(beginSelfRecovery(x.kind,restoreCheckpointSite(x.site)))w=activeWorksite;}
  else if(x.mode==='work'){
   const target=findTarget(x.request,x.target);
   if(target){
    let op=x.air?airManualMission?.op:null;
    if(!op){const data=rescueTargetFor(x.request,target),dock=checkpointVector(x.dock);op={...data,request:x.request,target,auto:false,source:x.source,phase:'manual',age:0,stage:0,rail:null,heli:null,crew:[],finished:false,workTime:15,partsStart:[],workPad:dock.clone(),pad:dock.clone()};if(x.road)op.roadMission={role:x.role,site:restoreCheckpointSite(x.site)};target.rescueOperation=op;rescueOperations.push(op);}
    op.restoreDock=checkpointVector(x.dock);op.parts=x.items.map(i=>meshes[i.m]).filter(Boolean);w=startManualWorksite(op);
    if(x.freeReturn)w.freeReturn={role:x.freeReturn.role,home:checkpointVector(x.freeReturn.home)};
   }
  }
  if(w){
   applyCheckpointTransform(w.rig.g,x.pose);w.yaw=x.yaw;w.speed=x.speed;w.raised=!!x.raised;w.returnReady=!!x.returnReady;w.clock=x.clock||0;w.message=x.message||w.message;w.priorityCleared=x.priorityCleared||0;
   const skip=w.airSkip||w.skip;if(skip&&x.skip)applyCheckpointTransform(skip,x.skip);
   if(x.mode==='self'){
    w.items=x.items.map(i=>({car:i.car,point:checkpointVector(i.point),pieces:parts(i.pieces),state:i.state}));w.cargo=w.items.filter(i=>i.state==='carried');w.storedPieces=x.storedPieces||0;
    for(const [k,b] of w.items.entries()){for(const [j,id] of x.items[k].pieces.entries()){const m=meshes[id];if(b.state==='carried')attach(m,w.rig.hold,id,new T.Vector3((j%3-1)*.38,.25+Math.floor(j/6)*.2,(Math.floor(j/3)%3-1)*.35));else if(b.state==='stored')attach(m,w.skip,id);}}
   }else if(x.mode==='work'){
    w.items=x.items.filter(i=>meshes[i.m]).map(i=>({m:meshes[i.m],state:i.state,stored:!!i.stored,kind:i.kind}));w.op.partsStart=w.items;w.cargo=w.items.filter(i=>i.state==='carried');
    for(const i of x.items){const m=meshes[i.m];if(i.state==='stored'&&w.airRecovery)attach(m,w.airSkip,i.m);else if(i.state==='carried'){const n=w.cargo.findIndex(b=>b.m===m);attach(m,w.rig.hold,i.m,new T.Vector3((n%2-.5)*.83,.23+Math.floor(n/2)*.24,.05));}}
   }
   for(const [i,r] of w.repairs.entries()){const old=x.repairs[i];if(old){r.progress=old.progress;r.done=old.done;applyCheckpointTransform(r.g,old.pose);if(r.done)r.lamp.material=new T.MeshStandardMaterial({color:0x63e0a1,emissive:0x176c43});}}
   if(w.patient&&!x.patient){disposeRescueObject(w.patient.g);w.patient=null;}
   if(w.patient&&x.patient){w.patient.carried=x.patient.carried;if(w.patient.carried)w.rig.hold.add(w.patient.g);applyCheckpointTransform(w.patient.g,x.patient.pose);}
   if(w.op.kind==='fire')for(const item of s.incidents.find(i=>i.id===x.target)?.parts||[]){const m=meshes[item],old=s.meshes[item];if(m?.userData.flame){m.userData.heat=old.heat??1;m.visible=old.visible!==false;}}
   if(w.selfRecovery)selfRecoveryTarget(w);else if(!w.roadFreeDrive)worksiteTargetMarker(w);
  }
 }
 rescueJob=rr.rescueJob||null;
 for(const op of s.dispatch||[]){const target=findTarget(op.request,op.target);if(target&&!target.rescueOperation)startRescueOperation(op.request,target,!!op.auto,['dispatch-road','player-rail','player-air'].includes(op.source)?op.source:'dispatch');}
 if(rescueJob&&!playerSignalOwner.rescueOperation)startRescueOperation('player',playerSignalOwner,false);
 if(s.task?.open&&!activeWorksite&&!aircraftMode){const e=findTarget('incident',s.task.id);if(e){emergency=e;taskIncident=e;taskStep=s.task.step||0;taskWork=s.task.work;renderIncidentTasks();}}
 v=rr.v;power=rr.power;brake=rr.brake;const t=s.weather||{};clock=t.clock??clock;weather=t.weather??weather;weatherTimer=t.weatherTimer??weatherTimer;weatherLock=!!t.weatherLock;sirenOn=!!s.sirenOn;
 $('view').textContent='Camera: '+viewNames[view]+' (C)';$('doors').textContent=doors?'Close doors':'Open doors';updateRecyclingRouteButtons();updateRoadGarageFleet();refreshEmergencyProtection();signalRefresh();updateIncidentBoard();restoreServiceContract(s.serviceContract);updateWorksiteCamera();if(aircraftMode)airCamera(playerAircraft);return true;
}

// Browser-local career and live-world checkpoint; V67 saves remain readable.
const PROGRESS_KEY='railworks-progress-v67';
let forceRestartAwaitingWrite=false,progressRestoreFailed=false,progressWorldRestored=false,progressReady=false,progressLastPayload='',progressLastSaved=0,progressButton=null,progressStatus=null;
function progressCount(value,fallback=0,max=Number.MAX_SAFE_INTEGER){
 return Number.isFinite(value)?Math.max(0,Math.min(max,Math.floor(value))):fallback;
}
function progressSnapshot(){
 return {
  version:1,
  wallet:progressCount(money),
  owned:[...fleetOwned].filter(id=>fleetCatalog[id]).sort(),
  career:{stops:progressCount(careerStops),xp:progressCount(careerXP),perfect:progressCount(perfectStops),cargoTrips:progressCount(cargoTrips),passengers:progressCount(delivered),mission:progressCount(mission,0,missions.length-1),missionStops:progressCount(completed),rescues:progressCount(rescues),majorResolved:progressCount(majorCompleted),distance:progressCount(odometer),engineUpgrade:progressCount(upgrade,0,3)},
  recycling:{received:progressCount(worksReceived),processed:progressCount(worksProcessed),built:progressCount(worksBuilt),material:progressCount(worksMaterial+(worksBuild?4:0))},
  train:{model:playerModel,variant:fleetTrainSelection,network:careerNetwork,freeDrive:!!freeDrive},
  service:{completed:serviceCompleted,earnings:serviceEarnings,totals:{...serviceTotals}},
  world:snapshotWorld()
 };
}
function progressTimestamp(ms){
 try{return new Date(ms).toLocaleTimeString([], {hour:'2-digit',minute:'2-digit',second:'2-digit'});}catch{return 'just now';}
}
function updateProgressStatus(manual=false){
 if(!progressStatus)return;
 progressStatus.textContent=progressLastSaved?(manual?'Progress saved · ':'Auto-saved · ')+progressTimestamp(progressLastSaved):'No save yet · local browser';
}
function clearForceRestartFlag(){
 if(!forceRestartAwaitingWrite)return;
 try{const url=new URL(location.href);url.searchParams.delete('forceRestart');history.replaceState(history.state,'',url.href);forceRestartAwaitingWrite=false;}catch{}
}
function saveGameProgress(force=false,manual=false){
 if(!progressReady||progressRestoreFailed&&!manual)return false;
 try{
  const payload=progressSnapshot(),serialized=JSON.stringify(payload);
  if(!force&&!forceRestartAwaitingWrite&&serialized===progressLastPayload)return true;
  const stamp=Date.now(),record=JSON.stringify({...payload,savedAt:stamp});
  localStorage.setItem(PROGRESS_KEY,record);
  if((manual||forceRestartAwaitingWrite)&&localStorage.getItem(PROGRESS_KEY)!==record)throw Error('Save verification failed');
  progressRestoreFailed=false;progressLastPayload=serialized;progressLastSaved=stamp;clearForceRestartFlag();updateProgressStatus(manual);
  if(manual){$('status').textContent='Progress saved in this browser — location, vehicle and active emergencies included.';}
  return true;
 }catch{
  if(progressStatus)progressStatus.textContent='Save unavailable · browser storage blocked';
  if(manual)$('status').textContent='Could not save progress. Allow browser storage or free up space and try again.';
  return false;
 }
}
function restoreProgressTrain(saved){
 if(!saved||!depotRide||typeof saved!=='object')return;
 const id=saved.variant,model=saved.model,n=progressCount(saved.network,0,5);
 if(typeof id==='string'&&FLEET_TRAINS[id]&&fleetOwns(id)){activateFleetTrain(id);}
 else if(DUTY_MODELS.includes(model)){selectRescueRail(model);}
 else if(model==='Maglev'||model==='Shinkansen'||model==='Freight'||model==='Coal'){routeButtons[model==='Maglev'?4:model==='Shinkansen'?5:model==='Freight'?6:7].onclick();}
 else if(model==='Standard'){routeButtons[n===1?1:n===3?2:n===4?3:0].onclick();}
 if(typeof saved.freeDrive==='boolean'){freeDrive=saved.freeDrive;modeButton.textContent=freeDrive?(SERVICE_MODELS.includes(playerModel)?'Mode: Service':isDutyVehicle()?'Mode: Rescue':'Mode: Just Drive'):'Mode: Career';}
}
function loadGameProgress(skipWorld=false){
 let raw;
 try{raw=JSON.parse(localStorage.getItem(PROGRESS_KEY)||'null');}catch{return false;}
 if(!raw||raw.version!==1||!Array.isArray(raw.owned)||!Number.isFinite(raw.wallet)||raw.wallet<0)return false;
 money=progressCount(raw.wallet);fleetOwned=new Set(raw.owned.filter(id=>typeof id==='string'&&fleetCatalog[id]));
 const c=raw.career||{},r=raw.recycling||{};
 careerStops=progressCount(c.stops,careerStops);careerXP=progressCount(c.xp,careerXP);perfectStops=progressCount(c.perfect,perfectStops);cargoTrips=progressCount(c.cargoTrips,cargoTrips);delivered=progressCount(c.passengers,delivered);
 mission=progressCount(c.mission,mission,missions.length-1);completed=progressCount(c.missionStops,completed,missions[mission].stops-1);
 rescues=progressCount(c.rescues,rescues);majorCompleted=progressCount(c.majorResolved,majorCompleted);odometer=progressCount(c.distance,odometer);upgrade=progressCount(c.engineUpgrade,upgrade,3);
 worksReceived=progressCount(r.received,worksReceived);worksProcessed=progressCount(r.processed,worksProcessed);worksBuilt=progressCount(r.built,worksBuilt);worksMaterial=progressCount(r.material,worksMaterial);
 const svc=raw.service||{};serviceCompleted=progressCount(svc.completed);serviceEarnings=progressCount(svc.earnings);for(const role of SERVICE_MODELS)serviceTotals[role]=progressCount(svc.totals?.[role]);
 restoreProgressTrain(raw.train);if(raw.world&&!skipWorld){try{progressWorldRestored=restoreWorld(raw.world);}catch(error){progressRestoreFailed=true;console.warn('World checkpoint could not be fully restored:',error);}}progressLastSaved=progressCount(raw.savedAt);progressLastPayload=JSON.stringify(progressSnapshot());return true;
}
function manualSaveProgress(){
 // Keep the legacy keys synchronized for earlier releases. The complete
 // checkpoint is authoritative and its successful write is verified.
 saveFleetProgress(true);saveCareer();return saveGameProgress(true,true);
}
function initProgressSave(){
 progressButton=$('saveProgress');progressStatus=$('saveProgressStatus');
 progressButton.onclick=manualSaveProgress;progressButton.disabled=false;
 // The one-shot URL flag is handled before any saved world is restored.
 // It also works when the previous world failed to initialize. Career and
 // ownership data remain intact, while the default depot world is retained.
 const forceFresh=new URLSearchParams(location.search||'').get('forceRestart')==='1';
 forceRestartAwaitingWrite=forceFresh;const restored=loadGameProgress(forceFresh);progressReady=true;
 if(forceFresh){
  const saved=saveGameProgress(true);
  if(saved){
   $('status').textContent='World restarted at the depot. Career, credits and purchased vehicles kept.';
  }else{
   // Retain the restart flag so another reload cannot restore the old world
   // while browser storage is unavailable.
   $('status').textContent='Fresh world started at the depot. Browser storage is unavailable; the previous checkpoint was not replaced.';
  }
 }else if(restored){updateProgressStatus(false);if(progressRestoreFailed){progressStatus.textContent='World restore incomplete · autosave paused';$('status').textContent='Some saved world data could not be restored. Your previous save is preserved until you manually save again.';}else $('status').textContent=progressWorldRestored?'Saved world restored — continue where you left off.':'Saved career restored. Depart the depot when ready.';}
 else{saveGameProgress(true);updateProgressStatus(false);}
 addEventListener('pagehide',()=>saveGameProgress(true));
 document.addEventListener('visibilitychange',()=>{if(document.hidden)saveGameProgress(true);});
 // A convenient Save button is also present while paused or flying.
}

function buildStableTrackVisuals(){const tieMaterial=mat(0x55473c);tieMaterial.transparent=false;tieMaterial.opacity=1;tieMaterial.visible=true;tieMaterial.depthWrite=true;tieMaterial.needsUpdate=true;const matrix=new T.Matrix4(),position=new T.Vector3(),rotation=new T.Quaternion(),scale=new T.Vector3(),along=new T.Vector3(),tint=new T.Color();const hash=n=>{const x=Math.sin(n*127.1+74.7)*43758.5453;return x-Math.floor(x);};for(const m of scene.children){if(!m.isInstancedMesh||m.material!==tieMaterial)continue;for(let i=0;i<m.count;i++){const r=hash(i*1.31+m.count);m.getMatrixAt(i,matrix);matrix.decompose(position,rotation,scale);along.set(0,0,1).applyQuaternion(rotation);position.addScaledVector(along,(r-.5)*.24);scale.z*=.86+.29*hash(i*5.21+m.count);matrix.compose(position,rotation,scale);m.setMatrixAt(i,matrix);const shade=.75+r*.37;tint.setRGB(shade,shade*.97,shade*.94);m.setColorAt(i,tint);}m.instanceMatrix.needsUpdate=true;if(m.instanceColor)m.instanceColor.needsUpdate=true;m.computeBoundingSphere();}trackVisualsReady=true;}try{buildStableTrackVisuals();}catch(error){console.warn('Sleeper variation skipped:',error);}signalBuild();prepareBranchDispatch();signalRefresh();initV50();last=performance.now();updateDriveDisplay();requestAnimationFrame(frame);









