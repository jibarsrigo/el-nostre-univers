'use strict';
// node docs/checks_ga_desament.cjs [arrel del web] · perfils ficticis en memòria
const fs=require('node:fs'),path=require('node:path'),vm=require('node:vm');
const assert=require('node:assert/strict');
const root=process.argv[2]||path.resolve(__dirname,'..');
const read=f=>fs.readFileSync(path.join(root,f),'utf8');
const dies=JSON.parse(read('data/gran-aventura-dies-v1.json')).aventures;
const missions=JSON.parse(read('data/gran-aventura-missions-v1.json')).missions;
const scripts=['progres','missions','granaventura','activitats'].map(name=>
  new vm.Script(read('js/'+name+'.js'),{filename:name+'.js'}));
const key='nostre-univers-progres-v1',sessions='nostre-activitats-sessions-v1';
function perfil(raw){
  const mem=new Map(raw?[[key,raw]]:[]);
  const prova={error:'',lectures:0,escrits:[],mem};
  const ctx=vm.createContext({localStorage:{
    getItem(k){
      if(k===key){
        prova.lectures++;
        if(prova.error==='lectura'||prova.error==='confirmacio'&&prova.escrits.length)throw Error('lectura');
        if(prova.error==='canvi'&&prova.lectures===2)mem.set(k,raw+' ');
      }
      return mem.get(k)??null;
    },
    setItem(k,v){
      if(k===key){
        if(['QuotaExceededError','SecurityError'].includes(prova.error))throw {name:prova.error};
        if(prova.error==='ignora')return;
        prova.escrits.push(v);
      }
      mem.set(k,v);
    }
  }});
  for(const s of scripts)s.runInContext(ctx);
  ctx.dies=dies;ctx.missions=missions;
  vm.runInContext('missionsCatalog.list=missions;granAventuraCat.list=dies',ctx);
  return Object.assign(prova,{ctx,raw:()=>mem.get(key)});
}
function ok(r){assert.equal(r.ok,true,JSON.stringify(r))}
function comprova(text,k,rid,i,sid,n){
  const p=JSON.parse(text),m=p.missions.registre[rid],a=p.granAventura.aventures[k];
  assert.equal(m.estat,'completada');
  assert.equal(m.sessioActiva,null);
  assert.deepEqual(m.completacions.map(c=>c.sessionId),[sid]);
  assert.equal(a.slots[i],true);
  assert.equal(a.slots.filter(Boolean).length,n);
  assert.equal(a.estat,n===3?'completada':'en_curs');
  assert.equal(p.granAventura.aventuraActiva,n===3?null:k.split('~')[0]);
  assert.equal(!!a.completadaAt,n===3);
}
let normal=0,errors=0;
const tipus=['QuotaExceededError','SecurityError','ignora','lectura','confirmacio','canvi'];
for(let inici=0;inici<3;inici++){
  const joc=perfil(),p=joc.ctx;
  for(let volta=1;volta<=2;volta++){
    if(volta===1)ok(p.granAventuraIniciaPropera());
    else ok(p.granAventuraNovaLap());
    for(const dia of dies){
      const k=dia.id+'~L'+volta;
      if(dia!==dies[0])ok(p.granAventuraIniciaPropera());
      for(let pos=0;pos<3;pos++){
        const i=(inici+pos)%3,id=dia.slots[i].instanciaId;
        const act=missions.find(x=>x.id===dia.slots[i].plantillaMissioId).activitatId;
        const rid=id+'~L'+volta,sid='prova-'+rid;
        const detail={mode:'missio',sessionId:sid,missioId:id,registreId:rid};
        ok(p.missioInicia(id,sid));
        const abans=joc.raw();
        assert.equal(p.missioActivitatCompleta(id,act,{...detail,mode:'lliure'}).ok,false);
        assert.equal(p.missioActivitatCompleta(id,act,{...detail,sessionId:'altra'}).ok,false);
        assert.equal(joc.raw(),abans);
        for(const error of tipus){
          const t=perfil(abans);
          t.error=error;
          assert.equal(t.ctx.activitatCompleta(act,detail),false,error+' '+rid);
          assert.equal(t.mem.has(sessions),false);
          if(error==='confirmacio')comprova(t.raw(),k,rid,i,sid,pos+1);
          else assert.equal(t.raw(),error==='canvi'?abans+' ':abans);
          t.error='';
          assert.equal(t.ctx.activitatCompleta(act,{...detail,reintent:true}),true);
          assert.equal(t.escrits.length,1);
          comprova(t.raw(),k,rid,i,sid,pos+1);
          assert.equal(t.ctx.activitatCompleta(act,detail),false);
          assert.equal(t.escrits.length,1);
          assert.deepEqual(JSON.parse(t.mem.get(sessions))[act].completedSessionIds,[sid]);
          errors++;
        }
        joc.escrits.length=0;
        ok(p.missioActivitatCompleta(id,act,detail));
        assert.equal(joc.escrits.length,1);
        comprova(joc.raw(),k,rid,i,sid,pos+1);
        assert.equal(p.missioActivitatCompleta(id,act,detail).ok,false);
        assert.equal(joc.escrits.length,1);
        normal++;
      }
    }
    assert.equal(p.granAventuraBloc().lap,volta);
    assert.equal(p.granAventuraTotesCompletadesLap(volta),true);
    assert.equal(p.granAventuraProperaAventuraId(),null);
    assert.equal(Object.keys(p.missioRegistreLoad()).length,21*volta);
  }
}
assert.equal(normal,126);assert.equal(errors,756);
console.log(normal,'finals normals,',errors,'errors amb reintent. 21 sobres, tres ordres i dues voltes.');

