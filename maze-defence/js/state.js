let fxTime=0,fxSerial=0,fallen=[];
let grid,gold,lives,wave,routes,active,over,enemies,shots,queue,spawned,spawnClock,speed,choice=null,hover=-1,last=0,selected=-1;

let blessings={},pendingBlessing=false,sandboxKind='infantry',sandboxCount=5,damageTotals={},damageBreakdown={physical:0,magic:0,dot:0};

// LIFO construction history, scoped to the current preparation phase.
const undoHistory=[];

// Unlimited sequential wave launches. Preserve earlier queues and their trial modifiers.
let rushFrom=0,rushBatches=[],rushSpell=false,blessingBacklog=[];

let freeplayLeaks=0;
