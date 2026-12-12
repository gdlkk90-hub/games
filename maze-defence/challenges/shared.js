// Fixed challenge rules. Every challenge uses an ordinary campaign with a locked ruleset.
const challengeBase={map:'frontier',difficulty:'normal',enemy:100,hp:100,gold:100,waves:25,category:'Combat',adv:{},rule:''};
const challengeSpec=(name,description,opts={})=>({...challengeBase,name,description,...opts});
