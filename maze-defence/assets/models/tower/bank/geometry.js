// Shared stone bank geometry. Each tier registers its own configuration.
function buildBankGeometry({box,rod,gem,face},tier,branch){
  const h=18+tier*5,roof=tier===3?(branch?'#627b66':'#b28b43'):'#52696a',stoneBank='#b6b19f';
  box(0,0,0,43,43,3,'#626961');box(0,0,3,39,39,3,stoneBank);
  box(0,3,6,29,28,h,stoneBank);
  box(0,-15,6,33,9,2,'#d4cbb1');box(0,-15,8,29,7,2,stoneBank);
  box(0,-11.2,9,11,2,14,'#393d38');box(0,-12.4,10,7,.8,12,'#92774e');
  rod([0,-13.1,16],[0,-13.8,16],3.2,'#d7b364',10);box(0,-14,16,4,.6,1,'#715133');
  for(const x of (tier===1?[-12,12]:[-13,-8,8,13])){box(x,-14,8,5,5,2,'#d9cdb5');rod([x,-14,10],[x,-14,6+h],1.75,stoneBank,8);box(x,-14,4+h,4.8,4.8,2,'#d9cdb5')}
  for(const x of [-1,1])for(const y of [0,10]){box(x*14.6,y,12,.6,5,8,'#46504e');box(x*15,y,11,.9,6,1.5,'#d4cbb1')}
  box(0,0,6+h,36,36,3,'#d4cbb1');
  const z=9+h,A=[-19,-19,z],B=[19,-19,z],C=[19,19,z],D=[-19,19,z],E=[0,-19,z+9],F=[0,19,z+9];
  face([A,B,E],stoneBank);face([C,D,F],stoneBank);face([B,C,F,E],roof);face([D,A,E,F],roof);
  rod([0,-19.1,z+3],[0,-20,z+3],3.1,'#e5bb60',10);
  if(tier===3){box(0,0,z+9,7,7,2,'#d5b77b');gem(0,0,z+11,3.5,5,branch?'#adc78a':'#f1cd73')}
}
