// Battle-only drafting. Card state is stored inside blessings for existing save/network snapshots.
const blessingRarities=['Common','Uncommon','Rare','Legendary','Divine'];
const blessingColors=['#aeb4bc','#80c38a','#83b9ef','#e5b968','#d4a0ff'];
const blessingIcons={Offensive:'⚔',Elemental:'✦',Construction:'▧',Economy:'◈',Defensive:'⛨',Tower:'♜',Divine:'✧'};
const blessingCards=[];
function blessingAdd(category,rows,family=null){for(const [id,name,rarity,desc,effects] of rows)blessingCards.push({id,name,rarity,category,desc,effects,family,max:rarity>=3?1:3})}
blessingAdd('Offensive',[
 ['steel','Sharpened Steel',0,'Physical damage +8%.',{physical:.08}],
 ['arcane','Arcane Infusion',0,'Magic damage +8%.',{magic:.08}],
 ['assault','Relentless Assault',0,'Attack speed +8%.',{haste:.08}],
 ['precision','Marksman’s Instinct',0,'Critical chance +4 percentage points.',{crit:.04}],
 ['reach','Far Sight',0,'Attack range +0.3 tiles.',{range:.3}],
 ['edge','Keen Edge',1,'Critical damage +15 percentage points.',{critDamage:.15}],
 ['piercing','Piercing Steel',1,'Physical penetration +8 percentage points.',{pierce:.08}],
 ['overload','Arcane Overload',1,'Magic penetration +8 percentage points.',{magicPierce:.08}],
 ['execution','Executioner’s Will',1,'Deal 20% more damage to enemies below 20% HP.',{execute:.20}],
 ['giant','Giant Slayer',1,'Damage against bosses +12%.',{boss:.12}],
 ['sky','Skybreaker',1,'Damage against flying enemies +12%.',{air:.12}],
 ['siege','Siege Engineering',1,'Splash radius +15%.',{splash:.15}],
 ['overkill','Overkill',2,'A killing attack transfers 30% of excess damage to one nearby enemy.',{overkill:.30}],
 ['bloodlust','Bloodlust',2,'Kills grant the tower +15% attack speed for 3 seconds.',{bloodlust:.15}],
 ['double','Double Strike',2,'Direct hits have a 7% chance to deal a bonus 50% hit.',{double:.07}],
 ['echo','Echoes of War',3,'Every tenth direct hit per tower deals an additional 40% damage.',{echo:.40}],
 ['judgment','Divine Judgment',3,'Every 20 seconds, strike the strongest enemy for 8% maximum HP (2% bosses).',{judgment:1}],
 ['veteran','Veteran’s Oath',2,'Veteran and Elite towers deal 12% extra damage.',{veteran:.12}],
 ['early','First Blood',1,'Deal 15% more damage to enemies above 80% HP.',{healthy:.15}],
 ['shield','Shield Breaker',2,'Damage against enemies with shields +25%.',{shield:.25}]
]);
blessingAdd('Elemental',[
 ['ignite','Kindling',0,'Burn damage +12%.',{burn:.12}],
 ['venom','Alchemist’s Secret',0,'Poison damage +12%.',{poison:.12}],
 ['frost','Endless Winter',0,'Slow duration +15%.',{slowDuration:.15}],
 ['thorn','Briar Wounds',0,'Bleed damage +15%.',{bleed:.15}],
 ['soak','Deep Waters',0,'Soak duration +15%.',{soak:.15}],
 ['icepower','Glacial Force',1,'Damage against slowed enemies +12%.',{chilled:.12}],
 ['fireres','Ember Hunter',1,'Damage against burning enemies +12%.',{burning:.12}],
 ['poisonres','Venom Hunter',1,'Damage against poisoned enemies +12%.',{poisoned:.12}],
 ['rootres','Briar Hunter',1,'Damage against rooted enemies +15%.',{rooted:.15}],
 ['wetres','Tide Hunter',1,'Damage against soaked enemies +12%.',{wet:.12}],
 ['frozengrave','Frozen Grave',2,'Frozen enemies release a 2-tile slowing nova on death.',{frostNova:1}],
 ['wildfire','Wildfire',2,'Burning enemies spread half their burn DPS to 3 nearby enemies on death.',{spreadBurn:.5}],
 ['pandemic','Pandemic',2,'Poisoned enemies spread half their poison DPS to 3 nearby enemies on death.',{spreadPoison:.5}],
 ['conduct','Superconductor',2,'Shock hits on soaked enemies deal 25% extra damage.',{conduct:.25}],
 ['thornfire','Nature’s Revenge',2,'Rooted enemies release a 2-tile slowing thorn aura on death.',{rootNova:1}],
 ['steam','Steam Explosion',2,'Fire hits on soaked enemies cause a 1.5-tile steam burst (5s enemy cooldown).',{steam:.30}],
 ['thermal','Thermal Shock',2,'Fire hits on frozen enemies deal 30% extra damage.',{thermal:.30}],
 ['solar','Solar Ascension',2,'Sun beam focus ramps 30% faster.',{solarRamp:.30}],
 ['rain','Corrosive Rain',2,'Water hits on poisoned enemies reduce armour by 15% for 3 seconds.',{rain:.15}],
 ['winter','Eternal Winter',2,'Freeze duration +20%; enemy resistance still applies.',{freezeDuration:.2}],
 ['storm','Storm Covenant',3,'Shock hits have a periodic bonus lightning strike on up to 3 nearby targets (6s per tower).',{storm:.55}],
 ['convergence','Elemental Convergence',3,'Hits against enemies with 3 or more ailments trigger a 2-tile burst (6s enemy cooldown).',{convergence:.5}],
 ['longroot','Ancient Roots',1,'Root duration +15%.',{root:.15}],
 ['deepfreeze','Flash Freeze',2,'Ice hits have a 8% chance to freeze eligible enemies for 0.7s.',{freezeChance:.08}],
 ['grounded','Earthbound',2,'Damage against bound flyers +20%.',{bound:.20}]
]);
blessingAdd('Construction',[
 ['mason','Mason’s Gift',0,'Stone walls cost 12% less.',{wallDiscount:.12}],
 ['architect','Master Architect',1,'Construction and upgrades cost 7% less.',{buildDiscount:.07,upgradeDiscount:.07}],
 ['builder','Apprentice Builder',0,'New structures cost 6% less.',{buildDiscount:.06}],
 ['engineer','Master Engineer',1,'Upgrades cost 9% less.',{upgradeDiscount:.09}],
 ['fortress','Fortress Doctrine',1,'Structure maximum HP +15% in siege battles.',{structureHP:.15}],
 ['repair','Restoration Crew',0,'Repair costs −12%.',{repairDiscount:.12}],
 ['foundations','Foundation of Power',2,'Towers beside at least 3 walls gain +15% damage.',{foundation:.15}],
 ['march','Long March',2,'Ground enemies past halfway along their path take +15% damage.',{march:.15}],
 ['choke','Chokepoint Mastery',2,'Splash radius +20% for towers near 2 walls.',{choke:.20}],
 ['demo','Demolition Expert',1,'Sale refunds +5 percentage points (max 100%).',{refund:.05}],
 ['arsenal','Fortified Arsenal',2,'Towers beside a support building gain +12% attack speed.',{arsenal:.12}],
 ['trapcraft','Trapwright',0,'Traps cost 15% less.',{trapDiscount:.15}],
 ['watch','Watchful Bastion',1,'Support aura radius +0.5 tiles.',{auraRange:.5}],
 ['living','Living Fortress',3,'Ground enemies next to stone walls move 15% slower.',{wallSlow:.15}],
 ['second','Second Chance',3,'Repair all surviving structures by 15% max HP after each wave.',{waveRepair:.15}]
]);
blessingAdd('Economy',[
 ['harvest','Golden Harvest',0,'Enemy bounty +8%.',{bounty:.08}],
 ['wealth','Royal Wealth',0,'Wave-clear gold +10%.',{waveGold:.10}],
 ['trade','Trade Routes',0,'Market income +10%.',{market:.10}],
 ['passive','Golden Pact',1,'All passive income +10%.',{income:.10}],
 ['compound','Compound Interest',2,'Positive bank interest gains +15% of its rolled amount.',{bankGain:.15}],
 ['insurance','Royal Insurance',2,'Reduce negative interest losses by 25%.',{bankGuard:.25}],
 ['fortune','Fortune’s Favour',1,'Casino wager limit +20%.',{wager:.20}],
 ['empire','Merchant Empire',2,'Market income +20% while all four Markets exist.',{empire:.20}],
 ['dividend','Royal Dividend',3,'Markets earn 50% extra income every fifth cleared wave.',{dividend:.50}],
 ['bonds','War Bonds',1,'Boss bounty +20%.',{bossBounty:.20}],
 ['emergency','Emergency Funding',2,'First leak per wave grants 15G.',{emergency:15}],
 ['touch','Golden Touch',2,'Every 10 eligible enemy kills award 10 extra gold.',{goldTouch:10}],
 ['freedom','Financial Freedom',1,'Bank deposit capacity +20%.',{bankCapacity:.20}],
 ['discount','Merchant Charter',1,'Markets, Banks and Gambling Halls cost 10% less to construct.',{economyDiscount:.10}],
 ['reserve','Reserve Fund',2,'Gain 75G immediately when selected.',{instantGold:75}]
]);
blessingAdd('Defensive',[
 ['guardian','Guardian Angel',2,'Prevent the next enemy leak once per run.',{guardian:1}],
 ['sanctuary','Divine Sanctuary',2,'Tower disable duration reduced by 25%.',{ward:.25}],
 ['gravity','Gravity Well',3,'Every 20 seconds, ground one eligible flyer for 2 seconds.',{gravity:1}],
 ['time','Time Dilation',2,'Enemies move 15% slower for the first 4 seconds after spawning.',{spawnSlow:.15}],
 ['mana','Mana Disruption',2,'Enemy shield grants are 15% smaller.',{shieldWeak:.15}],
 ['seal','Soul Seal',2,'Reduce Undying enemy revival chance by 50%.',{reviveGuard:.5}],
 ['last','Last Stand',2,'At 3 or fewer lives, towers deal +20% damage.',{lastStand:.20}],
 ['restoration','Restoration',0,'Immediately gain 1 life.',{instantLife:1}],
 ['rally','Rally the Guard',1,'Immediately gain 2 lives.',{instantLife:2}],
 ['steadfast','Steadfast',0,'Tower disable duration −10%.',{ward:.10}],
 ['brace','Brace for Impact',1,'Boss stuns against towers last 15% less.',{bossWard:.15}],
 ['resilience','Resilience',1,'Enemy regeneration −20%.',{regenWeak:.20}],
 ['patience','Patience',1,'Stun duration inflicted by towers +10%.',{stun:.10}],
 ['anchor','Sky Anchor',1,'Binding duration +12%.',{ground:.12}],
 ['mercy','Merciful Light',2,'Prevent one life of damage from the first leak each wave.',{mercy:1}]
]);
const towerBlessingRows=[
 ['arrow','Arrow', ['Rain of Arrows','Archer’s Eye','Piercing Volley'], ['Multi-target arrow attacks +1.','Critical chance +6 percentage points.','Physical penetration +12 percentage points.'], [{multi:1},{crit:.06},{pierce:.12}]],
 ['cannon','Cannon',['Earthshaker','Heavy Ordnance','Siege Barrage'],['Hits stun for 0.25 seconds before resistance.','Physical damage +15%.','Splash radius +20%.'],[{stunFlat:.25},{physical:.15},{splash:.2}]],
 ['flamejet','Flamethrower',['Dragon’s Breath','Scorching Wind','Inferno Heart'],['Cone width +20%.','Burn DPS +20%.','Damage against burning enemies +20%.'],[{cone:.2},{burn:.2},{burning:.2}]],
 ['flame','Sun',['Supernova','Helios Focus','Solar Lance'],['Beam hits trigger a small bonus blast every 8 seconds per tower.','Beam focus ramps 35% faster.','Magic penetration +12 percentage points.'],[{sunPulse:.55},{solarRamp:.35},{magicPierce:.12}]],
 ['ice','Ice',['Absolute Zero','Glacier Reach','Frost Prison'],['Frozen enemies take 20% extra ice tower damage.','Range +0.6 tiles.','Ice hits have a 10% chance to freeze.'],[{frozen:.2},{range:.6},{freezeChance:.1}]],
 ['poison','Poison',['Black Plague','Toxic Fumes','Corrosion Master'],['Poison and poison aura damage +20%.','Poison duration +20%.','Hits reduce armour by an extra 10 percentage points.'],[{poison:.2},{poisonDuration:.2},{corrode:.1}]],
 ['shock','Shock',['Thunder God','Storm Reach','Static Prison'],['Chain lightning hits one extra target.','Chain range +20%.','Stun duration +20%.'],[{chains:1},{chainRange:.2},{stun:.2}]],
 ['nature','Nature',['Ancient Awakening','Entangling Thorns','Thornblood'],['Rooting attacks hit one additional target.','Root duration +25%.','Bleed damage +25%.'],[{rootCount:1},{root:.25},{bleed:.25}]],
 ['water','Water',['Leviathan’s Fury','Deep Tide','Crashing Wave'],['Ground targets are pushed back 0.15 tiles; boss immunity applies.','Soak duration +25%.','Splash radius +20% (splash branches).'],[{knockback:.15},{soak:.25},{splash:.2}]],
 ['antiair','Skyward',['Skyfall','Hawk Eye','Flak Master'],['Damage against airborne targets +20%.','Range +0.6 tiles.','Direct attacks gain a 10% chance of a bonus 50% hit.'],[{air:.2},{range:.6},{double:.1}]],
 ['shackle','Binding',['Chains of Eternity','Gravity Chains','Binding Reach'],['Bind one extra flying enemy.','Binding duration +20%.','Range +0.6 tiles.'],[{bindCount:1},{ground:.2},{range:.6}]],
 ['blade','Blade',['Soul Reaper','Twin Blades','Bloodmoon'],['Damage against enemies below 20% HP +25%.','Attack speed +12%.','Critical damage +20 percentage points.'],[{execute:.25},{haste:.12},{critDamage:.2}]]
];
for(const [family,label,names,descs,effects] of towerBlessingRows)blessingAdd('Tower',names.map((name,i)=>[family+'_'+i,name,i===0?2:1,label+': '+descs[i],effects[i]]),family);
blessingAdd('Divine',[
 ['wrath','Wrath of the Gods',4,'Every 30 seconds, damage up to 25 enemies for 6% max HP (1% bosses).',{wrath:1}],
 ['phoenix','Phoenix Rebirth',4,'Once per run, prevent defeat and restore 5 lives.',{phoenix:1}],
 ['intervention','Divine Intervention',4,'Prevent the next 3 enemy leaks this run.',{intervention:3}],
 ['celestial','Celestial Forge',4,'Construction and upgrades cost 18% less.',{buildDiscount:.18,upgradeDiscount:.18}],
 ['heaven','Heaven’s Arsenal',4,'All offensive towers gain +12% damage and attack speed.',{physical:.12,magic:.12,haste:.12}],
 ['eternal','Eternal Treasury',4,'Wave reward and passive income +25%.',{waveGold:.25,income:.25}],
 ['judiciar','Judiciar’s Seal',4,'Boss and shielded enemy damage +30%.',{boss:.30,shield:.30}],
 ['immortal','Immortal Citadel',4,'Structure HP +40%, repairs 30% cheaper, ward +30%.',{structureHP:.4,repairDiscount:.3,ward:.3}],
 ['tempest','Divine Tempest',4,'Every 15 seconds, slow up to 20 ground enemies by 40% for 3 seconds.',{tempest:1}],
 ['prism','Prismatic Accord',4,'Each active ailment on the enemy grants 6% extra damage (max 30%).',{prism:.06}]
]);
for(const c of blessingCards)if(['guardian','frozengrave','thornfire','mercy','seal','arrow_0','shock_0','nature_0','shackle_0'].includes(c.id))c.max=1;
const blessingById=Object.fromEntries(blessingCards.map(c=>[c.id,c]));
const blessingRankScale=[0,1,1.65,2.1];
function blessingDeck(create=false){if(create)blessings.deck??={ranks:{},used:{},rerolls:2};return blessings.deck}
function blessingRank(id){return Math.min(blessingById[id]?.max||0,Math.max(0,Number(blessingDeck()?.ranks?.[id])||0))}
let blessingCacheDeck=null,blessingCache={};
function blessingTotals(family=''){
 const deck=blessingDeck();if(!deck)return {};
 if(blessingCacheDeck!==deck){blessingCacheDeck=deck;blessingCache={}}
 if(blessingCache[family])return blessingCache[family];
 const out={};for(const [id,r] of Object.entries(deck.ranks||{})){const c=Object.hasOwn(blessingById,id)?blessingById[id]:null;if(!c||c.family&&c.family!==family)continue;for(const [k,v] of Object.entries(c.effects))if(!['instantGold','instantLife'].includes(k))out[k]=(out[k]||0)+v*blessingRankScale[blessingRank(id)]}
 return blessingCache[family]=out
}
const blessingCaps={physical:.65,magic:.65,haste:.55,crit:.3,critDamage:.7,pierce:.4,magicPierce:.4,range:2,splash:.7,buildDiscount:.4,upgradeDiscount:.4,wallDiscount:.35,trapDiscount:.35,economyDiscount:.35,refund:.2,bankGuard:.5,bankGain:.4,bankCapacity:.6,wager:.6,ward:.65,shieldWeak:.5,regenWeak:.65,reviveGuard:.8,spawnSlow:.35,wallSlow:.3,freezeChance:.3,ground:.65,root:.65,chains:2,bindCount:2,rootCount:2,multi:2,intervention:3,guardian:1,emergency:32,goldTouch:21,instantGold:200,instantLife:5,double:.22};
function blessingBonus(k,t=null){return Math.min(blessingCaps[k]??2,blessingTotals(t?.type||'')[k]||0)}
function blessingNeighbours(t,kind){const i=t.tileIndex;if(!Number.isInteger(i))return 0;const x=i%C,y=Math.floor(i/C);return [[x-1,y],[x+1,y],[x,y-1],[x,y+1]].filter(([a,b])=>a>=0&&b>=0&&a<C&&b<R&&grid[b*C+a]&&(kind==='wall'?grid[b*C+a].type==='wall':!!defs[grid[b*C+a].type].buff)).length}
function blessingCardStats(d,t){
 if(!blessingDeck())return d;const b=k=>blessingBonus(k,t),out={...d},combat=!!(d.damage||d.auraDps||d.auraSlow||d.groundTime);
 if(d.bankInterest)out.bankCapacity=Math.floor(d.bankCapacity*(1+b('bankCapacity')));if(d.casinoWager)out.casinoWager=Math.floor(d.casinoWager*(1+b('wager')));
 if(d.buff){out.rangeTiles+=b('auraRange');out.range=out.rangeTiles*S}
 if(!combat)return out;
 const wall=b('foundation')||b('choke')?blessingNeighbours(t,'wall'):0,adj=wall>=3?b('foundation'):0,haste=b('haste')+(t.cardHasteUntil>fxTime?b('bloodlust'):0)+(b('arsenal')&&blessingNeighbours(t,'support')?b('arsenal'):0);
 out.physicalDamage*=1+b('physical')+adj;out.magicDamage*=1+b('magic')+adj;out.damage=out.physicalDamage+out.magicDamage;
 if(out.rate){out.rate/=1+haste;out.attackInterval=out.rate;out.attackSpeed*=1+haste}
 if(!d.fixedRange){out.rangeTiles+=b('range');out.range=out.rangeTiles*S}
 out.criticalRate=Math.min(1,d.criticalRate+b('crit'));out.criticalStrike=d.criticalStrike+b('critDamage');out.armorPierce=Math.min(1,d.armorPierce+b('pierce'));out.magicPierce=Math.min(1,d.magicPierce+b('magicPierce'));
 out.splash*=1+b('splash')+(wall>=2?b('choke'):0);out.splashTiles=out.splash/S;
 if(d.burn)out.burn=[d.burn[0]*(1+b('burn')+b('magic')),d.burn[1]];
 if(d.poison)out.poison=[d.poison[0]*(1+b('poison')+b('magic')),d.poison[1]*(1+b('poisonDuration'))];
 if(d.auraDps)out.auraDps=d.auraDps*(1+b('poison')+b('magic'));
 if(d.bleedDps)out.bleedDps=d.bleedDps*(1+b('bleed')+b('physical'));
 if(d.slow)out.slow=[d.slow[0],d.slow[1]*(1+b('slowDuration'))];
 if(d.groundTime){out.groundTime*=1+b('ground');out.bindCount=(d.bindCount||1)+Math.floor(b('bindCount'))}
 if(d.rootTime){out.rootTime*=1+b('root');out.rootCount=(d.rootCount||1)+Math.floor(b('rootCount'))}
 if(d.soak)out.soak*=1+b('soak');if(d.cone)out.cone*=1+b('cone');if(t.type==='water')out.knockback=(d.knockback||0)+b('knockback');
 if(t.type==='shock'){out.chains=(d.chains||3)+Math.floor(b('chains'));out.chainRange=(d.chainRange||88)*(1+b('chainRange'))}
 if(t.type==='arrow')out.abyssMulti=(d.abyssMulti||0)+Math.floor(b('multi'));
 out.solarRampSpeed=(d.solarRampSpeed||0)+b('solarRamp');out.stun=(d.stun||0)*(1+b('stun'))+b('stunFlat');
 if(b('corrode'))out.corrode=[Math.min(.65,(d.corrode?.[0]||0)+b('corrode')),Math.max(3,d.corrode?.[1]||0)];
 out.freezeDuration=(d.freezeDuration||1)*(1+b('freezeDuration'));return out
}
function blessingDamageFactor(t,e,element){if(!t||!blessingDeck())return 1;const b=k=>blessingBonus(k,t),status=[!!e.burn,!!e.poison,!!e.bleed,!!e.slow||e.auraSlow>0,e.rootUntil>fxTime,e.soakedUntil>fxTime,e.freezeUntil>fxTime,e.groundedUntil>fxTime],boss=e.boss||species[e.kind]?.boss;
 let v=(boss?b('boss'):0)+(e.flying?b('air'):0)+(e.hp/e.max<.2?b('execute'):0)+(e.hp/e.max>.8?b('healthy'):0)+(e.shield>0?b('shield'):0)+(t.damageDone>=600?b('veteran'):0)+(e.burn?b('burning'):0)+(e.poison?b('poisoned'):0)+(e.slow||e.auraSlow>0?b('chilled'):0)+(e.rootUntil>fxTime?b('rooted'):0)+(e.soakedUntil>fxTime?b('wet')+(element==='shock'?b('conduct'):0):0)+(e.freezeUntil>fxTime?b('frozen')+(element==='fire'?b('thermal'):0):0)+(e.groundedUntil>fxTime?b('bound'):0)+(lives<=3?b('lastStand'):0)+(b('march')&&!e.flying&&e.progress>=enemyPathLength(e)*.5?b('march'):0)+Math.min(.3,status.filter(Boolean).length*b('prism'));return 1+Math.min(.85,v)}
