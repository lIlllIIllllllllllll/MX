const groups=[
 ['일상','평온','행복','편안','활기','기대','뿌듯','자신감','안도'],
 ['교감','설렘','사랑','장난','감동','부끄럼','그리움','질투','외로움'],
 ['몰입','집중','영감','호기심','놀람','혼란','멍함','지루함','의욕'],
 ['불편','슬픔','분노','긴장','불안','두려움','짜증','당황','서운함'],
 ['컨디션','피곤','졸림','배고픔','아픔','추위','더위','불쾌','포만']
];
const colors='acdccc ffd476 a4dfcf ffa265 ffa8b9 ebc371 f4ac69 9fdfd8 ffadc0 ff879a f9ba75 f5a5bc f2a2ab d1b6ec bdd87b 9db7df a2baff 90dce8 a9e4c2 ffd789 bab3ea c4cfe0 b9bacc ebb570 8ebbf6 ff8679 e8b082 c5abe2 ac9dd8 ff9c68 fea899 a8bce7 bbaece adc8e7 f9b474 a4cf9a a5daff ff8e65 a9cc75 f5c784'.split(' ');
export const labels=groups.flatMap(g=>g.slice(1));
export const tint=id=>'#'+(colors[id]||colors[0]);
const scores=[55,80,72,78,74,79,76,68,80,86,78,75,47,46,38,30,66,78,65,55,42,47,39,70,30,25,38,30,24,31,37,33,35,40,35,22,39,38,30,68];
export const levelName=(id,level)=>['','살짝 ','꽤 ','아주 '][level]+labels[id];
export const points=(id,level)=>Math.max(0,Math.min(100,Math.round(50+(scores[id]-50)*[0,.65,1,1.45][level])));
export function emotion(p){
    if(labels.includes(p.emotion))return labels.indexOf(p.emotion);
    const f=String(p.feel||'').toLowerCase();
    const id=labels.findIndex((n,i)=>f.includes(n)||new RegExp(['neutral|calm','happy|smil|joy|pleas','relax','energet','excite','proud','confiden','reliev','flirt|blush','love|heart','play|laugh','touched','shy','miss','jeal','lonely','focus','inspir','curious','surpris|shock','confus','daz','bore','motiv','sad|cry','angry|rage','tense','anxious|worr','fear|scared','annoy|irrit','embarr','hurt','tired','sleep','hungr','sick','cold','hot','disgust','full'][i]).test(f));
    return id<0?(p.mood<40?24:p.mood>70?1:0):id;
}
export function face(id,level=1){
    const happy=scores[id]>=65, angry=[25,29,14].includes(id), closed=[2,7,10,32,33,39].includes(id);
    const eyes=closed?'M5 9h3m4 0h3':angry?'M4 6h2v1h2v3H6V8H4zM16 6h-2v1h-2v3h2V8h2z':'M5 7h2v3H5zM13 7h2v3h-2z';
    const smile=happy?(level===3?'M7 12h6v3h-1v1H8v-1H7Z':'M7 12v1h1v1h4v-1h1v-1'):scores[id]<45?'M7 15v-1h1v-1h4v1h1v1':[19,20,18].includes(id)?'M9 12h2v3H9Z':'M8 13h4';
    const marks=['M15 2h2V0h1v2h2v1h-2v2h-1V3h-2Z','M14 1h2v1h1V1h2v3h-1v1h-2V4h-2Z','M15 0h4v3h-2v2h-1V2h2V1h-3Z','M4 10v3H2v-2h1v-1Z','M14 1h5v1h-1v1h-1v1h2v1h-5V4h1V3h1V2h-2Z'];
    return '<svg aria-hidden="true" viewBox="0 0 20 20" width="24" height="24" shape-rendering="crispEdges"><path stroke="#594457" fill="#'+colors[id]+'" d="M6 2h8v1h2v2h2v3h1v6h-2v2h-2v2H5v-2H3v-2H1V8h1V5h2V3h2Z"/><path fill="#ffffff88" d="M5 4h6v1H5z"/><path fill="#ed766d" d="M3 11h4v1H3zm10 0h4v1h-4z"/><path fill="#49374b" stroke="#49374b" d="'+eyes+'"/><path stroke="#49374b" fill="'+(level===3&&happy?'#8c4456':'none')+'" d="'+smile+'"/><path fill="'+['#ffec7e','#ee4669','#674796','#397fe3','#765694'][Math.floor(id/8)]+'" d="'+marks[Math.floor(id/8)]+'"/>'+([25,29].includes(id)?'<path stroke="#b93445" d="M2 0v5M0 2h5"/>':'')+'</svg>';
}
export function picker(v){
    const i=labels.indexOf(v.emotion),l=v.intensity||1;
    const active=Math.max(0,Math.floor(i/8));
    return '<div class=groups60>'+groups.map(([n],g)=>'<button type=button data-act="group60:'+g+'" aria-pressed="'+(g===active)+'">'+n+'</button>').join('')+'</div><div class="grid60" data-choice="'+i+'" data-level="'+l+'">'+groups.map(([name,...items],g)=>'<section '+(g===active?'':'hidden')+'>'+items.map((n,j)=>{const k=g*8+j;return '<button type="button" data-act="emo60:'+k+'" aria-pressed="'+(i===k)+'">'+face(k,k===i?l:1)+n+'</button>'}).join('')+'</section>').join('')+'</div><div class=power60 aria-live=polite>'+(i<0?'같은 표정을 다시 누르면 더 강해져요':levelName(i,l)+'　'+'◆'.repeat(l))+'</div>';
}
