registerMap('frontier',21,n=>edgeKeepLayout(n,battleDirection('N'),1));
function triadLayout(n,baseDirection){
 const m=edgeKeepLayout(n,baseDirection,3);
 // Use precisely the same border tile and outward-facing placement as the regular keep.
 return {...m,bastion:true,objectiveTile:m.keepTile,objective:'THE BASTION',shortObjective:'BASTION',keepLabel:'THE BASTION',description:n+' × '+n+' battlefield. Three armies converge on the '+baseDirectionName(baseDirection)+' edge Bastion.',hint:'Protect the Bastion at the '+baseDirectionName(baseDirection)+' keep location. All three routes must remain open.'};
}
function baseDirectionName(d){return {N:'north',E:'east',S:'south',W:'west'}[d]}
registerMap('triad',31,n=>triadLayout(n,battleDirection('N')));