function blessingNear(e,r,n){return enemies.filter(q=>q!==e&&q.hp>0&&Math.hypot(q.x-e.x,q.y-e.y)<=r*S).slice(0,n)}
function blessingCardHit(e,d,t,dealt,preHP){
 if(!t||!blessingDeck()||!dealt)return;const b=k=>blessingBonus(k,t),base=(d.physicalDamage||0)+(d.magicDamage||0),element=d.physicalDamage>=d.magicDamage?'physical':d.element==='physical'?'magic':d.element;
 const strike=(q,v)=>{if(q.hp>0&&canHitLayer(t,d,q))damage(q,v,element,element==='physical'?d.armorPierce:d.magicPierce,t)};
 if(b('overkill')&&e.hp<=0&&dealt>preHP){const q=blessingNear(e,2,1)[0];if(q)strike(q,(dealt-preHP)*b('overkill'))}
 if(b('double')&&e.hp>0&&abyssRandom()<b('double'))strike(e,base*.5);
 if(b('echo')){t.cardHits=(t.cardHits||0)+1;if(t.cardHits%10===0)strike(e,base*b('echo'))}
 if(b('rain')&&d.element==='water'&&e.poison)effect(e,'corrode',b('rain'),3);
 if(t.type==='ice')blessingCardFreeze(e,d,t);
 const ailments=[e.burn,e.poison,e.bleed,e.slow||e.auraSlow,e.rootUntil>fxTime,e.soakedUntil>fxTime,e.freezeUntil>fxTime].filter(Boolean).length;
 for(const [key,ok,period,radius,n] of [['steam',d.element==='fire'&&e.soakedUntil>fxTime,5,1.5,4],['convergence',ailments>=3,6,2,5],['storm',t.type==='shock',6,2.5,3],['sunPulse',t.type==='flame',8,2,4]]){const v=b(key),owner=['storm','sunPulse'].includes(key)?t:e;if(v&&ok&&!(owner['card_'+key]>fxTime)){owner['card_'+key]=fxTime+period;for(const q of blessingNear(e,radius,n))strike(q,base*v)}}
}
function blessingCardFreeze(e,d,t){const chance=blessingBonus('freezeChance',t);if(!chance||e.hp<=0||e.freezeImmuneUntil>fxTime||e.freezeUntil>fxTime||abyssRandom()>=chance)return false;const duration=.7*(d.freezeDuration||1)*(1-(species[e.kind].stunRes||0))*(e.boss?.5:1);if(duration<=0)return false;e.freezeUntil=fxTime+duration;e.freezeImmuneUntil=e.freezeUntil+1;e.stun=Math.max(e.stun||0,duration);return true}
function blessingCardAura(t,d,targets){if(t.type!=='ice'||!blessingBonus('freezeChance',t)||t.cardAuraAt>fxTime)return;t.cardAuraAt=fxTime+Math.max(.5,d.rate||.7);for(const e of targets)blessingCardFreeze(e,d,t)}
function blessingCardDeath(e){if(!blessingDeck())return;const b=k=>blessingBonus(k);if(e.freezeUntil>fxTime&&b('frostNova')||e.rootUntil>fxTime&&b('rootNova'))for(const q of blessingNear(e,2,6))effect(q,'slow',.25*(1-(species[q.kind].slowRes||0)),2);
 for(const [status,key] of [['burn','spreadBurn'],['poison','spreadPoison']])if(e[status]&&b(key)){const f=e[status];for(const q of blessingNear(e,2,3)){const old=damageSource;damageSource=f.source;effect(q,status,f.value*Math.min(.8,b(key)),2,f.pierce||0);damageSource=old}}
 if(e.cardKiller&&blessingBonus('bloodlust'))e.cardKiller.cardHasteUntil=fxTime+3;
 if(!e.summoned&&b('goldTouch')){const u=blessingDeck().used;u.kills=(u.kills||0)+1;if(u.kills%10===0)blessingCredit(Math.round(b('goldTouch')))}
}
function blessingCredit(n){if(coopActive())coopCredit(n);else gold+=n}
function blessingCardLeak(amount){const deck=blessingDeck();if(!deck||unlimitedLives())return amount;const u=deck.used,b=k=>blessingBonus(k);
 if(b('emergency')&&u.emergency!==wave){u.emergency=wave;blessingCredit(Math.round(b('emergency')))}
 if((u.guardian||0)<Math.floor(b('guardian'))){u.guardian=(u.guardian||0)+1;return 0}
 if((u.intervention||0)<Math.floor(b('intervention'))){u.intervention=(u.intervention||0)+1;return 0}
 if(b('mercy')&&u.mercy!==wave){u.mercy=wave;amount=Math.max(0,amount-1)}
 if(amount>=lives&&b('phoenix')&&!u.phoenix){u.phoenix=1;lives=5;return 0}return amount}
