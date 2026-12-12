// strategy challenge definitions.
const strategyChallenges={
 onelife:challengeSpec('One Life to Live','Only one life. Survive all 50 waves.',{category:'Strategy',waves:50,adv:{lives:'1'}}),
 depression:challengeSpec('The Great Depression','50% starting gold, 60% kill rewards and no passive income.',{category:'Strategy',adv:{startGold:50,killGold:60,incomeGold:0,economy:false}}),
 fortress:challengeSpec('The Last Fortress','Defend the Citadel with at most 20 structures.',{category:'Strategy',map:'citadel',adv:{towerLimit:'20'},gold:160}),
 nochances:challengeSpec('No Second Chances','No upgrades, selling or undo.',{category:'Strategy',rule:'nochances',gold:140}),
 clock:challengeSpec('Against the Clock','After you start wave 1, the next wave launches every 30 seconds, even if enemies remain.',{category:'Strategy',rule:'clock',adv:{divine:false},gold:140}),
 maze:challengeSpec('The Maze Master','Up to 8 offensive towers at a time. Walls cost half price.',{category:'Strategy',rule:'maze',adv:{flying:false}}),
 finalstand:challengeSpec('The Final Stand','Build and upgrade before wave 1. No construction, selling or upgrades after that.',{category:'Strategy',rule:'finalstand',adv:{startGold:500,divine:false},enemy:60,hp:60})
};
