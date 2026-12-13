// Hand-authored vector engravings. Each family and named power has a different glyph.
const abyssGlyphs={
 arrow:'M32 12V49M21 24L32 12 43 24M24 38L32 46 40 38M17 30L12 36 17 42M47 30L52 36 47 42',
 cannon:'M16 39L27 15 47 23 36 47ZM18 48H46M23 53H41M36 19L45 8M45 15L53 13',
 flame:'M33 11Q19 27 24 33Q12 28 17 42Q22 55 35 53Q52 48 47 34Q43 39 39 32Q45 22 33 11ZM32 34Q20 47 32 50Q43 45 32 34',
 flamejet:'M11 31L28 24V40ZM29 24Q40 9 54 14Q47 22 36 27Q53 26 56 33Q44 39 36 34Q45 46 52 50Q36 53 29 40',
 ice:'M32 11V53M14 21L50 43M14 43L50 21M25 16L32 23 39 16M25 48L32 41 39 48M15 30L23 27 22 18M42 18L41 27 49 30M15 34L23 37 22 46M42 46L41 37 49 34',
 poison:'M32 13Q46 30 46 39A14 14 0 1 1 18 39Q18 30 32 13ZM25 37L29 41M39 37L35 41M29 47H35',
 shock:'M36 10L16 35H29L26 54 49 26H35ZM10 18L17 23M49 42L56 47',
 antiair:'M32 12L44 35 32 29 20 35ZM32 29V51M13 23L18 17 23 23M41 23L46 17 51 23M18 45L32 54 46 45',
 blade:'M19 49L43 15 49 11 48 21 25 53ZM16 39L31 50M13 50L20 56M17 15L26 22M14 21L21 28',
 burning:'M32 13V6M32 58V51M13 32H6M58 32H51M18 18L13 13M46 46L51 51M18 46L13 51M46 18L51 13M32 20Q46 33 32 44Q18 33 32 20',
 shackle:'M15 21L24 12 36 24 27 33ZM37 31L46 22 58 34 49 43ZM25 29L39 35M11 42L20 51 33 38',
 proc_echo:'M16 50L46 14M24 50L54 14M10 42L40 6M39 14H46V22M47 14H54V22',
 proc_ricochet:'M9 32Q32 6 55 32Q32 58 9 32ZM32 21A11 11 0 1 1 31.9 21M32 15L42 32 32 49 22 32Z',
 proc_shell:'M17 43L29 14 46 22 36 50ZM32 14L40 6M47 12L53 7M49 25L58 24M15 48L9 54',
 proc_quake:'M10 48L23 17 33 36 42 11 54 48ZM7 54L22 49 29 57 38 48 57 54M31 36L26 48',
 proc_embers:'M17 46Q6 30 20 15Q15 32 29 39Q24 48 17 46ZM42 49Q27 33 43 9Q40 29 53 36Q54 46 42 49',
 proc_combust:'M32 7L36 24 49 13 43 29 58 32 43 36 49 51 36 42 32 58 27 42 13 51 21 36 6 32 21 28 13 13 27 24Z',
 proc_wildfire:'M32 9L42 23 55 32 42 41 32 55 22 41 9 32 22 23ZM32 19Q16 34 32 45Q48 34 32 19',
 proc_dragon:'M10 22L31 10 48 17 55 28 40 24 32 31 49 35 56 46 34 42 21 53 24 35 10 30ZM30 17L34 20',
 proc_prison:'M16 12V52M48 12V52M10 17H54M10 47H54M24 20V44M40 20V44M32 13V51',
 proc_winter:'M32 8L54 21V43L32 56 10 43V21ZM32 16V48M18 24L46 40M18 40L46 24M25 32L32 25 39 32 32 39Z',
 proc_bloom:'M32 10Q49 10 43 25Q60 30 45 42Q45 58 32 49Q18 58 19 42Q4 30 21 25Q15 10 32 10ZM32 24A8 8 0 1 1 31.9 24',
 proc_plague:'M32 10Q50 10 50 31Q50 43 43 44V53H21V44Q14 43 14 31Q14 10 32 10ZM22 29L27 35 22 39M42 29L37 35 42 39M32 37V45M26 48V53M38 48V53',
 proc_fork:'M31 8V24L12 43M31 24L32 54M31 24L52 43M12 32V43H23M41 43H52V32',
 proc_storm:'M13 29Q8 13 22 16Q28 3 39 15Q52 10 54 26H11M22 31L15 44H24L20 56M40 31L33 44H42L38 56',
 proc_flak:'M9 48L32 13 55 48M17 48L32 35 47 48M32 7V14M12 18L18 24M52 18L46 24M32 51V58',
 proc_starfall:'M36 9L39 22 53 24 42 33 45 47 32 40 20 47 22 33 11 24 25 22 28 9ZM10 50L22 38M42 54L51 44',
 proc_reaper:'M17 54L39 14Q23 9 12 24Q36 18 43 11Q54 26 45 35M10 50L23 57',
 proc_bloodmoon:'M42 10Q15 7 12 32Q12 54 42 54Q25 44 25 32Q25 19 42 10ZM27 48L52 16M47 15H54V23',
 proc_cinder:'M32 8V18M32 46V56M8 32H18M46 32H56M15 15L22 22M42 42L49 49M15 49L22 42M42 22L49 15M32 23L41 32 32 41 23 32Z',
 proc_sun:'M32 8V18M32 46V56M8 32H18M46 32H56M15 15L22 22M42 42L49 49M15 49L22 42M42 22L49 15M32 18A14 14 0 1 1 31.9 18M27 23L37 41M37 23L27 41',
 proc_bindshock:'M12 16L21 7 32 18 23 27ZM42 37L51 28 61 39 52 48ZM37 15L22 36H34L30 54 49 29H37',
 proc_oblivion:'M32 6L54 18V46L32 58 10 46V18ZM20 22L28 14 40 26 32 34ZM32 34L40 26 52 38 44 46ZM17 45L26 54M38 10L47 19'
};
const abyssRuneFrames=[
 'M32 5L53 18 57 42 32 59 7 42 11 18Z',
 'M32 4L53 12 60 32 53 52 32 60 11 52 4 32 11 12Z',
 'M32 3L57 13 58 45 32 61 6 45 7 13Z',
 'M32 2L41 9 55 8 55 22 62 32 55 42 55 56 41 55 32 62 23 55 9 56 9 42 2 32 9 22 9 8 23 9Z',
 'M32 1L43 10 58 8 55 23 63 32 55 41 58 56 43 54 32 63 21 54 6 56 9 41 1 32 9 23 6 8 21 10Z'
];
let abyssArtSerial=0;
function abyssRuneSVG(family,rarity){
 const i=Math.max(0,abyssRarities.indexOf(rarity)),c=abyssColors[i],g=abyssGlyphs[i>=3?abyssRunePowers[family]?.[i-3]?.[1]:family]||abyssGlyphs.arrow,frame=abyssRuneFrames[i],uid='rune'+(++abyssArtSerial);
 return '<svg viewBox="-4 -4 72 72" aria-hidden="true" class="abyss-rune-svg"><defs><linearGradient id="'+uid+'m" x2=".9" y2="1"><stop stop-color="#fff4dc"/><stop offset=".23" stop-color="'+c+'"/><stop offset=".5" stop-color="#30283a"/><stop offset=".72" stop-color="'+c+'"/><stop offset="1" stop-color="#141019"/></linearGradient><radialGradient id="'+uid+'s" cx=".35" cy=".24" r=".9"><stop stop-color="'+c+'" stop-opacity=".65"/><stop offset=".5" stop-color="#302b40"/><stop offset="1" stop-color="#0d0b14"/></radialGradient></defs><path d="'+frame+'" transform="translate(0 2)" fill="#08070b" stroke="#09080e" stroke-width="3"/><path d="'+frame+'" fill="url(#'+uid+'m)" stroke="'+c+'" stroke-width=".8"/><path d="'+frame+'" transform="translate(3.8 3.8) scale(.88)" fill="#0d0b12" stroke="#0d0b12" stroke-width="1.4"/><path d="'+frame+'" transform="translate(5.4 5.4) scale(.83)" fill="url(#'+uid+'s)" stroke="'+c+'" stroke-width=".6"/><path d="M32 7L52 19 31 25 12 19ZM12 19L31 25 18 48 8 40ZM52 19L56 40 46 49 31 25Z" fill="#fff" opacity=".06"/><path d="M15 44L24 38 19 30M44 12L39 20 47 26M32 49L39 53" stroke="'+c+'" stroke-width=".65" opacity=".3" fill="none"/>'+(i>=2?'<circle cx="32" cy="32" r="22" stroke="'+c+'" stroke-dasharray="1 4" opacity=".45" fill="none"/>':'')+'<g transform="translate(5.76 5.76) scale(.82)"><path d="'+g+'" transform="translate(.6 1.3)" fill="none" stroke="#07060b" stroke-width="4.1" stroke-linecap="round" stroke-linejoin="round"/><path d="'+g+'" fill="none" stroke="'+c+'" stroke-width="5" opacity=".18" stroke-linecap="round" stroke-linejoin="round"/><path d="'+g+'" fill="none" stroke="'+c+'" stroke-width="2.6" stroke-linecap="round" stroke-linejoin="round"/><path d="'+g+'" fill="none" stroke="#fff5e6" stroke-opacity=".68" stroke-width=".7" stroke-linecap="round" stroke-linejoin="round"/></g>'+Array.from({length:i+1},(_,j)=>'<circle cx="'+(32+(j-i/2)*4)+'" cy="57" r="1.2" fill="'+c+'"/>').join('')+'</svg>';
}
function abyssRuneArt(parent,family,rarity,size=''){const e=document.createElement('span');e.className='abyss-rune-art '+size;e.innerHTML=abyssRuneSVG(family,rarity);parent.append(e);return e}
function abyssRuneTitle(family,rarity){const i=abyssRarities.indexOf(rarity);return i>=3?abyssRunePowers[family][i-3][0]:['Faint','Tempered','Runed'][i]+' '+abyssFamilies[family][0].replace(' Tower','')+' Rune'}