function blessingCardTick(){const deck=blessingDeck();if(!deck)return;const u=deck.used,b=k=>blessingBonus(k),live=enemies.filter(e=>e.hp>0);if(!live.length)return;
 for(const [k,seconds] of [['judgment',20],['wrath',30],['gravity',20],['tempest',15]])if(b(k)){if(!Number.isFinite(u[k]))u[k]=fxTime+seconds;if(fxTime>=u[k]){u[k]=fxTime+seconds;
  if(k==='judgment'||k==='wrath'){const a=k==='judgment'?[...live].sort((a,b)=>b.max-a.max).slice(0,1):live.slice(0,25);for(const e of a)damage(e,e.max*(e.boss?(k==='judgment'?.02:.01):(k==='judgment'?.08:.06)),'magic',0,null)}
  if(k==='gravity'){const e=live.find(e=>airborne(e)&&!(e.bindImmuneUntil>fxTime));if(e)bindFlyer(e,{groundTime:2})}
  if(k==='tempest')for(const e of live.filter(e=>!e.flying).slice(0,20))effect(e,'slow',.4*(1-(species[e.kind].slowRes||0)),3)
 }}}
function blessingWallSlow(e){if(!blessingBonus('wallSlow')||e.flying)return 0;const x=Math.floor(e.x/S),y=Math.floor(e.y/S);return [[x-1,y],[x+1,y],[x,y-1],[x,y+1]].some(([a,b])=>a>=0&&a<C&&b>=0&&b<R&&grid[b*C+a]?.type==='wall')?blessingBonus('wallSlow')*(1-(species[e.kind].slowRes||0)):0}
function blessingCardDraw(n,round=0,random=null){
 const d=blessingDeck(true),pool=blessingCards.filter(c=>blessingRank(c.id)<c.max&&(c.category!=='Economy'||economyEnabled())&&(!c.effects.structureHP&&!c.effects.repairDiscount&&!c.effects.waveRepair||mapId==='siege'||abyssActive()));
 const floor=abyssActive()?abyssTier:coopTrialActive()?coopTrialFloor:0,boost=Math.max(0,floor-1)*.5,weights=[40-boost,30,20,8+boost*.7,2+boost*.3];let serial=0;const rand=random||(()=>advRoll(n,23100+round*100+serial++)),out=[];
 while(out.length<5&&pool.length){const available=weights.map((w,r)=>pool.some(c=>c.rarity===r)?w:0);let roll=rand()*available.reduce((n,v)=>n+v,0),rarity=0;for(;rarity<4;rarity++){roll-=available[rarity];if(roll<0)break}const group=pool.filter(c=>c.rarity===rarity);const c=group[Math.min(group.length-1,Math.floor(rand()*group.length))]||pool[0];out.push(c.id);pool.splice(pool.indexOf(c),1)}return out
}
const blessingDiscoveryMemo=new Set();function blessingDiscovery(id){if(blessingDiscoveryMemo.has(id))return;try{const key='aetheris-blessing-codex-v1',seen=JSON.parse(localStorage.getItem(key)||'[]');if(!seen.includes(id)){seen.push(id);localStorage.setItem(key,JSON.stringify(seen))}blessingDiscoveryMemo.add(id)}catch{}}
function blessingAcquire(id){const c=blessingById[id];if(!c||blessingRank(id)>=c.max)return false;const deck=blessingDeck(true);deck.ranks[id]=blessingRank(id)+1;blessingCache={};const scale=blessingRankScale[deck.ranks[id]]-blessingRankScale[deck.ranks[id]-1];if(c.effects.instantGold)blessingCredit(Math.round(c.effects.instantGold*scale));if(c.effects.instantLife&&!unlimitedLives())lives+=Math.max(1,Math.round(c.effects.instantLife*scale));blessingDiscovery(id);if(c.effects.structureHP)for(const t of grid)if(t?.structureMax){const old={...t};initStructureHP(t,old)}return true}
let blessingLocalSelection=[],blessingDraftSignature='';
function blessingDraftCreate(n,pact=false){
 const deck=blessingDeck(true);
 const makePacts=()=>{const seen=new Set(),cards=[];for(let i=0;i<10&&cards.length<5;i++)for(const card of abyssPactDraft()){const sig=JSON.stringify(card.map(a=>[a.stat,a.value]).sort());if(seen.has(sig))continue;seen.add(sig);cards.push(card.map(a=>({...a,value:a.stat==='life'?Math.sign(a.value)*Math.max(1,Math.round(Math.abs(a.value)*.65)):a.value*.65})));if(cards.length>=5)break}return cards};
 const draft={n,round:0,pact,choices:pact?makePacts():blessingCardDraw(n),votes:{}};
 if(!draft.choices.length){pendingBlessing=false;offerNextBlessing();return}
 deck.draft=draft;pendingBlessing=true;blessingLocalSelection=[];blessingDraftSignature='';blessingRenderDraft();hud();if(coopActive())mpBroadcast(true)
}
function blessingDraftNeed(d){return Math.min(1,d.choices.length)}
function blessingDraftValidate(d,ids){return Array.isArray(ids)&&ids.length===blessingDraftNeed(d)&&new Set(ids).size===ids.length&&ids.every(i=>Number.isInteger(i)&&i>=0&&i<d.choices.length)}
function blessingDraftCleanVotes(d){d.votes??={};for(const slot of Object.keys(d.votes))if(!blessingDraftValidate(d,d.votes[slot]))delete d.votes[slot]}
function blessingDraftVote(slot,ids,n,round){
 const d=blessingDeck()?.draft;if(mpGuest()||!pendingBlessing||!d||d.n!==n||d.round!==round||!blessingDraftValidate(d,ids))return false;
 if(coopActive()&&!coopPlayer(slot)?.connected)return false;
 blessingDraftCleanVotes(d);d.votes[slot]=ids.slice();
 if(!coopActive()||coop.players.filter(p=>p.connected).every(p=>d.votes[p.slot]))blessingResolveDraft();
 else{blessingRenderDraft();mpBroadcast(true)}return true
}
function blessingResolveDraft(){
 const deck=blessingDeck(),d=deck?.draft;if(mpGuest()||!d)return false;blessingDraftCleanVotes(d);if(!d.votes[coopActive()?coop.slot:0])return false;
 const totals=d.choices.map((_,i)=>Object.values(d.votes).filter(v=>v.includes(i)).length),host=d.votes[coopActive()?coop.slot:0];
 const picks=totals.map((v,i)=>({v,i})).sort((a,b)=>b.v-a.v||Number(host.includes(b.i))-Number(host.includes(a.i))||a.i-b.i).slice(0,blessingDraftNeed(d));
 const names=[];for(const {i} of picks){if(d.pact){abyssPactApply(d.choices[i],d.n);names.push('Abyssal Pact')}else{const id=d.choices[i];if(blessingAcquire(id))names.push(blessingById[id].name)}}
 delete deck.draft;pendingBlessing=false;blessingLocalSelection=[];blessingDraftSignature='';$('blessingDialog').close();recalcSupport();hud();say(names.join(' + ')+' acquired');offerNextBlessing();if(coopActive())mpBroadcast(true);return true
}
function blessingReroll(){
 const deck=blessingDeck(),d=deck?.draft;if(mpGuest()||!d||d.pact||d.round||deck.rerolls<=0)return false;blessingDraftCleanVotes(d);if(Object.keys(d.votes).length)return false;
 deck.rerolls--;d.round++;d.choices=blessingCardDraw(d.n,d.round);blessingLocalSelection=[];blessingDraftSignature='';blessingRenderDraft();if(coopActive())mpBroadcast(true);return true
}
const blessingPreviewPctKeys=new Set(['crit','critDamage','pierce','magicPierce','refund']);
const blessingPreviewUnitKeys=new Set(['range','auraRange','knockback']);
const blessingPreviewCountKeys=new Set(['chains','bindCount','rootCount','multi','intervention','guardian']);
const blessingPreviewFlagKeys=new Set(['judgment','frostNova','rootNova','gravity','mercy','phoenix','wrath','tempest']);
const blessingPreviewGoldKeys=new Set(['emergency','goldTouch','instantGold']);
const blessingPreviewFmt=n=>Number(n.toFixed(2)).toString();
const blessingPreviewLabels={physical:'Physical damage',magic:'Magic damage',haste:'Attack speed',crit:'Critical chance',critDamage:'Critical damage',pierce:'Physical penetration',magicPierce:'Magic penetration',buildDiscount:'Construction discount',upgradeDiscount:'Upgrade discount',wallDiscount:'Wall discount',trapDiscount:'Trap discount',instantGold:'Immediate gold',instantLife:'Immediate lives',range:'Range',auraRange:'Aura range',bankGain:'Positive interest bonus',bankGuard:'Negative interest protection',goldTouch:'Bonus gold per trigger',emergency:'Gold on first leak',ward:'Disable reduction'};
function blessingPreviewEffectText(k,v,r){const n=v*blessingRankScale[r];if(blessingPreviewFlagKeys.has(k))return 'Enabled';if(k==='instantGold')return Math.round(v*(blessingRankScale[r]-blessingRankScale[r-1]))+' G on acquisition';if(k==='instantLife')return Math.max(1,Math.round(v*(blessingRankScale[r]-blessingRankScale[r-1])))+' lives on acquisition';const capped=Math.min(blessingCaps[k]??2,n);if(blessingPreviewUnitKeys.has(k))return '+'+blessingPreviewFmt(capped)+' tiles';if(k==='stunFlat')return '+'+blessingPreviewFmt(capped)+' seconds';if(blessingPreviewCountKeys.has(k))return '+'+Math.floor(capped);if(blessingPreviewGoldKeys.has(k))return Math.round(capped)+' G';return '+'+blessingPreviewFmt(capped*100)+(blessingPreviewPctKeys.has(k)?' pp':'%')}
function blessingPreviewRankOf(c,r){return Math.min(c.max,Math.max(1,Number(r)||1))}
function blessingPreviewLabelKey(k){return blessingPreviewLabels[k]||k.replace(/([A-Z])/g,' $1').replace(/^./,c=>c.toUpperCase())}
function blessingPreviewCardDesc(c,r){if(r===1||c.max===1)return c.desc;const keys=Object.keys(c.effects);if(keys.length===1&&!blessingPreviewFlagKeys.has(keys[0])&&!blessingPreviewGoldKeys.has(keys[0])&&!blessingPreviewCountKeys.has(keys[0])&&keys[0]!=='instantLife'){const [k,v]=Object.entries(c.effects)[0];if(k==='stunFlat'&&c.desc.includes(blessingPreviewFmt(v)+' seconds'))return c.desc.replace(blessingPreviewFmt(v)+' seconds',blessingPreviewEffectText(k,v,r).replace(/^\+/,''));const old=blessingPreviewFmt(v*100)+'%',oldPP=blessingPreviewFmt(v*100)+' percentage points';if(blessingPreviewUnitKeys.has(k)&&c.desc.includes(blessingPreviewFmt(v)+' tiles'))return c.desc.replace(blessingPreviewFmt(v)+' tiles',blessingPreviewEffectText(k,v,r).replace(/^\+/,''));if(blessingPreviewPctKeys.has(k)&&c.desc.includes(oldPP))return c.desc.replace(oldPP,blessingPreviewEffectText(k,v,r).replace(/^\+/,'').replace(' pp',' percentage points'));if(c.desc.includes(old)&&c.desc.indexOf(old)===c.desc.lastIndexOf(old))return c.desc.replace(old,blessingPreviewEffectText(k,v,r).replace(/^\+/,''))}return c.desc}

