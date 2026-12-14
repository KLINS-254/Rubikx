import Cube from "cubejs";

export const FACE_ORDER = ["U","R","F","D","L","B"];
export const COLORS = {
  U:"#f4f7fb", R:"#e94b42", F:"#24b56a",
  D:"#ffd43b", L:"#ff922b", B:"#3488f5"
};
export const COLOR_NAMES = {
  "#f4f7fb":"White","#ffd43b":"Yellow","#e94b42":"Red",
  "#ff922b":"Orange","#3488f5":"Blue","#24b56a":"Green"
};
export const SOLVED_3 = FACE_ORDER.map(f=>f.repeat(9)).join("");
export const SOLVED_2 = FACE_ORDER.map(f=>f.repeat(4)).join("");

export function parseMoves(alg="") {
  return alg.trim().split(/\s+/).filter(Boolean).map(m=>{
    if(!/^[URFDLB](2|')?$/.test(m)) throw new Error(`Unsupported move: ${m}`);
    return m;
  });
}
export function inverseMoves(moves) {
  return moves.slice().reverse().map(m=>m.endsWith("2")?m:m.endsWith("'")?m[0]:m+"'");
}
export function applyAlg(facelets, alg) {
  const cube = Cube.fromString(facelets);
  cube.move(alg);
  return cube.asString();
}
export function validateCounts(facelets, size) {
  const expected=size*size, errors=[];
  if(facelets.length!==6*expected) return [`Expected ${6*expected} stickers; found ${facelets.length}.`];
  for(const f of FACE_ORDER) {
    const n=[...facelets].filter(x=>x===f).length;
    if(n!==expected) errors.push(`${f} face colour must appear ${expected} times; found ${n}.`);
  }
  return errors;
}
export function validate3(facelets) {
  const errors=validateCounts(facelets,3);
  if(errors.length) return errors;
  try {
    const cube=Cube.fromString(facelets);
    // cubejs parses facelets into cubie coordinates; its solver rejects unreachable states.
    const state=cube.toJSON();
    if(state.co.reduce((a,b)=>a+b,0)%3!==0) errors.push("Corner twist total is impossible.");
    if(state.eo.reduce((a,b)=>a+b,0)%2!==0) errors.push("Edge flip total is impossible.");
    const parity=a=>{let p=0;for(let i=0;i<a.length;i++)for(let j=i+1;j<a.length;j++)if(a[i]>a[j])p^=1;return p;};
    if(parity(state.cp)!==parity(state.ep)) errors.push("Corner and edge permutation parity do not match.");
  } catch(e) { errors.push("The sticker arrangement does not describe a valid 3×3 cube."); }
  return errors;
}
const CORNER_FACELET_3 = {
  U:[0,2,6,8], R:[0,2,6,8], F:[0,2,6,8],
  D:[0,2,6,8], L:[0,2,6,8], B:[0,2,6,8]
};
export function lift2to3(facelets2) {
  const out={};
  FACE_ORDER.forEach(f=>out[f]=Array(9).fill(f));
  // Corner positions are copied by corresponding row/column corners on every face.
  FACE_ORDER.forEach((f,fi)=>{
    const base=fi*4;
    [0,2,6,8].forEach((p,i)=>{ out[f][p]=facelets2[base+i]; });
  });
  let lifted=FACE_ORDER.map(f=>out[f].join("")).join("");
  const errs=validateCounts(facelets2,2);
  if(errs.length) throw new Error(errs.join(" "));
  let c;
  try { c=Cube.fromString(lifted); }
  catch { throw new Error("The 2×2 sticker arrangement is not a valid corner arrangement."); }
  const s=c.toJSON();
  const parity=a=>{let p=0;for(let i=0;i<a.length;i++)for(let j=i+1;j<a.length;j++)if(a[i]>a[j])p^=1;return p;};
  // A 2×2 has no edge parity constraint. Add a virtual edge transposition when needed.
  if(parity(s.cp)!==parity(s.ep)) [s.ep[0],s.ep[1]]=[s.ep[1],s.ep[0]];
  return new Cube(s);
}
export function solveFacelets(facelets,size) {
  let cube;
  if(size===3) {
    const errors=validate3(facelets);
    if(errors.length) throw new Error(errors.join("\\n"));
    cube=Cube.fromString(facelets);
  } else {
    const errors=validateCounts(facelets,2);
    if(errors.length) throw new Error(errors.join("\\n"));
    cube=lift2to3(facelets);
  }
  Cube.initSolver();
  const answer=cube.solve();
  const moves=parseMoves(answer);
  const verify=cube.clone(); verify.move(answer);
  if(!verify.isSolved()) throw new Error("Solver verification failed. No unverified solution was returned.");
  return moves;
}
export function randomScramble(size=3) {
  const cube=Cube.random();
  const alg=cube.solve();
  const scramble=inverseMoves(parseMoves(alg));
  return size===2 ? scramble.filter(m=>"URFDLB".includes(m[0])) : scramble;
}
