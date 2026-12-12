let fxTime=0,fxSerial=0,fallen=[];
let grid,gold,lives,wave,routes,active,over,enemies,shots,queue,spawned,spawnClock,speed,choice=null,hover=-1,last=0,selected=-1;

let blessings={},pendingBlessing=false,sandboxKind='infantry',sandboxCount=5,damageTotals={};

// LIFO construction history, scoped to the current preparation phase.
const undoHistory=[];

// At most two ordinary overlapping waves. Old spawn queue retains its original wave scaling.
let rushFrom=0,rushBatch=null;

let freeplayLeaks=0;
