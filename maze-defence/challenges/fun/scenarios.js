// Experimental, playful challenges, separate from the existing Chaos category.
const funChallenges={
 rapidfire:challengeSpec('Machine Gun Madness','300% attack speed, 60% tower damage, 200% enemies.',{category:'Fun',enemy:200,gold:140,adv:{towerSpeed:300,towerDamage:60}}),
 giants:challengeSpec('Tiny Army, Giant Problems','Only 20% enemy count, but 500% mob HP.',{category:'Fun',enemy:20,hp:500,gold:140}),
 cannonparty:challengeSpec('Cannon Party','Only cannon offensive towers. No flying enemies. Extra starting gold.',{category:'Fun',rule:'cannononly',adv:{flying:false,startGold:200}}),
 trapfest:challengeSpec('It’s a Trap!','Only single-use traps for damage. Walls and support allowed. No flying enemies or bosses.',{category:'Fun',rule:'traponly',enemy:60,gold:200,adv:{flying:false,bosses:false,buildPrice:40,waveGold:200}}),
 bargain:challengeSpec('Black Friday','All construction and upgrades cost just 20%. 300% enemies attack from all four sides.',{category:'Fun',map:'citadel',enemy:300,adv:{buildPrice:20}}),
 longshot:challengeSpec('Long Shot','Double tower range, half attack speed and 150% enemy count.',{category:'Fun',enemy:150,adv:{towerRange:200,towerSpeed:50}})
};
