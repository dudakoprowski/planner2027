import config from './firebase-config.js';
const V='https://www.gstatic.com/firebasejs/10.12.2/firebase-';
let aviso;
const g=id=>document.getElementById(id),diz=t=>{const s=g('st');s.textContent=t;s.hidden=false;clearTimeout(aviso);aviso=setTimeout(()=>s.hidden=true,7000)};

// marca a hora somente quando o conteúdo muda
const semTs=()=>JSON.stringify({...S,ts:0,aberto:0});
let ultimo=semTs(),enviar=()=>{},espera;
const original=window.save;
window.save=()=>{const a=semTs();if(a!==ultimo){ultimo=a;S.ts=Date.now();clearTimeout(espera);espera=setTimeout(()=>enviar(),1500)}original()};

(async()=>{
 if(config.apiKey==='COLE_AQUI')return diz('Não configurada. Preencha firebase-config.js');
 const [{initializeApp},A,F]=await Promise.all(['app','auth','firestore'].map(n=>import(V+n+'.js')));
 const app=initializeApp(config),auth=A.getAuth(app),db=F.getFirestore(app);
 const entrar=f=>f(auth,g('em').value.trim(),g('se').value).then(()=>g('splash').remove()).catch(e=>diz(e.code==='auth/invalid-credential'?'E-mail ou senha inválidos. Confirme se a conta existe em Authentication > Users no projeto Firebase configurado.':'Falha no acesso. '+e.code));
 g('credenciais').addEventListener('submit',e=>{e.preventDefault();entrar(A.signInWithEmailAndPassword)});
 g('cr').onclick=()=>entrar(A.createUserWithEmailAndPassword);
 let uid,pronto=false,fila=Promise.resolve();
 const ref=i=>F.doc(db,'users',uid,'partes',String(i));
 async function sobe(){const ts=S.ts||Date.now();S.ts=ts;const s=JSON.stringify(S),n=Math.ceil(s.length/250000),b=F.writeBatch(db);
  for(let i=0;i<n;i++)b.set(ref(i),{d:s.slice(i*250000,(i+1)*250000)});
  b.set(F.doc(db,'users',uid),{n,ts});diz('Enviando…');await b.commit();localStorage.m27_sync=uid+':'+ts;original();diz('Salva')}
 async function sincroniza(){
  const m=await F.getDocFromServer(F.doc(db,'users',uid));
  if(m.exists()&&localStorage.m27_sync!==uid+':'+m.data().ts){
   let s='';for(let i=0;i<m.data().n;i++)s+=(await F.getDocFromServer(ref(i))).data().d;
   localStorage.m27_antes=localStorage.m27||'';window.save=()=>{};localStorage.m27=s;localStorage.m27_sync=uid+':'+m.data().ts;location.reload();return}
  pronto=true;if(!m.exists()||localStorage.m27_sync!==uid+':'+S.ts)await sobe();else diz('Salva')}
 const roda=f=>fila=fila.then(f).catch(e=>diz(navigator.onLine?'Erro ao sincronizar. '+e.code:'Sem internet. Os dados estão no aparelho'));
 enviar=()=>{if(uid&&pronto)roda(sobe);else if(uid)roda(sincroniza)};
 A.onAuthStateChanged(auth,u=>{uid=u&&u.uid;pronto=false;if(uid)roda(sincroniza);else diz('Desconectada. Entre para sincronizar')});
 addEventListener('online',()=>uid&&roda(sincroniza));
 document.addEventListener('visibilitychange',()=>{if(!document.hidden&&uid)roda(sincroniza)});
})().catch(()=>diz('Indisponível. Verifique a internet e a configuração'));