// Ni l'inici ni el final d'una missió poden substituir un progrés il·legible.
const sobre=dies[0].slots[0],id=sobre.instanciaId,rid=id+'~L1',sid='sessio-original';
const act=missions.find(x=>x.id===sobre.plantillaMissioId).activitatId;
const detail={mode:'missio',sessionId:sid,missioId:id,registreId:rid};
const inici=perfil();
ok(inici.ctx.granAventuraIniciaPropera());
ok(inici.ctx.missioInicia(id,sid));
function modifica(fn){
  const obj=JSON.parse(inici.raw());
  fn(obj);
  return JSON.stringify(obj);
}
for(const raw of ['{','null',modifica(p=>p.v=2),modifica(p=>p.missions.v=2),
  modifica(p=>p.granAventura.lap=0),modifica(p=>p.missions.registre[rid].completacions={})]){
  const t=perfil(raw);
  assert.equal(t.ctx.missioInicia(id,'nova').ok,false);
  assert.equal(t.ctx.missioActivitatCompleta(id,act,detail).ok,false);
  assert.equal(t.ctx.progresRegistraDescobert('pipa','cartes'),false);
  assert.equal(t.escrits.length,0);
  assert.equal(t.raw(),raw);
}
const curt=perfil(inici.raw());
vm.runInContext('granAventuraCat.list=dies.slice(0,6)',curt.ctx);
assert.equal(curt.ctx.missioActivitatCompleta(id,act,detail).ok,false);
assert.equal(curt.raw(),inici.raw());
const t=perfil(modifica(p=>{p.extra={dada:1};p.meta.origen='prova'}));
assert.equal(t.ctx.missioActivitatCompleta(id,act,{...detail,registreId:id+'~L2'}).ok,false);
assert.equal(t.ctx.missioAbandona(id,'altra').ok,false);
assert.equal(t.escrits.length,0);
ok(t.ctx.missioActivitatCompleta(id,act,detail));
assert.deepEqual(JSON.parse(t.raw()).extra,{dada:1});
assert.equal(JSON.parse(t.raw()).meta.origen,'prova');
console.log('OK: dades malmeses, versions, catàleg parcial, volta, abandó d’una altra sessió i camps aliens.');
