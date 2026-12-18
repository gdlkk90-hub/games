// Shared gambling hall geometry. Each tier registers its own configuration.
function buildCasinoGeometry({box,rod,gem,prism},tier,branch){
  const h=19+tier*5,roof=branch?'#8a536c':'#5e456f',trimGold='#d7b96b';
  box(0,0,0,43,43,3,'#56545c');box(0,0,3,39,39,3,'#b6a7a2');box(0,2,6,32,30,h,'#877b83');
  for(const x of [-12,12]){box(x,-14,6,5,5,h,'#c6b7b3');box(x,-15,h+4,6,6,2,trimGold)}
  box(0,-14,6,10,3,15,'#302331');box(0,-16,17,14,5,3,trimGold);
  for(const x of [-1,1])for(const y of [-7,6]){box(x*16.2,y,12,.8,5,8,'#d8b36f');box(x*16.7,y,13,.8,3,6,'#554463')}
  box(0,0,h+6,38,37,3,trimGold);prism(0,0,h+9,[[24,24,0],[20,20,3],[8,8,11]],roof,4);box(0,0,h+20,10,10,2,trimGold);
  gem(0,0,h+22,tier===3?5:3,tier===3?9:6,'#c5a0eb');rod([0,-18,h],[0,-20,h],5.5,trimGold,8);rod([0,-20,h],[0,-20.5,h],3.8,'#73528e',8);
  if(tier===3)for(const x of [-13,13]){box(x,7,h+9,6,6,2,trimGold);gem(x,7,h+11,3,5,branch?'#e0aacc':'#e8bf72')}
}
