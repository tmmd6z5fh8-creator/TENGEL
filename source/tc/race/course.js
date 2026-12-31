const raceColors=['#fffefb','#25212e','#c71927','#145ec5','#ffd12a','#098955','#ff8018','#ff82b9'];
const raceInk=n=>[0,4,6,7].includes((n-1)>>1)?'#222120':'#fff';
const between=(a,b,f)=>a+(b-a)*f, bound=x=>Math.max(0,Math.min(x,1));
const smooth=x=>{const v=bound(x);return v*v*(3-2*v)};
const coatLookup={'茶色':0,'黒':1,'白':2,'月毛':3,'ぶち柄':4};
// Race selection is by horse number (1–16), independent of the frame colour.
// The draw fixes a single path. Pausing or replaying it never rolls another result.
const matchups=[
 {id:'lead',label:'逃げ切り',nos:[3]},
 {id:'late',label:'ギリギリ差し切り',nos:[3,10]},
 {id:'nose',label:'ハナ差',nos:[5,9]},
 {id:'tie',label:'完全同着',nos:[4,11]},
 {id:'wide',label:'大外からの大逆転',nos:[3,16]},
 {id:'three',label:'3頭横並び',nos:[3,8,13]}
];
const pickOne=list=>list[Math.floor(Math.random()*list.length)];
function shuffled(list){
 const out=list.slice();
 for(let i=out.length-1;i>0;i--){
  const j=Math.floor(Math.random()*(i+1));[out[i],out[j]]=[out[j],out[i]];
 }
 return out;
}
// Two principal runners. Each row records metres ahead of the dolly at
// the break, backstretch, bend, turn exit, home stretch and final surge.
// Their actual identities, winner and last strides are resolved separately.
const paceCards=[
 ['単騎の逃げ', [2.1,3.7,4.1,4.25,4.1,3.86,3.88,3.8],[-.6,-.1,.4,.7,1.35,2.17,2.97,3.36]],
 ['好位で待機', [1.8,2.75,2.93,2.82,3.21,3.43,3.67,3.65],[.86,1.5,1.66,1.7,1.94,2.8,3.73,3.86]],
 ['中盤からの進出', [.9,1.65,1.91,2.6,3.6,3.43,3.08,3.59],[-1.5,-2.25,-.4,1.84,2.95,3.54,3.86,3.7]],
 ['ロングスパート', [.3,.7,1.22,2.63,3.15,3.8,3.85,3.68],[-1.6,-2.5,-1.9,-1,1.26,2.46,3.3,3.85]],
 ['後方一気', [1.78,2.8,3.45,3.4,3.34,3.42,3.62,3.75],[-1.94,-3.04,-3.58,-3.5,-2.53,-.48,1.95,3.25]],
 ['二段加速', [-.6,.5,2.16,2.61,2.13,2.1,3.51,3.84],[1.7,3.01,3.65,2.77,3.02,3.48,3.76,3.45]],
 ['競り返し', [2,3.57,3.46,2.18,1.8,2.32,3.14,3.87],[.05,.68,2.7,3.45,3.79,3.71,3.83,3.6]],
 ['先行争い', [1.8,3.26,3.51,3.7,3.38,3.79,3.65,3.85],[1.64,3.38,3.18,3.74,3.64,3.46,3.78,3.58]],
 ['馬群凝縮', [.32,.81,.87,.76,.65,1.55,2.97,3.61],[-.58,-.9,-.5,.28,.74,1.2,2.81,3.78]],
 ['コーナーでまくる', [1.3,2.36,2.78,2.43,2.55,3.25,3.7,3.66],[-1.86,-2.47,-1.97,.96,3.9,3.97,3.78,3.86]],
 ['追い比べ', [-1.1,-2.22,-2.4,-1.54,.82,2.3,3.3,3.64],[-.9,-1.87,-1.4,-1.84,-.2,2.09,3.45,3.75]],
 ['先頭交代', [1.85,2.92,2.55,3.76,2.34,3.7,3.45,3.84],[.48,1.33,3.64,2.38,3.63,3.31,3.76,3.57]]
];
// Rotate presentations only. Nothing stored here influences the draw,
// horses' identities or the chance of any number winning a new race.
const rotatePace=(()=>{
 let memory={};
 try{memory=JSON.parse(localStorage.getItem('tengel.tcpace')||'{}')||{}}catch{}
 return (key,n)=>{
   let deck=memory[key];
   if(!Array.isArray(deck)||deck.length>n||deck.some(i=>!Number.isInteger(i)||i<0||i>=n))deck=[];
   if(!deck.length){
     deck=shuffled(Array.from({length:n},(_,i)=>i));
     if(deck[n-1]===memory[key+'Last'])[deck[0],deck[n-1]]=[deck[n-1],deck[0]];
   }
   memory[key]=deck;
   const index=memory[key+'Last']=deck.pop();
   try{localStorage.setItem('tengel.tcpace',JSON.stringify(memory))}catch{}
   return index;
 };
})();
// Each card has two longitudinal tracks in metres relative to the moving
// camera, sampled at the same times as the ordinary race. The final point
// fixes the arrival order. Every intermediate knot affects the actual race.
const styleNames=['逃げ','先行','差し','追込'];
const styleCatalog=(()=>{
 function card(title,summary,runner,rival,turn,straight,finish,route=0){
   return {title,summary,runner,rival,turn,straight,finish,route};
 }
 // Knots (seconds): 4, 7.7, 10.9, 14.8, 18.8, 21.85, 24.28, 26.15, 27.41, 28.
 return [
 [
  card('圧倒的な逃げ','スタートから後続を突き放す大逃げ',
    [2.11,4.1,5.7,6.15,6.05,5.4,4.8,4.25,3.87,3.7],
    [1.05,.33,-1.0,-2.1,-3,-3.8,-4.7,-5.55,-6.03,-6.3],
    '後続を大きく引き離した！','先頭は独走態勢！','影も踏ませない大逃げ！',-.5),
  card('二段加速','差を詰められてから、もうひと伸び',
    [2.04,4.3,5.35,4.7,3.95,3.1,3.56,4,3.88,3.7],
    [1.27,1.35,1.2,1.28,2.53,2.92,1.2,-.68,-1.53,-1.84],
    '後続が差を詰めてきた','迫られたところで再加速！','もうひと伸びで突き放す！'),
  card('リズム逃げ','一定のリードを刻み、脚を温存する',
    [1.96,3.13,3.35,3.65,3.76,3.91,3.8,3.77,3.71,3.7],
    [.74,1.36,1.6,1.83,1.97,2.06,1.99,1.43,1.07,.96],
    'マイペースで運ぶ','余力を残して直線へ','最後まで脚色は衰えない！',-.44),
  card('競り逃げ','序盤の先頭争いを制し、カーブで離す',
    [1.89,3.32,4.12,5.15,5.6,5.2,4.58,4.1,3.82,3.7],
    [1.82,3.21,3.97,3.15,1.24,.82,1.11,1.61,2.19,2.43],
    '競り合いから一歩前へ！','コーナーで作った差を守る','追撃を振り切れるか！',.32),
  card('粘りの逃げ','猛追を受けながらハナ差で粘り込む',
    [2.09,3.81,4.43,5.01,5.28,5.16,4.83,4.46,3.98,3.7],
    [.56,.42,.02,.3,.87,1.64,2.36,3.21,3.65,3.64],
    '先頭でコーナーを駆ける','後ろから猛烈に追ってくる！','粘れ、ゴールは目前！')
 ],
 [
  card('番手抜け出し','2番手で追走し、直線の入り口で先頭へ',
    [1.09,2.4,2.64,2.87,3.5,4.54,4.33,4,3.8,3.7],
    [2.02,3.7,4.31,4.42,4.08,3.1,1.82,1.27,1,.83],
    '逃げ馬をぴたりとマーク','好位から先頭に躍り出た！','後続を引き離していく！'),
  card('早め先頭','3番手からコーナー半ばで動く',
    [.67,1.73,2.66,4.91,5.51,5.15,4.65,4.04,3.8,3.7],
    [2,3.85,4.48,4.17,3.2,2.28,2.39,2.72,2.85,2.9],
    '早くも先頭に立った！','先頭のまま直線を迎える','迫るライバルを振り切れ！',.47),
  card('好位強襲','先頭集団の直後で待ち、最後に抜ける',
    [.59,1.44,2.08,2.37,2.1,2.23,2.49,3.32,3.63,3.7],
    [2.04,3.66,4.18,4.38,4.61,4.7,4.38,3.21,2.15,1.72],
    '好位で脚をためる','前を射程に入れた','ここで一気に抜け出す！',-.55),
  card('先行押し切り','先頭に並び、長い追い比べを制する',
    [1.26,2.68,3.4,3.89,4.4,4.36,4.17,3.9,3.75,3.7],
    [1.92,3.71,4.44,4.51,4.49,4.21,4.06,3.78,3.43,3.24],
    '先頭との差が詰まる！','二頭が並んで直線へ','一歩も譲らぬ追い比べ！',.25),
  card('差し返し','一度かわされてもゴール前で奪い返す',
    [1.25,2.19,2.78,3.73,4.61,4.86,4.07,3.23,3.55,3.7],
    [2.07,3.91,4.53,4.21,3.48,3.66,4.34,4.09,3.52,3.49],
    '先頭を奪いにいく','追ってきた相手が並ぶ！','ここで差し返す！',.32)
 ],
 [
  card('直線一閃','中団で待機し、直線で一気に加速',
    [-.33,-1.19,-1.56,-1.54,-1.46,.1,2.7,3.98,3.82,3.7],
    [2.01,3.9,4.58,4.79,4.8,4.45,3.52,2.2,1.24,.91],
    '中団でチャンスをうかがう','直線で一気に加速！','鮮やかに前を捉える！'),
  card('ロングスパート','コーナーの入りから長く脚を使う',
    [-.6,-1.97,-2.44,-.85,1.36,3.06,4.33,4.22,3.87,3.7],
    [2,3.78,4.55,4.72,4.35,3.52,2.41,1.74,1.51,1.42],
    '中団からじわじわ進出！','長くいい脚を使っている！','後続を引き離していく！',.32),
  card('外からの差し','カーブで外に持ち出し、先団をかわす',
    [-.31,-1.65,-2.06,-2.72,-1.2,1.34,3.62,4.13,3.85,3.7],
    [1.95,3.55,4.25,4.36,4.86,4.75,3.47,2.95,2.25,1.96],
    '外に持ち出して進出！','外からぐんぐん伸びる！','先頭集団をかわしていく！',1.85),
  card('再加速の差し','一度勢いを緩めて、ゴール前で再加速',
    [-.21,-1.24,-1.64,-1.41,.98,2.21,1.94,2.72,3.54,3.7],
    [2.02,3.45,4.67,4.94,4.76,4.28,4.36,3.99,3.2,2.85],
    '中団から前に取り付く','ここはまだ仕掛けを待つ','もう一度、鋭く伸びる！',-.36),
  card('ハナ差の逆転','じっくり追走し、最後の一歩で届く',
    [-.54,-1.1,-1.82,-2,-1.83,-.85,.78,2.23,3.25,3.7],
    [1.9,3.56,4.36,4.41,4.66,4.95,4.8,4.21,3.87,3.65],
    'じっくりと脚をためる','前との差を詰めてきた！','ゴール寸前、届くか！')
 ],
 [
  card('最後方一気','最後方から直線で15頭を抜き去る',
    [-2.95,-7.03,-9.85,-10.55,-10.45,-5.34,.48,3.04,3.58,3.7],
    [2,3.71,4.39,4.75,4.63,4.26,3.8,2.82,1.87,1.34],
    '最後方でじっと我慢','後ろから猛烈な勢い！','まとめてかわしにかかる！',.9),
  card('大外一気','馬群の外を回って豪快に追い込む',
    [-1.95,-5.24,-7.61,-8.74,-6.22,-2.89,1.02,3.58,3.73,3.7],
    [1.9,3.42,4.69,4.95,4.83,4.74,3.61,2.18,.52,-.28],
    '後方から大外へ！','大外から一頭、勢いが違う！','大外を一気に駆け抜ける！',3.2),
  card('豪快なまくり','後方からカーブで一気に先団へ進出',
    [-2.23,-6.05,-8.71,-7.08,.51,3.59,4.41,4.1,3.88,3.7],
    [1.91,3.45,4.07,4.62,4.81,4.23,3.22,2.44,2.21,2.08],
    '後方からまくってきた！','早くも先頭を射程に！','そのまま脚を伸ばす！',2.25),
  card('二段追い込み','後方から中団へ、もう一度脚を伸ばす',
    [-1.82,-5.86,-7.93,-8.12,-3.27,-2.85,-.63,2.56,3.52,3.7],
    [2,3.87,4.5,4.38,4.63,4.51,4.09,3.65,3.32,3.2],
    '後方から中団へ進出','もう一度、脚をためる','二度目の加速で猛追！',.38),
  card('電光石火','仕掛けを遅らせ、ゴール寸前で逆転',
    [-1.8,-4.8,-7.55,-8.72,-8.54,-7.32,-3.31,.68,3.02,3.7],
    [2.1,3.97,4.33,4.59,4.38,4.6,4.18,4.06,3.91,3.61],
    '後方で末脚を温存','ここから追い込み開始！','すごい脚で迫ってくる！',1.05)
 ]
 ].map((cards,style)=>cards.map((c,index)=>Object.freeze({...c,style,index})));
})();

