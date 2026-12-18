function tacticalEnabled(){return typeof battleRecord!=='undefined'&&!!battleRecord&&!mpGuest()&&!versus}
function tacticalLedger(){return battleRecord.tactical??={pending:{},history:[],leaks:{},lastLeaks:[],version:0,livesLost:0}}
function tacticalSpawn(e){if(!tacticalEnabled()||e.summoned||e.raid)return;e.tacticalSpawn=fxTime;e.tacticalTracked=true}
function tacticalOutcome(e,leaked=false,lost=0){
 if(!tacticalEnabled()||e.tacticalDone||!species[e.kind])return;e.tacticalDone=true;const t=tacticalLedger(),s=species[e.kind],n=e.waveOrigin||wave,ratio=Math.max(0,Math.min(1,e.hp/Math.max(1,e.max))),hp=Math.max(0,e.hp),sec=Math.max(0,fxTime-(e.tacticalSpawn??fxTime));
 if(leaked){const r=t.leaks[e.kind]??={count:0,lives:0,hp:0,maxHP:0,flying:!!e.flying,boss:!!(e.boss||s.boss)};r.count++;r.lives+=Math.max(0,lost);r.hp+=hp;r.maxHP+=e.max||0;t.livesLost+=Math.max(0,lost);t.lastLeaks.push({kind:e.kind,wave:n,lane:e.lane??0,hp,ratio,lost:Math.max(0,lost),flying:!!e.flying,boss:!!(e.boss||s.boss)});if(t.lastLeaks.length>20)t.lastLeaks.shift();t.version++}
 if(!e.tacticalTracked||e.summoned||e.raid||e.boss||s.boss)return;
 const row=t.pending[n]??={},r=row[e.kind]??={count:0,leaked:0,remaining:0,time:0,progress:0};
 r.count++;r.leaked+=leaked?1:0;r.remaining+=leaked?ratio:0;r.time+=sec;r.progress+=Math.max(0,Math.min(1,e.progress/Math.max(1,enemyPathLength(e))));
}
function tacticalCompleteWave(n){if(!tacticalEnabled())return;const t=tacticalLedger(),rows=t.pending[n];if(!rows)return;delete t.pending[n];t.history.push({n,rows});if(t.history.length>8)t.history.shift();t.version++}
function tacticalHistoryProfile(t,roster){
 const samples={},variants={},history=(t?.history||[]).slice(-6);let total=0;
 for(const [index,w] of history.entries()){const weight=.5+.5*(index+1)/history.length;for(const [id,r] of Object.entries(w.rows||{})){const d=roster[id];if(!d||!r.count)continue;const family=d.family||id,s=samples[family]??={count:0,leak:0,progress:0,hp:0,time:0};const v=variants[id]??={count:0,leak:0,progress:0,hp:0,time:0};for(const row of [s,v]){row.count+=weight*r.count;row.leak+=weight*r.leaked;row.progress+=weight*r.progress;row.hp+=weight*r.remaining;row.time+=weight*(r.time||0)}total+=weight*r.count}}
 const score=rows=>Object.fromEntries(Object.entries(rows).filter(([,s])=>s.count>=3).map(([k,s])=>[k,Math.min(.18,(s.leak/s.count)*.12+(s.hp/s.count)*.06+(s.progress/s.count)*.035+Math.min(1,s.time/s.count/20)*.015)]));
 return {families:score(samples),variants:score(variants),sample:Math.round(total),waves:history.length};
}
function tacticalRecap(t){if(!t)return null;return {leaks:t.leaks||{},lastLeaks:(t.lastLeaks||[]).slice(-12),livesLost:t.livesLost||0}}
