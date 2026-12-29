'use strict';
// node docs/checks_raco_galeria.cjs · dades fictícies, sense fitxers de la tauleta.
const assert=require('node:assert/strict');
const fs=require('node:fs'),path=require('node:path'),vm=require('node:vm');
const source=new vm.Script(fs.readFileSync(path.resolve(__dirname,'../js/progres.js'),'utf8'));
const G='nostre-creacions-v3',R='nostre-fase1-records',P='nostre-univers-progres-v1',S='nostre-activitats-sessions-v1';
const drawing={kind:'drawing',id:'a',name:'A'},other={kind:'object',id:'b',name:'B'};
const copy=keys=>({app:'el-nostre-univers',backupVersion:1,keys});
const oldGallery=JSON.stringify([drawing,other],null,2);
function profile(linked=true,failAt=''){
  const values=new Map([[G,oldGallery],[R,'{"antic":true}'],[S,'{}']]),writes=[];
  const ctx=vm.createContext({
    UniversDibuixos:{active:()=>linked},
    state:{unlocked:{antic:true}},
    localStorage:{
      getItem:k=>values.get(k)??null,
      removeItem:k=>{writes.push(k);values.delete(k)},
      setItem:(k,v)=>{writes.push(k);if(k===failAt)throw Error('quota');values.set(k,v)}
    }
  });
  source.runInContext(ctx);
  return {values,writes,ctx,apply:(keys,options)=>ctx.progresBackupImport(copy(keys),options)};
}
let count=0;
function test(label,fn){fn();count++;console.log('OK · '+label)}
for(const mode of ['merge','replace']){
  const opts={mode,replaceConfirmed:true,senseGaleria:true};
  for(const g of [[],[drawing],[drawing,other,{id:'c',kind:'creature',name:'C'}]]){
    test(mode+' · galeria protegida amb '+g.length+' elements',()=>{
      const p=profile(),input={[G]:g,[R]:{nou:true},[P]:p.ctx.progresEmpty(),[S]:{cartes:{completedSessionIds:['s1']}}};
      const raw=JSON.stringify(input);
      assert.equal(p.apply(input,opts).ok,true);
      assert.equal(JSON.stringify(input),raw);
      assert.equal(p.values.get(G),oldGallery);
      assert.deepEqual(p.writes,[R,P,S]);
      const rec=JSON.parse(p.values.get(R));
      assert.deepEqual(rec,mode==='merge'?{antic:true,nou:true}:{nou:true});
      assert.deepEqual({...p.ctx.state.unlocked},rec);
      assert.deepEqual(JSON.parse(p.values.get(S)),input[S]);
      assert.equal(p.apply(input,opts).ok,true);
      assert.equal(p.writes.includes(G),false);
    });
  }
  test(mode+' · sense acceptar la importació parcial',()=>{
    const p=profile();
    assert.equal(p.apply({[G]:[],[R]:{nou:true}},{mode,replaceConfirmed:true}).ok,false);
    assert.deepEqual(p.writes,[]);
  });
  test(mode+' · només galeria, paquet buit, desconegut o mal format',()=>{
    const p=profile();
    for(const keys of [{[G]:[drawing]},{[G]:[]},{},{altre:true},{[G]:false,[R]:{nou:true}}]){
      assert.equal(p.apply(keys,opts).ok,false);
    }
    assert.deepEqual(p.writes,[]);
  });
  test(mode+' · només desbloquejos, sense reconstruir cap altra clau',()=>{
    const p=profile();
    p.values.set(G,'[trencat');
    assert.equal(p.apply({[R]:{nou:true}},{mode,replaceConfirmed:true}).ok,true);
    assert.deepEqual(p.writes,[R]);
    assert.equal(p.values.get(G),'[trencat');
  });
  test(mode+' · error de quota, reversió sense tocar la galeria',()=>{
    const p=profile(true,S),before=new Map(p.values);
    const r=p.apply({[G]:[drawing],[R]:{nou:true},[P]:p.ctx.progresEmpty(),[S]:{a:{completedSessionIds:['x']}}},opts);
    assert.equal(r.reason,'escriptura');
    assert.deepEqual(p.values,before);
    assert.equal(p.writes.includes(G),false);
    assert.deepEqual(p.ctx.state.unlocked,{antic:true});
  });
}
test('Substitució sense confirmació',()=>{
  const p=profile();
  assert.equal(p.apply({[R]:{nou:true},[G]:[]},{mode:'replace',senseGaleria:true}).reason,'replace');
  assert.deepEqual(p.writes,[]);
});
test('Sense fitxer · afegir i repetir sense duplicar',()=>{
  const p=profile(false),input={[G]:[{id:'a',name:'A',kind:'drawing'},{...drawing,id:'c'}]};
  for(let i=0;i<2;i++)assert.equal(p.apply(input).ok,true);
  assert.deepEqual(JSON.parse(p.values.get(G)).map(x=>x.id),['a','b','c']);
});
test('Sense fitxer · identificadors absents, duplicats o en conflicte',()=>{
  const p=profile(false);
  for(const g of [[{kind:'drawing'}],[drawing,drawing],[{...drawing,name:'canvi'}]]){
    assert.equal(p.apply({[R]:{nou:true},[G]:g}).ok,false);
  }
  assert.deepEqual(p.writes,[]);
});
test('Sense fitxer · no descartar una galeria local il·legible en fusionar',()=>{
  const p=profile(false);
  p.values.set(G,'[trencat');
  assert.equal(p.apply({[R]:{nou:true},[G]:[drawing]}).ok,false);
  assert.deepEqual(p.writes,[]);
});
console.log(count+' casos superats');
