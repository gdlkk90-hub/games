const assert=require('node:assert/strict'),vm=require('node:vm'),fs=require('node:fs');
const source=fs.readFileSync(__dirname+'/../js/account.js','utf8');
function fixture(user=null, initial={}) {
 const elements=new Map(),calls=[],timers={},storage={...initial};
 const element=id=>{if(!elements.has(id))elements.set(id,{id,value:'',hidden:false,checked:false,open:false,textContent:'',classList:{toggle(){}},setAttribute(){},remove(){},querySelectorAll(){return []},showModal(){this.open=true},close(){this.open=false;this.closeCb?.()},addEventListener(e,f){if(e==='close')this.closeCb=f},checkValidity(){return true},reportValidity(){}});return elements.get(id)};
 const localStorage=Object.assign(storage,{getItem:k=>storage[k]??null,setItem:(k,v)=>{storage[k]=v},removeItem:k=>{delete storage[k]}});
 let callback,authUser=user;
 const res=()=>({data:{user:authUser,session:authUser?{user:authUser}:null},error:null});
 const auth={onAuthStateChange(fn){callback=fn},getSession:async()=>res(),getUser:async()=>res(),refreshSession:async()=>{calls.push(['refresh']);return res()},updateUser:async(attrs,opts)=>{calls.push(['update',attrs,opts]);if(attrs.email==='taken@example.com')return {error:{code:'email_exists',message:'Email already exists'}};authUser={...authUser,user_metadata:{...authUser.user_metadata,...attrs.data},...(attrs.email?{new_email:attrs.email}:{})};callback?.('USER_UPDATED',{user:authUser});return res()},signUp:async(attrs)=>{calls.push(['signup',attrs]);return {data:{user:{id:'new-user'},session:null}}},signInWithPassword:async(attrs)=>{calls.push(['login',attrs]);authUser={id:'registered',email:attrs.email,is_anonymous:false};return res()},resend:async(attrs)=>{calls.push(['resend',attrs]);return {}},resetPasswordForEmail:async(...args)=>{calls.push(['reset',...args]);return {}},signOut:async()=>{calls.push(['logout']);authUser=null;callback?.('SIGNED_OUT',null);return {}}};
 const chain={select(){return this},eq(k,v){calls.push(['profile-id',v]);return this},maybeSingle:async()=>({data:{display_name:'Guest'}}),update(a){calls.push(['profile-update',a]);return this},then(f){return Promise.resolve({error:null}).then(f)}};
 const context={console,$:element,localStorage,document:{createElement:()=>({}),head:{append(){}}},location:{search:'',hash:''},lobbyVisible:true,window:{supabase:{createClient:()=>({auth,from:()=>chain})},addEventListener:(e,f)=>{timers[e]=f}},setTimeout:()=>{},profileAccountChanged(){},guestFinishImport(u){calls.push(['finish-import',u.id])},casualAccountChanged(){},guestRememberImport(uid){calls.push(['import',uid])},accountProgressSync(){calls.push(['sync'])},confirm:()=>true};
 vm.createContext(context);vm.runInContext(source+'\ninitAccount();',context);
 const settle=async()=>{for(let i=0;i<15;i++)await new Promise(r=>setImmediate(r))};
 const open=async(m='login')=>{context.window.openAetherisAccount(m);await settle()};
 const set=(id,value)=>element(id).value=value;
 const submit=async()=>{element('accountForm').onsubmit({preventDefault(){}});await settle()};
 return {element,calls,storage,open,set,submit,settle,context,verify(){authUser={...authUser,is_anonymous:false,email:authUser.new_email,new_email:null,email_confirmed_at:'now'}},recovery(){callback('PASSWORD_RECOVERY',{user:authUser})},user:()=>vm.runInContext('accountUser',context)};
}
(async()=>{
 const guest={id:'guest-uuid',is_anonymous:true,user_metadata:{}};
 const f=fixture(guest,{'aetheris-progress':'original'});await f.open();assert.equal(f.element('accountTitle').textContent,'Secure guest account');
 f.set('accountName','Derek');f.set('accountEmail','taken@example.com');await f.submit();assert.match(f.element('accountStatus').textContent,/already exists/);assert.equal(f.user().id,guest.id);assert(!f.storage['aetheris-guest-upgrade-v1']);
 f.set('accountName','Derek');f.set('accountEmail','guest@example.com');await f.submit();assert.equal(f.element('accountTitle').textContent,'Verify your email');assert.equal(f.user().id,guest.id);
 await f.submit();assert.match(f.element('accountStatus').textContent,/still pending/);
 f.element('accountResend').onclick();await f.settle();assert(f.calls.some(x=>x[0]==='resend'&&x[1].type==='email_change'));
 // Simulate verification after reload with the original guest UUID and saved marker.
 const verified={...f.user(),is_anonymous:false,email:'guest@example.com',new_email:null};
 const g=fixture(verified,{'aetheris-guest-upgrade-v1':f.storage['aetheris-guest-upgrade-v1'],'aetheris-progress':'original'});await g.open();assert.equal(g.element('accountTitle').textContent,'Finish securing account');
 g.set('accountPassword','Password123');g.set('accountPasswordConfirm','mismatch');await g.submit();assert.match(g.element('accountStatus').textContent,/do not match/);assert(!g.calls.some(x=>x[0]==='update'));
 g.set('accountPasswordConfirm','Password123');await g.submit();assert.equal(g.user().id,guest.id);assert.equal(g.storage['aetheris-progress'],'original');assert(!g.storage['aetheris-guest-upgrade-v1']);assert(g.calls.some(x=>x[0]==='update'&&x[1].password==='Password123'));assert(![...f.calls,...g.calls].some(x=>x[0]==='signup'));
 const h=fixture(null,{'aetheris-progress':'offline'});await h.open('signup');assert(h.element('accountImport').checked);h.set('accountName','LocalGuest');h.set('accountEmail','local@example.com');h.set('accountPassword','Password123');h.set('accountPasswordConfirm','Password123');await h.submit();assert(h.calls.some(x=>x[0]==='signup'));assert(h.calls.some(x=>x[0]==='import'&&x[1]==='new-user'));assert.equal(h.storage['aetheris-progress'],'offline');
 h.element('accountForgot').onclick();h.set('accountEmail','local@example.com');await h.submit();assert(h.calls.some(x=>x[0]==='reset'));
 const i=fixture(guest);await i.open();i.set('accountName','Guest');i.set('accountEmail','guest@example.com');await i.submit();i.verify();await i.submit();assert(i.calls.some(x=>x[0]==='refresh'));assert.equal(i.user().id,guest.id);assert.equal(i.element('accountTitle').textContent,'Finish securing account');
 console.log('PASS: guest UUID, duplicate email, verify/resend, reload, password confirmation, local guest registration & import, recovery request, refresh session.');
})().catch(e=>{console.error(e);process.exitCode=1});