// 馬バトル（第4.330版）：2人の アプリで 同じ レースに なる ように、筋書きと 並びを 作る 間だけ 乱数を 種（E.seed）から 出す。
function withSeed(seed,fn){
 const real=Math.random;let s=seed>>>0;
 Math.random=()=>{s=(s+0x6D2B79F5)>>>0;let t=s;t=Math.imul(t^(t>>>15),t|1);t^=t+Math.imul(t^(t>>>7),t|61);return((t^(t>>>14))>>>0)/4294967296};
 try{return fn()}finally{Math.random=real}
}
// 2人の 馬（win＝もとの 勝ち・lose）が さいごの 先頭争いの 2頭。勝つ 馬は いつも 1着。
//   ・勝つ 馬が 1着確定（枠と 脚質が 合った）→ その 脚質の 特別な 走り方（相手の 馬が ライバル）
//   ・ふつう → 12の ペースの どれか（どちらが 前を 走るかは くじ＝見て いる 間は わからない）・ほかの 馬が 0〜2頭 いっしょに 競る。4番と 11番の 同着は なし
function duelStory(race){
 const {win,lose,sure}=race.duel;
 if(sure){const cards=styleCatalog[(win-1)>>2];return styleStory({n:win,rival:lose},cards[Math.floor(Math.random()*cards.length)])}
 const draw=shuffled(Array.from({length:16},(_,i)=>i+1)),normal=Math.floor(Math.random()*6),count=[2,2,3,2,3,4][normal];
 const extra=draw.filter(n=>n!==win&&n!==lose).slice(0,count-2),featured=[...shuffled([win,lose]),...extra];
 const leaders=[win,...shuffled([lose,...extra])],order=leaders.concat(draw.filter(n=>!leaders.includes(n)));
 const pace=Math.floor(Math.random()*paceCards.length),margin=[.052,.28,.092,.17,.064,.06][normal]*(.86+.33*Math.random()),tail=4.92+.53*Math.random();
 const gaps=order.map((n,i)=>!i?0:i>=leaders.length?tail+(i-leaders.length)*.72+Math.random()*.43:margin*(i===1?1:1+(i-1)*.78));
 return {id:'open',label:'馬バトル',featured,order,leaders,winnerCount:1,gaps,margin,outside:false,pace,normal,tempo:paceCards[pace][0],
   photo:['僅差で決着','抜け出した！','三つどもえ','競り勝った！','接戦を制す','4頭の大接戦'][normal]};
}
// もとの レース（base）と、負けて いる 方が 応援で 逆転する レース（alt：24秒までは 同じ）
function duelPlans(race){
 return withSeed(race.duel.seed,()=>{
   const base=planRace(race,duelStory(race));
   if(race.duel.sure)return {base,alt:null};
   const lose=race.duel.lose,s=base.story,order=[lose,...s.order.filter(n=>n!==lose)],leaders=order.slice(0,Math.min(4,new Set([lose,...s.leaders]).size));
   const gaps=order.map((n,i)=>{if(!i)return 0;const gap=base.entries[n-1].deficit+.135;return i>=leaders.length&&gap<4.85?4.92:gap});
   const alt=planRace(race,{...s,cheered:true,order,featured:leaders.slice(),leaders,gaps,winnerCount:1,outside:false,margin:gaps[1],photo:'応援が届いた！'},base);
   alt.story.callers=s.featured;
   return {base,alt};
 });
}
// The decision has already been made by skills.decide(). No rolls, rewards
// or unrelated regular story decks are consumed by the presentation.
function styleStory(race,card){
 const n=race.n,pair=!race.rival&&(n===4||n===11);      // race.rival：馬バトルの 相手の 馬（同着に しない）
 const options={3:[10,16,8,13,10],4:[11],5:[9],8:[3,13],9:[5],10:[3],11:[4],13:[3,8],16:[3]};
 const others=shuffled(Array.from({length:16},(_,i)=>i+1).filter(i=>i!==n));
 const choices=options[n];
 const opponent=race.rival||(choices?choices[card.index%choices.length]:others[0]);
 const order=[...(pair?[4,11]:[n,opponent]),...others.filter(i=>i!==opponent)];
 const rawMargin=3.7-card.rival[9];
 const spread=Math.max(5.55,rawMargin+1.18);
 const gaps=order.map((_,i)=>!i?0:i===1?(pair?0:rawMargin):spread+(i-2)*.71+Math.random()*.35);
 const featured=[n,opponent];
 return {special:card,id:pair?'tie':'style',label:card.title,featured,order,
   leaders:order.slice(0,2),winnerCount:pair?2:1,gaps,photo:pair?'1着同着':card.title,
   margin:gaps[1],outside:false,pace:0,normal:-1,tempo:styleNames[card.style]};
}
function styleLine(e,story,k,end){
 const card=story.special,own=card.runner,rival=card.rival;
 if(e.role===0)return own.slice();
 if(e.role===1){
   // Horse numbers 4 and 11 retain the original shared win, including when
   // a runaway leader has to share the finish with a fast-closing rival.
   if(story.winnerCount===1)return rival.slice();
   const pull=card.style===0&&card.index===4?
     [0,0,0,0,.02,.08,.13,.26,.36,1]:[0,0,0,0,.05,.26,.56,.79,.95,1];
   return rival.map((x,i)=>between(x,own[i],pull[i]));
 }
 const rhythm=Math.random()*Math.PI*2;
 const seat=(k+.5+.44*Math.sin(rhythm*2.3)+.47*Math.sin(k*1.89+.9))/14;
 const steps=[3.88,9.7,12.6,13,12.9,12.35,11,10.7,10.3,10.3];
 const settle=[0,0,0,.02,.09,.27,.57,.84,.975,1];
 return own.map((x,i)=>{
   const front=card.style===0?rival[i]:Math.max(x,rival[i]);
   const sway=(.29+Math.min(1,i*.42)*.49)*Math.sin(rhythm+.97*i);
   const width=Math.min(steps[i],Math.max(4,front+9.47));
   const trailing=front-(i?.58:.21)-width*seat+sway;
   let pack=Math.min(front-(i?.43:.12),Math.max(i?-10.05:-2.62,trailing));
   // The stalking card promises second place behind the pacesetter.
   if(card.style===1&&card.index===0&&i<=4)pack=Math.min(pack,x-.35-.12*k);
   if(card.style===1&&card.index===1&&i<=2)pack=k===0?(front+x)*.5:Math.min(pack,x-.28-.12*k);
   return between(pack,end,settle[i]);
 });
}

