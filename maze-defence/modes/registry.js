const gameModeRegistry={...campaignModes,...practiceModes,...(abyssActive()?{abyss:{label:"Abyss Runs",endless:true,fixedLives:20,fixedGold:500}}:{})};
const modeInfo=(id=gameMode)=>gameModeRegistry[id]||gameModeRegistry.campaign;
function modeWaveLimit(){if(abyssCombatActive()&&abyssVariantFinite())return abyssDungeonWaves();return modeInfo().endless||advanced.waveLimit==='Endless'?Infinity:advanced.waveLimit==='Default'?50:Number(advanced.waveLimit)}
function modeUnlimitedLives(){return !!modeInfo().unlimited||(modeInfo().fixedLives!==1&&advanced.lives==='Unlimited')}
function modeStartingLives(){if(abyssScheduled())return scheduledDungeonPreset(abyssVariant.kind).lives;if(coopTrialActive())return 20;return modeInfo().fixedLives??(advanced.lives==='Default'||advanced.lives==='Unlimited'?difficultySettings[difficulty].lives:Number(advanced.lives))}
function modeStartingGold(){if(abyssScheduled())return resourceGold(scheduledDungeonPreset(abyssVariant.kind).gold*advScale('startGold')*(1+abyssEconomy('startGold',true)));if(abyssCombatActive())return resourceGold(abyssBattleFloor().startingGold*advScale('startGold')*(1+abyssEconomy('startGold',true)));const base=modeInfo().fixedGold??resourceGold(difficultySettings[difficulty].gold*advScale('startGold'));return Math.round(base*(1+abyssEconomy('startGold',true)))}
function modeAllowsMarket(){return !modeInfo().noMarket&&!versus}
