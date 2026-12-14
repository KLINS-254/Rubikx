import * as THREE from "three";
import { OrbitControls } from "three/addons/controls/OrbitControls.js";
import { COLORS } from "../core/cube.js";

const faceletIndex = (face,x,y,z,n) => {
  const k=n===3?1:0.5;
  const row = n===3 ? (v)=>Math.round(v+1) : (v)=>Math.round((v+0.5)*1);
  const col = row;
  let r,c;
  if(face==="F"){r=n-1-Math.round(y+k);c=Math.round(x+k);}
  if(face==="B"){r=n-1-Math.round(y+k);c=n-1-Math.round(x+k);}
  if(face==="R"){r=n-1-Math.round(y+k);c=n-1-Math.round(z+k);}
  if(face==="L"){r=n-1-Math.round(y+k);c=Math.round(z+k);}
  if(face==="U"){r=n-1-Math.round(-z+k);c=Math.round(x+k);}
  if(face==="D"){r=Math.round(-z+k);c=Math.round(x+k);}
  r=Math.max(0,Math.min(n-1,r));c=Math.max(0,Math.min(n-1,c));
  return r*n+c;
};
export class Cube3D {
  constructor(host) {
    this.host=host; this.scene=new THREE.Scene(); this.scene.background=new THREE.Color("#080e1c");
    this.camera=new THREE.PerspectiveCamera(34,1,.1,100); this.camera.position.set(5.7,5.2,7.5);
    this.renderer=new THREE.WebGLRenderer({antialias:true,alpha:false});
    this.renderer.setPixelRatio(Math.min(devicePixelRatio,2));
    this.renderer.outputColorSpace=THREE.SRGBColorSpace;
    host.appendChild(this.renderer.domElement);
    this.controls=new OrbitControls(this.camera,this.renderer.domElement);
    this.controls.enableDamping=true;this.controls.minDistance=5;this.controls.maxDistance=13;
    this.scene.add(new THREE.AmbientLight(0xffffff,2.0));
    const light=new THREE.DirectionalLight(0xffffff,2.8);light.position.set(5,8,7);this.scene.add(light);
    this.root=new THREE.Group();this.scene.add(this.root);
    this.resize=new ResizeObserver(()=>this.onResize());this.resize.observe(host);
    this.animate=()=>{requestAnimationFrame(this.animate);this.controls.update();this.renderer.render(this.scene,this.camera);};this.animate();
    this.renderState("U".repeat(9)+"R".repeat(9)+"F".repeat(9)+"D".repeat(9)+"L".repeat(9)+"B".repeat(9),3);
  }
  onResize(){const w=this.host.clientWidth||320,h=this.host.clientHeight||320;this.camera.aspect=w/h;this.camera.updateProjectionMatrix();this.renderer.setSize(w,h);}
  renderState(state,n=3){
    this.root.clear(); const step=1.04, offset=(n-1)/2, size=.96;
    const black=new THREE.MeshStandardMaterial({color:"#101722",roughness:.68});
    const order=["R","L","U","D","F","B"];
    for(let ix=0;ix<n;ix++)for(let iy=0;iy<n;iy++)for(let iz=0;iz<n;iz++){
      const x=(ix-offset)*step,y=(iy-offset)*step,z=(iz-offset)*step;
      const mats=Array(6).fill(black);
      const assign=(face,slot)=>{const idx=faceletIndex(face,x,y,z,n);const ch=state[("URFDLB".indexOf(face))*n*n+idx]||face;mats[slot]=new THREE.MeshStandardMaterial({color:COLORS[ch]||"#222"});};
      if(ix===n-1)assign("R",0);if(ix===0)assign("L",1);
      if(iy===n-1)assign("U",2);if(iy===0)assign("D",3);
      if(iz===n-1)assign("F",4);if(iz===0)assign("B",5);
      const mesh=new THREE.Mesh(new THREE.BoxGeometry(size,size,size),mats);mesh.position.set(x,y,z);this.root.add(mesh);
    }
  }
  async animateMove(move, currentState, size=3){
    const face=move[0],layer={R:["x",1],L:["x",-1],U:["y",1],D:["y",-1],F:["z",1],B:["z",-1]}[face];
    if(!layer){this.renderState(currentState,size);return;}
    const [axis,sign]=layer,angle=(move.endsWith("2")?Math.PI:Math.PI/2)*(move.endsWith("'")?-1:1)*sign;
    const pivot=new THREE.Group();this.root.add(pivot);
    const children=this.root.children.filter(o=>o!==pivot);
    const coord={x:0,y:1,z:2}[axis],target=sign*(size-1)/2*1.04;
    children.filter(o=>Math.abs(o.position[axis]-target)<.08).forEach(o=>{this.root.remove(o);pivot.add(o);});
    const start=performance.now(),duration=220;
    await new Promise(resolve=>{
      const tick=now=>{const t=Math.min(1,(now-start)/duration);pivot.rotation[axis]=angle*(t*t*(3-2*t));if(t<1)requestAnimationFrame(tick);else resolve();};requestAnimationFrame(tick);
    });
    this.renderState(currentState,size);
  }
  dispose(){this.resize.disconnect();this.renderer.dispose();this.controls.dispose();}
}