function raceStory(race){
 const skill=race.skills,kind=(race.n-1)>>2;
 if(skill?.guaranteed && skill.matchedStyle===kind &&
   skill.effects?.some(e=>e.won&&e.matched&&e.style===kind)){
    const cards=styleCatalog[kind];
    return styleStory(race,cards[rotatePace('fit1_'+kind,cards.length)]);
 }
 const draw=shuffled(Array.from({length:16},(_,i)=>i+1));
 const target=race.skills?.guaranteed?race.n:race.first;
 if(target){
   const at=draw.indexOf(target);
   if(at<0)throw Error('Invalid race winner');
   [draw[0],draw[at]]=[draw[at],draw[0]];
 }
 const first=draw[0];
 // Only the player's own number activates a signature finish. All sixteen
 // numbers are in every field, so looking at the roster would always match.
 const choices=matchups.filter(v=>v.nos.includes(race.n));
 const chosen=choices.length?choices[choices.length===1?0:rotatePace('three',choices.length)]:
   {id:'open',label:'直線の攻防',nos:[]};
 const {id,label}=chosen;
 const pace=rotatePace('pack',paceCards.length);
 const featured=chosen.nos.slice();
 const normal=id==='open'?rotatePace('wire',6):-1;
 if(id==='open'){
   // Do not stage a reserved pair by accident in an ordinary race.
   const count=[2,2,3,2,3,4][normal];
   const reserved=matchups.filter(v=>v.nos.length>1);
   for(const n of draw){
     if(reserved.some(v=>v.nos.includes(n)&&v.nos.every(k=>k===n||featured.includes(k))))continue;
     featured.push(n);
     if(featured.length===count)break;
   }
   // A familiar pace must not tell the player which horse will win.
   featured.splice(0,count,...shuffled(featured));
 }
 if(id==='lead')featured.push(first===3?draw[1]:first);
 const outside=!featured.includes(first);
 const tied=id==='tie';
 const leaders=draw.filter(n=>featured.includes(n));
 if(tied)leaders.splice(0,2,4,11);
 // An outsider can win while the duel still happens just behind them.
 if(outside){
   if(id==='wide'||id==='late')leaders.splice(0,2,featured[1],3);
   featured.push(first);leaders.unshift(first);
 }
 const order=leaders.concat(draw.filter(n=>!leaders.includes(n)));
 const winnerCount=tied&&!outside?2:1;
 const margin=id==='nose'?.046+Math.random()*.037:
   id==='late'?.093+Math.random()*.075:id==='lead'&&first===3?.22+Math.random()*.2:
   id==='three'?.053+Math.random()*.047:id==='open'?[.052,.28,.092,.17,.064,.06][normal]*(.86+.33*Math.random()):.068+Math.random()*.085;
 const tail=4.92+.53*Math.random();
 const gaps=order.map((n,i)=>{
   if(!i)return 0;
   if(i>=leaders.length)return tail+(i-leaders.length)*.72+Math.random()*.43;
   if(tied)return outside?margin:0;
   return margin*(i===1?1:1+(i-1)*(id==='nose'?1:.78));
 });
 const photo=tied?(outside?'2着同着':'1着同着'):outside?'ゴール前で逆転':
  id==='three'?'3頭横並び':id==='nose'?'ハナ差':
  id==='wide'?(first===16?'大外一気':'追撃を振り切る'):
  id==='lead'?(first===3?'逃げ切り':'ゴール前で逆転'):
  id==='late'?(first===10?'差し切り':'粘り勝ち'):
  ['僅差で決着','抜け出した！','三つどもえ','競り勝った！','接戦を制す','4頭の大接戦'][normal];
 return {id,label,featured,order,leaders,winnerCount,gaps,photo,margin,outside,pace,normal,tempo:paceCards[pace][0]};
}
function planRace(race,story=raceStory(race),origin=null){
 const {PI,cos,sin,atan,abs,min,max}=Math;
 const {id,featured,order,leaders,winnerCount,gaps}=story;
 const R=160/PI,own=race.duel?race.duel.lose:race.n;      // own：並びを 決める ときに 気に かける 馬（馬バトルは 2人の アプリで 同じ に なる ように、もとの 負ける 方）
 const radius=(s,b)=>s<0?[s,-R-b]:s>160?[160-s,R+b]:[(R+b)*sin(s/R),-(R+b)*cos(s/R)];
 const entries=race.horses.map(([name,color],i)=>{
  const no=i+1,position=order.indexOf(no),role=featured.indexOf(no);
  const rank=id==='tie'&&no===11?position-1:position;
  if(origin)return {...origin.entries[i],rank,role,position,deficit:gaps[position]};
  return {no,name,color,coat:coatLookup[color],lane:i-7.5,rank,role,position,phase0:Math.random(),freq:2.31+Math.random()*.17,
    deficit:gaps[position]};
 });
 const results=order.map(k=>entries[k-1]),winner=results[0],winners=results.slice(0,winnerCount);
 const outsideLane=id==='wide'?15:story.special?.route>1.4?(race.duel?race.duel.win:race.n)-1:-1;
 const hz=8,steps=(28-4)*hz,dolly=2.82;
 const atRow=q=>max(0,min(steps,q));
 const offsets=t=>entries.map(e=>lead(e,min(28,max(4,t))));
 let placeTurn,turnWeights;
 if(!origin){
 // Build a continuous velocity profile once per runner. Monotone cubic
 // interpolation cannot introduce an extra overtake between adjacent knots.
 const times=[4,7.7,10.9,14.8,18.8,21.85,24.28,26.15,27.41,28];
 const [,driver,hunter]=paceCards[story.pace];
 const pace=story.pace;
 // Field runners have individual early form as well as a finish
 // order. A midfield horse rarely trades fifteen places in two seconds.
 // Give the non-featured runners a pace band around their finishing group.
 const extras=shuffled(entries.filter(e=>e.role<0)).map((e,k,arr)=>({e,slot:e.position+(k-(arr.length-1)/2)*.50})).sort((a,b)=>a.slot-b.slot).map(o=>o.e);
 const pressure=pickOne([.74,.86,.98,1.1]),speedShift=.35*(Math.random()-.5);
 const raceSwing=Math.random()*1.25-.625;
 const distance=()=>Math.random()*2-1;
 const escape=id==='lead'||id==='late'||id==='wide';
 // Separate pace, running line, and eventual placing. Keep the outcome
 // from raceStory, including ties. A closer can sit in behind until the run home.
 const spread=pace===8?.81:pace===0||pace===4?1.09:.93+.13*Math.random();
 const lineWidth=pace===8?.51:.35+Math.random()*.12;
 const bias=-.35-Math.random()*.65;
 const fieldRoles=shuffled([0,1,2,3,4,5,0,2,1,5,4,3,2,1,3,5]);
 const fieldLines=[
   [1.25,2.23,2.46,1.81,1.2,1.19,.35],
   [-.8,-1.34,-.54,1.13,1.71,1.9,1.52],
   [.1,.46,1.92,2.35,1.82,.17,-.89],
   [-1.54,-2.47,-2.09,-1.31,-.4,.5,.53],
   [.86,1.67,.21,-.98,-1.46,.2,1.47],
   [-.35,.68,-.36,.55,1.64,2.44,1.94]
 ];
 for(const e of entries){
   const k=extras.indexOf(e),drive=e.role===0;
   const end=3.7-e.deficit;
   let line;
   if(story.special){
     line=styleLine(e,story,k,end).slice(0,-1);
   }else{
     const flash=k===0&&[2,3,5,8,10].includes(pace)&&id!=='lead';
     if(k>=0){
       line=fieldLines[fieldRoles[k]].map(v=>(v*pressure+.55*distance())*(pace===8?.43:1));
        if(id==='lead')line=line.map(v=>Math.min(v,2.75));
     }else{
       const other=story.outside&&e.no===winner.no;
       if(other){
         const outsider=pickOne([[-1.69,-2.38,-1.94,-1.23,-.65,.96,2.32,3.19],
           [1.03,2.27,2.9,1.8,.8,1.42,2.1,3.04],
           [.22,.49,.08,-.46,1.12,1.88,2.53,3.24]]);
         line=outsider.slice();
       }else if(drive){
         line=driver.slice();
         if(escape){
           const floor=id==='lead'?[2.08,3.24,3.3,3.32,3.25,3.69,3.81,3.78]:[1,1.83,2.21,2.32,3.18,3.51,3.74,3.82];
           line=line.map((v,j)=>Math.max(v,floor[j]));
         }
       }else if(e.role===1){
         line=hunter.slice();
         if(id==='wide'||id==='late'){
           const late=id==='wide'?[-1.98,-3.3,-3.7,-3.19,-2.91,-1.72,.53,2.53]:[-.97,-1.91,-1.97,-1.61,-.83,.44,1.8,2.95];
           line=line.map((v,j)=>between(late[j],v,j<6?.2:.13));
         }else if(id==='lead')line=line.map((v,j)=>Math.min(v,driver[j]*.22+2.03+j*.036));
       }else{
         line=pickOne([[-1.9,-2.03,-1.22,.31,1.3,2.58,3.15,3.64],
                      [1.52,2.8,3.03,2.6,1.56,1.99,3.31,3.61],
                      [.15,.61,2.46,3.4,3.02,3.44,3.56,3.65]]).slice();
       }
       line=line.map((v,j)=>v+(j<6?.175:j===6?.09:.043)*distance());
     }
     if(k>=0){
       // Stagger the pursuit, midfield, and trailers. Nearby horses share
       // a slipstream, but have separate kicks and no common braking point.
       const seat=(k+.1+.8*Math.random()+.25*sin(k*2.21+raceSwing*2))/extras.length;
       const target=(3.9-seat*15.4)*spread;
       const recover=between(target,end,.40);
       const slots=[.31,.80,.98,1,1,.95,.9];
       const changes=[.44,.70,.81,.92,.74,.57,.42];
       line=line.map((v,j)=>slots[j]*target+v*changes[j]+.31*distance());
       if(flash)line=[1.91,4.28,5.18,4.9,pace===10?4.36:2.94,1.65,.51];
       if(id==='lead')line=line.map((v,j)=>Math.min(v,[1.6,3.0,3.52,3.46,3.25,3.14,2.52][j]));
       line[4]=between(line[4],recover,.3);
       line[5]=between(line[5],end,.37);
       line[6]=between(line[6],end,.7);
       line.push(between(line[6],end,.7));
       line.push(between(line[7],end,.8));
     }else{
       // Let a lone pacemaker clear the chasing group, or let a late
       // challenger save ground behind it and accelerate on the run home.
       line=line.map((v,j)=>v*[1,1.35,1.52,1.50,1.39,1.20,1.03,1][j]);
       const incoming=story.outside&&e.no===winner.no;
       const late=escape&&e.role===1;
       const close=incoming?3.38:late?3.49:escape?3.79:between(line[7],3.7,.39);
       line.push(close+distance()*.03);
     }
   }
   e.first=id==='lead'&&drive?2.13:Math.max(-3.32,Math.min(id==='lead'?1.78:2.13,line[0]));
   line[0]=e.first;
   e.release=1.502+.044*Math.random()+.008*(2.13-e.first);
   e.route=distance()*.53;
   e.charging=(id==='wide'&&e.no===16)||(e.role>=0&&line[3]<-.8);
   if(story.special){e.charging=false;if(drive)e.route=0}
   line.push(end);
   const knots=story.special?times:times.map((t,j)=>t+(j===0||j===9?0:j===8?.086*distance():raceSwing*.44+speedShift+.195*distance()));
   const v=knots.map((t,i)=>i?(line[i]-line[i-1])/(t-knots[i-1]):0);
   const m=v.map((a,i)=>i>0&&i<9&&a*v[i+1]>0?2*a*v[i+1]/(a+v[i+1]):0);
   e.path={line,knots,m};
 }
 // Precompute a metre-space path for the entire group. Neighbours
 // sharing a stretch of turf must retain a clear corridor; horses several
 // lengths apart can tuck in behind the very same runner. Look ahead so a
 // change of line begins BEFORE drawing level. No contact solver in draw().

 // Stagger the files on the bend. The camera is behind and to the
 // right. Passing to that side needs more room throughout a full stride.
 // Reserve the corridor before an overtake and hold it until clear.
 const basePitch=1.04;
 const envelope=new Float64Array(256);
 for(let q=4*hz-9;q<=16*hz+9;q++){
   const p=offsets(4+q/hz);
   for(let i=0;i<16;i++)for(let j=0;j<16;j++)if(i!==j){
     const d=p[j]-p[i];
     if(abs(d)<5.25)envelope[16*i+j]=max(envelope[16*i+j],
       q>=4*hz&&q<=16*hz&&d>-.18&&d<2.96?2.75:1.12);
   }
 }
 turnWeights=envelope;
 placeTurn=atLane=>{
   // Plan the entire turn together.  Each lane is a reserved strip of turf,
   // not a spring pushing the next horse sideways every few frames.
   const relative=new Float64Array(16);
   function reserve(ratio){
     relative.fill(0);
     for(let j=1;j<16;j++){
       let limit=relative[j-1]+.32;
       for(let i=0;i<j;i++){
         const span=envelope[16*atLane[i]+atLane[j]];
         if(span)limit=max(limit,relative[i]+min(basePitch*(j-i),1.12)+(span-min(basePitch*(j-i),1.12))*ratio);
       }
       relative[j]=limit;
     }
     return Math.max(...relative);
   }
   if(reserve(1)>15.24){
     let l=0,h=1;
     for(let i=0;i<10;i++){
       const p=(l+h)*.5;
       if(reserve(p)<=15.24)l=p;else h=p;
     }
     reserve(l);
   }
   const limit=max(...relative);
   const slack=max(0,15.30-limit);
   const widthUsed=limit+min(1.45,.48*slack);
   const edge=-widthUsed*.5-min(.7,(15.45-widthUsed)*.46);
   for(let j=0;j<16;j++){
     const e=entries[atLane[j]],tracks=e.tracks=new Float64Array(steps+1),extra=e.extra=new Float64Array(steps+1);
     const rail=edge+relative[j]+(widthUsed-limit)*j/15;
     e.corridor=rail;
     let prev=0;
     for(let q=0;q<=steps;q++){
       const t=4+q/hz;
       // Adjacent horses can file in behind one another. A runner making a
       // wide move gains half a path over several seconds, not in one stride.
       const toward=outsideLane>=0?.39:.12;
       const drift=(smooth((t-11.3)/6.5)-.5)*toward*(.15+.85*j/15);
       tracks[q]=between((j-7.5)*1.04,rail+drift,smooth((t-7.18)/.68))+
        ((j-7.5)*1.04-rail-drift)*smooth((t-20.13)/.7);
       const u=bound(((t-9)*16+lead(e,t)+dolly)/160);
       if(q>0)extra[q]=extra[q-1]+PI*(u-prev)*(tracks[q-1]+tracks[q])*.5;
       prev=u;
     }
   }
 };
 } // The alternate home stretch reuses the existing pack and all turn tracks.
 function lead(e,t){
   const {line,knots,m}=e.path;
   if(t>=28)return origin?3.7-e.deficit:line[9];
   let j=0;
   while(t>knots[j+1])j++;
   const span=knots[j+1]-knots[j],u=(t-knots[j])/span;
   const a=span*m[j],b=span*m[j+1],d=line[j+1]-line[j];
   const original=line[j]+u*(a+u*(3*d-2*a-b+u*(a+b-2*d)));
   if(!origin||t<=24)return original;
   // Change only the last four seconds. Begin and end at zero extra velocity.
   const delta=3.7-e.deficit-line[9];
   return original+delta*smooth((t-24)/4);
 }
 function sample(list,t){
   const u=(t-4)*hz,i=Math.floor(u);
   if(i>=steps)return list[steps];
   const f=u-i,v=list[i],d=list[i+1]-v,a=.5*(list[i+1]-list[atRow(i-1)]),b=.5*(list[atRow(i+2)]-v);
   return v+f*(a+f*(3*d-2*a-b+f*(a+b-2*d)));
 }
 // One runner retains one identity and one inside-to-outside order
 // from the first tracking shot through the bend and the home straight.
 const view=[],lens=[],centre=[],front=[];
 for(let q=0;q<=steps;q++){
   const gaps=offsets(4+q/hz),low=min(...gaps),high=max(...gaps);
   view.push({high,px:min(97,826/max(1,high-low)),x:(low+high)*.5,gaps});
 }
 for(let q=0;q<=steps;q++){
   let x=0,z=0,h=0;
   for(let a=-8;a<=8;a++){
     const v=view[atRow(q+a)],w=(1+cos(a*PI/9))/18;
     x+=v.x*w;z+=v.px*w;h+=v.high*w;
   }
   centre.push(x);lens.push(z);front.push(between(h,3.7,smooth((4+q/hz-27.42)/.58)));
 }
 // Side tracking camera. Project a fixed body in proportion to the
 // ground distance below the horizon. Use a mildly longer lens than
 // the background to keep the far-side saddle numbers legible.
 const sideScale=48.65,sidePitch=.33;
 const horizon=1920*.21,heightMetres=20.15;
 // Only reduce the falloff on the far side of a tracking shot.
 // The two projections meet at midfield, and both slopes stay positive.
 // Keep the original ground position, nose alignment and near-side scale.
 const scaleAt=y=>{
   const projectedY=y>=1400?y:1400+(y-1400)*.18;
   return (projectedY-horizon)/heightMetres;
 };
 const ids=entries.map((_,i)=>i),band=538,top=1161;
 const framing=ids.map(()=>new Float64Array(steps+1));
 for(let q=0;q<=steps;q++){
   const t=4+q/hz,{gaps}=view[q],x=centre[q],z=lens[q];
   for(let i=0;i<16;i++){
     let space=0;
     for(let j=0;j<16;j++)space+=Math.tanh((gaps[i]-gaps[j])/1.55);
     framing[i][q]=between((gaps[i]-x)*z,space*27.5,t<10?.21:.38);
   }
 }
 const startGroup=featured.filter(n=>entries[n-1].deficit<4.7);
 const live=entries[own-1];
 const extraChance=!origin&&live.rank>0&&!(race.duel?race.duel.sure:race.playerWon);
 const finishers=startGroup.slice();
 if(extraChance&&!finishers.includes(own))finishers.push(own);
 // If a player joins a four-way finish, one original contender
 // will drop behind the photo group. Keep that lane available too.
 const drops=finishers.length>4 ? leaders[3]-1 : -1;
 function projected(i,t,gap,s){
   // Anchor the race position at the muzzle. A longer projected body
   // must not win an extra fraction of a length on the near rail.
   const ref=540+sample(framing[i],t);
   const compact=ref<270?270-100*Math.tanh((270-ref)/100):ref;
   const trackX=compact+(sideScale-s)*1.854;
   if(t<=24)return trackX;
   // The 20–28 s straight is one side-on tracking shot. Track the
   // finish line by panning only. Screen height, lens and the size of
   // every runner stay locked, including when a cheer changes the leader.
   const pan=smooth((t-24)/4);
   const aim=540-s*1.854+172*(1-smooth((t-24.65)/3.35));
   return between(trackX,aim+(gap-sample(front,t))*72,pan);
 }
 function clear(x,s){
   return x>3.1*s||x< -3.1*s?4:x>.13*s?1.78*s:.66*s;
 }
 function layout(start,end,home){
   const w=new Float64Array(256),mid=new Float64Array(16),dx=new Float64Array(16);
   const shotScale=53.5;
   for(let q=start;q<=end;q++){
     const t=4+q/hz,s=shotScale;
     for(let i=0;i<16;i++){
       dx[i]=projected(i,t,view[q].gaps[i],s);
       mid[i]+=dx[i]/(end-start+1);
     }
     for(let i=0;i<16;i++)for(let j=0;j<16;j++)if(i!==j){
       if(min(dx[i],dx[j])< -1.2*s)continue;
       const x=dx[j]-dx[i];
       const both=home&&finishers.includes(i+1)&&finishers.includes(j+1);
       const crosses=home&&extraChance&&(i===own-1||j===own-1||i===drops||j===drops)&&t>=24&&t<27.25;
       // In profile, allow extra room for the folded foreleg when
       // two muzzles are almost level, even on the far side.
       let need=abs(x)<.32*s?max(61,clear(x,s)):clear(x,s);
       if(crosses)need=max(need,107);
       if(i===own-1||j===own-1){
         if(abs(x)<s*1.45)need=max(need,85);
       }

       w[i*16+j]=max(w[i*16+j],need,both?117:abs(x)<1.45*s?51:abs(x)<2.51*s?32:abs(x)<3.05*s?13:3);
     }
   }
   return {w,mid};
 }
 // Longest paths give the necessary clearance for a candidate order.
 // Reuse fixed buffers for the three cameras and the whole planning pass.
 const lo=new Float64Array(16),hi=new Float64Array(16);
 function needed(o,w,spacing=0){
   lo[0]=0;
   for(let j=1;j<16;j++){
     let v=lo[j-1]+spacing;
     for(let i=0;i<j;i++)v=max(v,lo[i]+w[o[i]*16+o[j]]);
     lo[j]=v;
   }
   return lo[15];
 }
 function depthOrder(a,b){
   let best,score=Infinity;
   const mids=[a.mid,b.mid];
   function test(o){
     const early=needed(o,a.w),late=needed(o,b.w),width=needed(o,turnWeights,.32);
     let penalty=0;
     for(let j=0;j<16;j++){
       const k=o[j];
       const drift=abs(k-j);
       penalty+=drift*(k===own-1?14:1.12)+max(0,drift-7)**2*.51;
       if(k===own-1&&k!==outsideLane)penalty+=max(0,drift-2)**2*40;
       if(outsideLane===k)penalty+=14*(15-j);
       if(j>1){
         for(const m of mids){
           const u=m[o[j-2]]-m[o[j-1]],v=m[o[j-1]]-m[k];
           if(u*v>0&&abs(u+v)<435)penalty+=max(0,1-abs(u-v)/155)*12;
         }
       }
     }
     const f=o.indexOf(leaders[0]-1);
     penalty+=5*max(0,abs(f-o.indexOf(leaders[1]-1))-3);
     if(extraChance)penalty+=3*max(0,abs(f-o.indexOf(own-1))-4);
     const h=max(early,late);
     const value=penalty+.1*(early+late)+2*width+max(0,h-505)*2+
        12*(max(0,h-530)+max(0,early-530)+max(0,late-530))+max(0,width-15.24)*12;
     if(value<score){score=value;best=o.slice()}
   }
   test(ids);
   // Start with files staggered by pace. A second search from the
   // actual stalls helps when a crowded field would displace our runner.
   for(const key of [a.mid,b.mid,view[10*hz].gaps]){
     const rank=ids.slice().sort((a,b)=>key[b]-key[a]);
     for(let n=2;n<=9;n++)for(let dir=0;dir<2;dir++){
       const o=[];
       for(let j=0;j<n;j++)for(let i=dir?n-j-1:j;i<16;i+=n)o.push(rank[i]);
       test(o);
     }
   }
   const o=ids.slice();
   function improve(){
     for(let pass=0;pass<3;pass++){
       const before=score;
       for(const k of ids){
         const r=best.filter(i=>i!==k);
         for(let i=0;i<16;i++){
           for(let j=0;j<16;j++)o[j]=i===j?k:r[j-(j>i)];
           test(o);
         }
       }
       for(let i=0;i<15;i++)for(let j=i+1;j<16;j++){
         for(let k=0;k<16;k++)o[k]=best[k];
         o[i]=best[j];o[j]=best[i];test(o);
       }
       if(before===score||pass>=1&&score<420)break;
     }
   }
   improve();
   const saved=best,prev=score;
   if(capacity(best)>508||abs(best.indexOf(own-1)-own+1)>2){
     score=Infinity;test(ids);improve();
     if(score>prev)best=saved;
   }
   function capacity(o){return max(needed(o,a.w),needed(o,b.w))}
   return best;
 }
 function placeSide(order,w,home){
   const height=needed(order,w),path=new Float64Array(16);
   for(let j=15;j>=0;j--){
     let v=height;
     for(let i=j+1;i<16;i++)v=min(v,hi[i]-w[order[j]*16+order[i]]);
     hi[j]=v;
   }
   for(let j=0;j<16;j++){
     const a=order[j];
     let v=between(lo[j],hi[j],.4);
     v=max(lo[j],min(hi[j],between(v,height*(j+.40*sin(2*PI*entries[a].phase0))/15,.78)));
     for(let i=0;i<j;i++)v=max(v,path[order[i]]+w[order[i]*16+a]);
     path[a]=v;
   }
   const range=min(band,max(515,height));
   const far=top+(band-range)*.5;
   const span=Math.log1p(range/(far-horizon));
   for(let j=0;j<16;j++){
     const i=order[j],e=entries[i];
     const pos=path[i]/height;
     // Spend more of the vertical room on the larger, nearer horses.
     const y=between(far+range*pos,horizon+(far-horizon)*Math.exp(span*pos),.45);
     e[home?'baseHome':'baseEarly']=y;
     e[home?'sideHome':'sideEarly']=scaleAt(y);
   }
 }
 let early=origin?.early,home=origin?.home;
 if(!origin){
   const a=layout(0,4*hz,false),b=layout(16*hz,steps,true);
   early=home=depthOrder(a,b);
   placeTurn(home);
   placeSide(early,a.w,false);placeSide(home,b.w,true);
 }
 function shot(e,t){
   const i=e.no-1,early=t<12;
   const s=early?e.sideEarly:e.sideHome;
   const y=early?e.baseEarly:e.baseHome;
   const x=projected(i,t,lead(e,t),s);
   return {x,y,s};
 }

 function gate(e,t){
  // The movie dolly has a fixed position. Integrate each runner separately
  // so a powerful first jump actually gains on the lens, even at 30 Hz.
  const push=smooth((t+.42)/2.36),d=Math.max(0,t-1.53),r=smooth(d/2.65),travel=3.27*d*d;
  const camX=39.15-2.83*push+travel-r*1.6+1.69*(1-smooth((d-1.2)/1.27));
  const camY=3.86-.53*push+4.76*r,f=1080*1.748*(1+.06*r);
  const h=1920*(.614+.012*push+.031*r)-camY*f/(camX-travel+1.82*r);
  const dt=Math.max(0,t-e.release),dur=4-e.release;
  const drive=v=>16.45*(v-.965*(1-Math.exp(-v/.965)));
  const dist=drive(dt)+(26.02+e.first-drive(dur))*smooth(dt/dur);
  const depth=camX+1.82-dist,scale=f/depth;
  // Blend away the camera dolly, preserving only the depth difference
  // between stalls as the horses leave them.
  const baseline=f/(camX+1.82-travel);
  const s=between(scale,sideScale,smooth((t-.32)/1.1))*(1+.075*Math.tanh((scale/baseline-1)*9));
  const offset=e.lane*between(1.225,.93,smooth((d-.48)/1.99));
  const run=smooth(dt/.205);
  // Short steps at the break, full stride by the end of the tracking shot.
  const beats=v=>v-.11*(1-Math.exp(-v/.44));
  const phase=e.phase0+e.freq*(beats(dt)-beats(dur));
  // The camera sees the front uprights and an inner bracing post 1.78m back.
  // Keep the helmet and head centred between them. Blend to full parallax
  // per horse as its shoulders cross the threshold and the leaves swing clear.
  const held=1-smooth((dist-.04)/1.98);
  const opening=540-offset*f/(camX+.91), gateNoX=540-offset*f/(camX-.12);
  // Bound the outer stalls' perspective drift as the field approaches.
  // This keeps the neighbouring columns in order without a snap at release.
  const mid=f/(camX+1.82-travel),cap=.09*mid;
  const openX=540-offset*mid+cap*Math.tanh(offset*(mid-scale)/cap);
  const x=between(openX,opening+s*.035,held);
  const y=h+camY*scale, angle=-PI/2-atan(offset/depth)*(1-.93*held);
  const gateClear=smooth((t-1.655)/.19);
  return {no:e.no,name:e.name,color:e.color,coat:e.coat,rank:e.rank,role:e.role,deficit:e.deficit,x,y,s,phase,run,depth,angle,elev:atan(camY/depth),lead:dist-travel,
    gateClear,gateNoX,gateNoY:h+(camY-3.047)*f/(camX-.12),gateW:f*1.225/(camX-.12)};
 }
 function bendCamera(t){
  const s=(t-9)*16,aim=radius(s,0);
  const arc=smooth((t-8.25)/4.65)*(1-smooth((t-14)/5.67));
  const high=smooth((t-9.1)/4.64)*(1-smooth((t-14.42)/5.2));
  const wide=smooth((t-8)/3.5)*(1-smooth((t-16)/3.85));
  const fair=d=>d<=-1?0:d>=1?d:(d+1)**2/4;
  const yaw=(fair(t-9)-fair(t-19))*PI*.1+arc*.11+high*.065;
  const height=12.25+5.6*high,dist=38.9+2.1*arc;
  let lens=1920*.956*(1-.035*wide);
  const pitch=atan(height/dist)-atan(.154*1920/lens);
  lens*=dist/(cos(pitch)*dist+sin(pitch)*height);
  return {s,aim,yaw,height,dist,lens,mx:1080*(.5+.026*high),my:1920*.633-lens*height/dist};
 }
 function actor(e,t,c){
  if(t<4)return gate(e,t);
  const gap=lead(e,t),lane=sample(e.tracks,t);
  const phase=e.phase0+((t-4)*16+gap-e.first+sample(e.extra,t))*e.freq/16;
  if(c){
   // The dolly centres on midfield. Account for the longer line of
   // runners along the master film's fixed camera path.
   const slip=c.s+gap+dolly;
   const [wx,wy]=radius(slip,lane);
   const dx=wx-c.aim[0],dy=wy-c.aim[1],cs=cos(c.yaw),sn=sin(c.yaw);
   const side=dx*sn-dy*cs,depth=c.dist+dx*cs+dy*sn,m=c.lens/depth;
   // Tangent at this horse's own distance, eased through each transition.
   // Steering includes the lateral velocity, not just the camera's yaw.
   const eased=v=>v<=-7?0:v>=7?v:(v+7)**2/28;
   const turn=(eased(slip)-eased(slip-160))/160;
   const steer=atan((sample(e.tracks,min(20,t+.3))-sample(e.tracks,max(8,t-.3)))/9.6);
   // Ease to an axial lens at the two camera cuts. A tail-end runner
   // must not appear to pass an outside rival merely due to perspective.
   const axial=smooth((t-18.95)/1.05)+smooth((9.05-t)/1.05);
   const tx=c.mx+between(side*m,lane*c.lens/(c.dist+5.6),axial),ty=c.my+c.height*m;
   const angle=PI/2-c.yaw+turn*PI+atan(side/depth)+steer;
   return {no:e.no,name:e.name,color:e.color,coat:e.coat,rank:e.rank,role:e.role,deficit:e.deficit,x:tx<118?118-48*Math.tanh((118-tx)/48):tx>962?962+48*Math.tanh((tx-962)/48):tx,y:ty<=1520?ty:1520+144*Math.tanh((ty-1520)/144),s:44+.55*(m-44),angle,elev:atan(c.height/depth),
    depth,phase,run:1,lead:gap,lean:.14*smooth((slip+3)/19)*smooth((163-slip)/19)};
  }
  const p=shot(e,t);
  const {x,y,s}=p;
  return {no:e.no,name:e.name,color:e.color,coat:e.coat,rank:e.rank,role:e.role,deficit:e.deficit,x,y,s,angle:0,elev:sidePitch,depth:1920-y,phase,run:1,lead:gap};
 }
 const last=winners.map(e=>actor(e,30,null));
 // Unwrapped phase in the tracking shot, including the gradual deceleration.
 function chasePhase(u,e,j){
  const a=bound(u/7);
  const dist=14.5*u-8.2*(7*a*a*a*(1-.5*a)+Math.max(0,u-7));
  return last[j].phase+dist*e.freq/16;
 }
 // Calculate once, before the race. No frame counters or random draws.
 const hoofbeats=[];
 // Host-only settlement can run a race without the renderer or rig.
 if(typeof horsePose==='function'&&horsePose.touchdown)winners.forEach((e,j)=>{
  const begin=chasePhase(0,e,j),end=chasePhase(8,e,j);
  for(let leg=0;leg<4;leg++){
   const lag=horsePose.touchdown(leg,e.no);
   for(let cycle=Math.ceil(begin-lag);cycle+lag<end;cycle++){
    const target=cycle+lag;
    let lo=0,hi=8;
    for(let k=0;k<24;k++){
     const mid=(lo+hi)/2;
     if(chasePhase(mid,e,j)<target)lo=mid;else hi=mid;
    }
    hoofbeats.push({t:30+(lo+hi)/2,no:e.no,j,leg});
   }
  }
 });
 hoofbeats.sort((a,b)=>a.t-b.t);
 function solo(t,e,j){
  const pair=winners.length>1;
  if(t<38){
    const u=t-30,m=smooth(u/5.2);
    return {no:e.no,name:e.name,color:e.color,coat:e.coat,rank:e.rank,role:e.role,deficit:e.deficit,x:1080*((pair?.257+.48*j:.45)+.022*m+.005*sin(2.1*u+j)),y:1920*(pair?.726+.087*m-.054*j:between(.754,.877,m)),
     s:1920*(pair?between(.119,.142,m):between(.189,.273,m)),angle:PI/2-between(pair?.255:.49,pair?.165:.35,m)+.029*sin(.85*u),
     elev:.292-.076*m,phase:chasePhase(u,e,j),run:1-.16*m,depth:j};
  }
  // Centre the silhouette, not the origin of the saddle. In the
  // podium pose the midpoint from mane to tail sits ~25 px to its right.
  // A fixed reference keeps the hooves planted as the head nods.
  return {no:e.no,name:e.name,color:e.color,coat:e.coat,rank:e.rank,role:e.role,deficit:e.deficit,
    x:pair?264+427*j:515,y:pair?1294+j*37:1313,s:141,angle:-.475,elev:.105,
    phase:(t-38)*.15+j*.24,run:0,depth:pair?2-j:1};
 }
 function at(t,lightweight=false){
  if(origin&&t<=24)return origin.at(t,lightweight);
  const camera=t>=8&&t<20?bendCamera(t):null;
  const pack=t>=30?winners.map((e,j)=>solo(t,e,j)):entries.map(e=>actor(e,t,camera));
  const mine=pack.find(e=>e.no===race.n);
  let rank=t>=28?entries[race.n-1].rank+1:1;
  for(const e of pack){
    if(t<28&&e.lead>mine.lead)rank++;
    e.phase-=Math.floor(e.phase);
    // Lock the muzzle to distance before blending the two cheer paths.
    // Apply this correction exactly once, including the first frame of
    // each straight, regardless of pose, lane, coat or renderer.
    if((t>=4&&t<8)||(t>=20&&t<30)){
      e.x+=e.s*(1.854-noseReach(e,t,lightweight));
    }
  }
  if(origin&&t<25) {
    // Our camera filters use one second of look-ahead. Ease between the
    // two lens paths so even a tap at the deadline cannot jump a frame.
    const old=origin.at(t,lightweight).pack,a=smooth(t-24);
    for(let i=0;i<pack.length;i++){
      const p=pack[i],q=old.find(h=>h.no===p.no);p.x=between(q.x,p.x,a);p.y=between(q.y,p.y,a);
    }
  }
  if(camera){
    // When two centres cross in camera depth, the near flank of the
    // horse on the right still hides the foreleg pointing away from us.
    const k=min(.92,max(0,2.4*cos(pack.reduce((v,e)=>v+e.angle,0)/16)));
    for(const e of pack)e.paint=e.depth-k*(e.x-540)/e.s;
    pack.sort((a,b)=>b.paint-a.paint);
  }else pack.sort((a,b)=>b.depth-a.depth);
  return {pack,mine,rank};
 }
 function leaderAt(t){return entries.reduce((a,b)=>lead(a,t)>lead(b,t)?a:b).no}
 const calls=[6.4,12,17.2].map(leaderAt);
 return {at,early,home,winner,winners,hoofbeats,entries,results,player:entries[race.n-1],story,calls};
}