function blessingDraftPreviewText(c,r){if(r>1&&c.effects.instantGold)return 'Gain '+blessingPreviewEffectText('instantGold',c.effects.instantGold,r).split(' G')[0]+'G immediately when selected.';if(r>1&&c.effects.instantLife)return 'Immediately gain '+blessingPreviewEffectText('instantLife',c.effects.instantLife,r).split(' lives')[0]+' life/lives.';return blessingPreviewCardDesc(c,r)}
function blessingRenderDraft(){
 const d=blessingDeck()?.draft,dialog=$('blessingDialog'),root=$('blessingChoices');if(!d||!dialog||!root)return;
 blessingDraftCleanVotes(d);
 const sig=d.n+':'+d.round+':'+JSON.stringify(d.choices),slot=coopActive()?coop.slot:0;
 if(blessingDraftSignature!==sig){blessingDraftSignature=sig;blessingLocalSelection=d.votes[slot]?.slice()||[]}
 if(d.votes[slot])blessingLocalSelection=d.votes[slot].slice();
 dialog.classList.add('blessing-draft-dialog');dialog.querySelector('h2').textContent='Wave '+d.n+' · '+(d.pact?'Abyssal Pacts':'Blessing draft');
 dialog.querySelector('p').textContent='Choose '+blessingDraftNeed(d)+' of '+d.choices.length+' cards'+(coopActive()?' · Team vote':'')+(abyssCurses.wave&&!abyssPactActive()?' · '+abyssCurseText():'');
 root.replaceChildren();const gridEl=document.createElement('div');gridEl.className='blessing-card-grid';root.append(gridEl);
 const node=(tag,text,cls)=>{const el=document.createElement(tag);el.textContent=text;if(cls)el.className=cls;return el};
 const voted=!!d.votes[slot];
 d.choices.forEach((choice,i)=>{
  const c=d.pact?null:blessingById[choice];if(!d.pact&&!c)return;
  const b=node('button','','blessing-card');b.type='button';const rank=c?blessingRank(c.id):0,rarity=c?c.rarity:choice.filter(a=>!a.positive).length+2;b.style.setProperty('--blessing-color',blessingColors[rarity]);b.setAttribute('aria-pressed',String(blessingLocalSelection.includes(i)));b.disabled=voted;
  const artName=d.pact?'pact':({Offensive:'offensive',Elemental:'elemental',Construction:'construction',Economy:'economy',Defensive:'defensive',Tower:'tower',Divine:'pact'})[c.category];
  const url='assets/blessing-cards/'+artName+'.webp';b.setAttribute('data-rarity',String(rarity));
  const art=node('img','','blessing-art');art.src=url;art.alt='';b.append(art);
  if(rarity){const tint=node('img','','blessing-frame-tint');tint.src=url;tint.alt='';b.append(tint)}
  if(rarity===3)b.append(node('span','','blessing-foil'));
  const copy=node('div','','blessing-card-copy');
  copy.append(node('small',d.pact?['Blessed','Twisted','Damned'][rarity-2]+' Pact':blessingRarities[rarity]+' · '+(c.category==='Tower'?'Tower Specialization':c.category),'blessing-card-rarity'),node('strong',d.pact?'Abyssal Pact':c.name));
  if(d.pact){const desc=node('div','','blessing-card-desc');for(const a of choice)desc.append(node('div',abyssPactLabel(a),a.positive?'pact-positive':'pact-negative'));copy.append(desc,node('small','+'+(rarity-2)*15+'% shard bonus','blessing-card-rank'))}
  else{const next=Math.min(c.max,rank+1),desc=blessingDraftPreviewText(c,next),rr=node('div','','blessing-card-rank');copy.append(node('span',desc,'blessing-card-desc'));rr.append(node('span',c.max===1?'RANK I · UNIQUE':'RANK '+['','I','II','III'][next]+(rank&&desc===c.desc?' · ×'+blessingRankScale[next]:'')));if(c.max>1){const gems=node('span','','rank-diamonds');gems.setAttribute('data-rank',String(next));gems.setAttribute('aria-hidden','true');for(let n=1;n<=3;n++)gems.append(node('span','','rank-gem'+(n<=next?' is-filled':'')));rr.append(gems)}copy.append(rr);if(c.category==='Divine')copy.append(node('small','Artwork placeholder','blessing-card-rarity'))}
  if(coopActive())copy.append(node('small',Object.values(d.votes).filter(v=>v.includes(i)).length+' vote(s)','blessing-card-rank'));
  b.append(copy);
  if(blessingLocalSelection.includes(i))b.append(node('span','✓','blessing-selected-mark'));
  b.onclick=()=>{if(voted)return;const j=blessingLocalSelection.indexOf(i);if(j>=0)blessingLocalSelection.splice(j,1);else blessingLocalSelection=[i];blessingRenderDraft()};gridEl.append(b)
 });
 const actions=node('div','','blessing-card-actions'),confirm=node('button',voted?'Vote submitted':'Confirm '+blessingLocalSelection.length+' / '+blessingDraftNeed(d),'action primary');confirm.disabled=voted||blessingLocalSelection.length!==blessingDraftNeed(d);
 confirm.onclick=()=>{const ids=blessingLocalSelection.slice();if(mpGuest()){confirm.disabled=true;mpSend(mp.conn,{type:'coop-blessing-vote',n:d.n,round:d.round,ids})}else blessingDraftVote(slot,ids,d.n,d.round)};actions.append(confirm);
 if(!mpGuest()&&!d.pact&&!d.round&&!voted&&!Object.keys(d.votes).length&&blessingDeck().rerolls>0){const b=node('button','Reroll · '+blessingDeck().rerolls+' left','action');b.onclick=blessingReroll;actions.append(b)}
 if(coopActive()&&!mpGuest()&&voted){const b=node('button','Resolve team vote now','action');b.onclick=blessingResolveDraft;actions.append(b)}
 root.append(actions);
 root.append(blessingCodexNode());
 if(!dialog.open)dialog.showModal()
}
function blessingSyncGuest(){
 if(!mpGuest())return;
 const d=blessingDeck()?.draft;if(d&&pendingBlessing){const sig=JSON.stringify([d,blessingDeck().rerolls]);if(sig!==blessingGuestSignature){blessingGuestSignature=sig;blessingRenderDraft()}}
 else if(blessingGuestSignature){blessingGuestSignature='';blessingDraftSignature='';blessingLocalSelection=[];const el=$('blessingDialog');if(el.open)el.close()}
 const ranks=blessingDeck()?.ranks||{};for(const id of Object.keys(ranks))if(blessingById[id])blessingDiscovery(id)
}
let blessingGuestSignature='';
function blessingActiveRows(){const d=blessingDeck();return Object.keys(d?.ranks||{}).filter(id=>blessingById[id]).map(id=>({name:blessingById[id].name,desc:blessingById[id].desc,rank:blessingRank(id),rarity:blessingById[id].rarity}))}

function blessingCodexNode(){const codex=document.createElement('details'),summary=document.createElement('summary');codex.className='blessing-codex';summary.textContent='Blessing Codex';codex.append(summary);summary.onclick=()=>{if(codex.children.length>1)return;let found=[];try{found=JSON.parse(localStorage.getItem('aetheris-blessing-codex-v1')||'[]')}catch{}const count=document.createElement('p');count.textContent=found.length+' / '+blessingCards.length+' discovered';codex.append(count);for(const c of blessingCards){const line=document.createElement('div');line.textContent=found.includes(c.id)?c.name+' · '+c.desc:'Undiscovered '+c.category+' card';codex.append(line)}};return codex}
