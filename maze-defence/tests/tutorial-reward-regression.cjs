const fs=require('fs'),vm=require('vm'),assert=require('assert');
const src=fs.readFileSync(require('path').join(__dirname,'../js/codex.js'),'utf8');
const start=src.indexOf(' const initiationReceipt='),end=src.indexOf(' function tutorialMenu(){');
const code=src.slice(start,end);
const storage=new Map();const ls={getItem:k=>storage.get(k)||null,setItem:(k,v)=>storage.set(k,v)};
let id=0,calls=0;const blank=()=>({runes:[],coopClaims:{}});
const ctx=vm.createContext({URL,URLSearchParams,Math,Set,Array,Number,Error,JSON,localStorage:ls,navigator:{locks:{request:async(n,fn)=>fn()}},location:{pathname:'/maze-defence/',origin:'https://game.test',search:''},lobbyVisible:true,isMapTestBattle:()=>false,trainingDone:()=>({trial:true}),abyssProfile:blank(),abyssRead:()=>JSON.parse(storage.get('inventory')||JSON.stringify(blank())),abyssDrop:(d,t,rng,odds)=>({id:String(++id),rarity:odds[0]===100?'Common':'Rare',level:1}),accountBoot:null,accountUser:null,accountClient:null,profileObserveLocal:()=>{},accountProgressSync:async()=>{},accountProgressState:'ready',casualStorage:()=>({uid:'test',revision:1,hash:'ok'}),accountProgressKey:'base',accountProgressSnapshot:()=>({}),accountProgressHash:async()=>'ok'});
ctx.progressMutate=fn=>{fn();storage.set('inventory',JSON.stringify(ctx.abyssProfile));return true};
vm.runInContext(code+'\nthis.test={claimInitiation,destinationURL,completionURL};',ctx);
(async()=>{
ctx.trainingDone=()=>({trial:false});await assert.rejects(ctx.test.claimInitiation(),/Complete/);assert.equal(ctx.abyssProfile.runes.length,0);
ctx.trainingDone=()=>({trial:true});assert.equal(await ctx.test.claimInitiation(),'claimed');assert.equal(ctx.abyssProfile.runes.length,5);assert.equal(await ctx.test.claimInitiation(),'already_claimed');assert.equal(ctx.abyssProfile.runes.length,5);
storage.clear();ctx.abyssProfile=blank();ctx.progressMutate=()=>false;await assert.rejects(ctx.test.claimInitiation(),/Could not save/);assert.equal(ctx.abyssProfile.runes.length,0);ctx.progressMutate=fn=>{fn();return true};
ctx.accountUser={id:'test'};ctx.accountClient={rpc:async(name,args)=>{calls++;assert.equal(name,'aetheris_claim_tutorial_reward');assert.equal(args.p_revision,1);assert.equal(args.p_runes.length,5);assert(args.p_runes.every(r=>r.rarity==='Common'));return {data:{status:'claimed'}}}};
assert.equal(await ctx.test.claimInitiation(),'claimed');assert.equal(calls,1);
ctx.abyssProfile.coopClaims['tutorial:initiation:v1']=15;assert.equal(await ctx.test.claimInitiation(),'already_claimed');assert.equal(calls,1);
assert(new URL(ctx.test.destinationURL('quick')).searchParams.get('quick')==='1');assert(new URL(ctx.test.destinationURL('skirmish')).searchParams.get('setup')==='1');assert(new URL(ctx.test.completionURL()).searchParams.get('tutorialComplete')==='1');
ctx.accountProgressState='conflict';await assert.rejects(ctx.test.claimInitiation(),/Resolve/);console.log('PASS: trial gate, five Common Runes, replay protection, guest save failure, account RPC, conflict, navigation URLs');
})().catch(e=>{console.error(e);process.exit(1)});
