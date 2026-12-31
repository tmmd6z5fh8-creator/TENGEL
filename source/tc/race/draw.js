(function() {
'use strict';
const el = id => document.getElementById(id);
const stage=el('screen'), ui=gameUI(()=>profile.name), field=el('display'), fx=el('spark'), live=el('status');
const draw=el('draw'), machine=el('machine'), lineup=el('lineup'), back=el('closeList');
let series=gameSeries('integrated');
let profile=tengerSkills.profile({horseId:'tenger-star',bond:0,training:0,meters:[0,0,0,0]});
const fitness=el('fitness'),flag=el('switchFlag');
const stats=trainingPanel(stage);
fitness.addEventListener('click',()=>stats.open());
const link=raceLink((entry,rename)=>{
  if(!rename)series=gameSeries('host',entry.series);
  profile=entry.profile;
  dress(profile.coat);
  ready('');
  el('boot').hidden=true;
  stage.hidden=false;
});
// 抽選の 絵の 馬も、いまの 馬の 色に（まさちゃん 2026/12/29 08:33「6.は馬が切り替わるたびに、合わせて入れ替わっていく」）。もとの 絵は 茶色 → ほかの 色は 馬の 所だけの 絵を 上に 重ねる
function dress(coat){
  const art=el('artCoat'),name={'黒':'black','白':'white','月毛':'hada','ぶち柄':'madara'}[coat];
  art.hidden=!name;
  if(name&&art.dataset.coat!==name){art.dataset.coat=name;art.src='rc_draw_'+name+'.webp'}
}
// 馬バトル（第4.330版）：相手が いる ときの 中身（host.js の duelEntry）
const duel=()=>link&&link.duel()||null,foe=()=>link.foe(),wait=el('duelWait');
const plain=t=>String(t).replace(/&/g,'&amp;').replace(/</g,'&lt;').replace(/>/g,'&gt;');
const info=el('seriesInfo'),board=el('seriesBoard');
function ribbon(round){
  info.classList.toggle('duel',!!duel());
  if(duel()){
    info.innerHTML='<span class="raceNo">馬バトル</span><span class="raceTitle">VS　'+plain(foe().name)+'</span><span class="racePurse">先着した方の勝ち</span>';
    info.setAttribute('aria-label',roundLabel(round));return;
  }
  info.innerHTML=roundStrip(round);
  info.setAttribute('aria-label',roundLabel(round)+'。全6戦の一覧と獲得ポイントを見る');
}
function roundLabel(round){
  if(duel())return '馬バトル。相手は'+foe().name;
  return '第'+round.number+'戦、'+round.name+'。優勝 '+racePoints(round.prize);
}
info.addEventListener('click',()=>{
  if(duel()||mode!=='ready'&&mode!=='done')return;
  el('seriesBody').innerHTML=seriesTable(series.history());
  board.showModal();
});
el('seriesClose').addEventListener('click',()=>board.close());
board.addEventListener('click',e=>{if(e.target===board)board.close()});
const enter=el('enterRace'),after=el('afterRace');
const reduced = window.matchMedia && window.matchMedia('(prefers-reduced-motion: reduce)').matches;
const animated = !reduced && typeof window.requestAnimationFrame === 'function';

const coats=['白','黒','黒','茶色','黒','茶色','黒','茶色','黒','ぶち柄','茶色','黒','月毛','茶色','黒'];
let award=null, result, mode, timeout, animation, started, lastStep, offset;
const duration = animated ? 2320 : 180;
const rand = n=> Math.floor(Math.random()*n);
// 2人の アプリで 同じ 出走表に なる ように、ほかの 14頭の 名前と 毛色は 種（E.seed）から 引く
function duelRace(decision){
  const d=decision.duel,mine=[profile.name,profile.coat],other=[foe().name,foe().coat];
  const horses=withSeed((d.seed^0x5bd1e995)>>>0,()=>{
    const names=shuffled(horseNames),kinds=shuffled(coats);
    return Array.from({length:16},(_,i)=>[names[i],kinds[i%kinds.length]]);
  });
  const spare=horseNames.filter(n=>!horses.some(h=>h[0]===n));
  horses[decision.n-1]=mine;horses[d.foeNo-1]=other;
  horses.forEach((h,i)=>{if(i!==decision.n-1&&i!==d.foeNo-1&&(h[0]===mine[0]||h[0]===other[0]))h[0]=spare.pop()||h[0]});
  return {horses,...decision,round:{number:0,name:'馬バトル',prize:0,serial:0}};
}
function newRace(){
  if(duel())return duelRace(link.decision());
  // Sample names without replacement and retain this roster until the next draw.
  const player=[profile.name,profile.coat];
  const pool=horseNames.filter(n=>n!==player[0]);
  const horses=[player];
  for(const coat of coats) {
    const j=rand(pool.length);
    horses.push([pool[j],coat]);
    pool[j]=pool[pool.length-1];
    pool.pop();
  }
  for(let i=horses.length-1;i>0;i--){
    const other=rand(i+1);
    [horses[i],horses[other]]=[horses[other],horses[i]];
  }
  const decision=link?link.decision():tengerSkills.decide(profile,Array.from({length:8},()=>Math.random()));
  const from=horses.indexOf(player),to=decision.n-1;
  [horses[from],horses[to]]=[horses[to],horses[from]];
  return {horses,...decision,round:series.current()};
}
function graphic(view,shape){
  return '<svg aria-hidden="true" focusable="false" viewBox="'+view+'">'+shape+'</svg>';
}
const readyButton=graphic('160 -5 760 183',ui.press('抽選する',false,'main'));
const busyButton=graphic('160 -5 760 183',ui.press('抽選中…',false,'main'));
el('base').innerHTML=ui.base();
// Render one continuous folded border using exactly the same cut as the
// draw controls. The native button label stays accessible and selectable.
const fullRim=graphic('160 -5 760 183',ui.press('',false,'main'));
const pairRim=graphic('418 -5 564 183',ui.press('',true,'main'));
function paintAction(button,label){
  button.textContent=label;
  const frame=document.createElement('span');
  frame.className='actionRim';
  frame.innerHTML=button===enter?pairRim:fullRim;
  button.append(frame);
}
paintAction(el('showPlaces'),'着順を見る');
paintAction(el('returnList'),'出走表に戻る');
lineup.innerHTML=graphic('160 -5 760 183',ui.press('出走表を見る',false,'main'));
back.innerHTML=graphic('95 -5 314 183',ui.press('戻る',true,'back'));
function controls(next,notice){
  mode=stage.dataset.state=next;
  window.tengerSound?.scene(next);
  info.hidden=!['ready','done','drawing'].includes(next);
  info.disabled=next==='drawing';
  fitness.hidden=next!=='ready'&&next!=='done';
  flag.hidden=true;
  if(!fitness.hidden){
    const report=result?.skills;
    const active=report?.effects.filter(e=>e.active)||[];
    const tags=active.map(e=>e.label+'・'+tengerSkills.styles[e.style]+(e.matched?' 一致':''));
    if(tags.length){
      flag.textContent=tags.length===1?tags[0]+'！':active.length+'種発動　'+(active.some(e=>e.matched)?'脚質一致！':'脚質適性を見る');
      flag.hidden=false;
      notice+=tags.join('。')+'。';
    }
    fitness.setAttribute('aria-label','脚質適性　'+profile.name+(tags.length?'　'+tags.join('、'):''));
    stats.update(profile,report);
  }
  if(!info.hidden)ribbon(result?.round||series.current());
  draw.hidden=next!=='ready' && next!=='drawing';
  draw.disabled=next!=='ready';
  machine.hidden=next!=='ready';
  lineup.hidden=next!=='done';
  enter.hidden=next!=='list';after.hidden=next!=='places';
  back.hidden=next!=='list';
  if(!draw.hidden) {
    draw.innerHTML=next==='drawing'?busyButton:readyButton;
    draw.setAttribute('aria-label',next==='drawing'?'抽選中':'抽選する');
  }
  live.textContent=notice;
}
function stop(){
  window.tengerSound?.haltDraw();
  if(animation!=null) cancelAnimationFrame(animation);
  animation=null;
  clearTimeout(timeout);
  if(award) {
    award.reset();
    award=null;
  }
  stage.removeAttribute('data-playing');
  fx.textContent='';
}
function roll(){
  if(mode!=='ready')return;
  stop();
  result=newRace();
  raceView.warm().catch(()=>{});
  const race=result;
  started=Date.now();
  offset=rand(16);
  lastStep=0;
  controls('drawing','抽選中');
  window.tengerSound?.spin(duration);
  // Results are independent of paint scheduling and optional particle effects.
  timeout=setTimeout(()=>finish(race),duration);
  field.innerHTML=ui.dynamic('drawing',0,offset+1);
  if(!animated)return;
  const cursor=field.querySelector('#drawCursor');
  const spin=typeof lotteryFX==='function'?lotteryFX(fx):null;
  function tick(){
    if(mode!=='drawing'||race!==result)return;
    const elapsed=Math.max(0,Date.now()-started);
    if(elapsed>=duration){finish(race);return}
    const step=Math.min(18,Math.floor(20*(1-Math.pow(1-elapsed/duration,1.56))));
    if(lastStep!==step){
      cursor.setAttribute('transform',ui.cursor(step===18?race.n:1+(offset+step*5)%16));
      lastStep=step;
    }
    if(spin)spin(elapsed/1000);
    animation=requestAnimationFrame(tick);
  }
  animation=requestAnimationFrame(tick);
}
function renderResult(){
  field.innerHTML=ui.dynamic('done',result.n);
  controls('done','枠番決定。'+profile.name+'は'+result.frame+'枠、馬番'+result.n+'番。');
  lineup.focus({preventScroll:true});
}
function finish(race){
  if(mode!=='drawing'||race!==result)return;
  stop();
  renderResult();
  link?.drawn(race);
  celebrate();
}
function celebrate(){
  if(mode!=='done' || award || typeof winnerFX!=='function')return;
  window.tengerSound?.win(result.skills?.guaranteed);
  const current=winnerFX(field,fx,result,reduced);
  award=current;
  stage.setAttribute('data-playing','true');
  const epoch=Date.now();
  const end=()=>{
    if(award!==current)return;
    stop();
  };
  const update=()=>{
    if(award!==current)return;
    const seconds=Math.max(0,(Date.now()-epoch)/1000);
    if(seconds>=current.duration){end();return}
    current.frame(seconds);
    if(typeof requestAnimationFrame==='function')animation=requestAnimationFrame(update);
    else setTimeout(update,40);
  };
  timeout=setTimeout(end,1000*current.duration+150);
  update();
}
function show(){
  if(!['done','race','places'].includes(mode))return;
  stop();
  field.innerHTML=ui.list(result.n,result.horses,null,result.round,null,duel()&&{no:duel().foeNo});
  controls('list',roundLabel(result.round)+'。出走表。あなたの馬は'+result.frame+'枠'+result.n+'番。');
  el('table').textContent=result.horses.map((horse,i)=>Math.ceil((i+1)/2)+'枠'+(i+1)+'番、'+horse[0]+'、'+horse[1]+'。').join(' ');
  paintAction(enter,result.plan?'レースを見る':'出走する');
  if(duel()?.waiting&&!duel().started)waiting(duel());
  enter.focus({preventScroll:true});
}
function closeList(){
  if(mode!=='list')return;
  el('table').textContent='';
  renderResult();
}
function ready(notice){
  stop();
  result=null;
  el('table').textContent='';
  field.innerHTML=ui.dynamic();
  controls('ready',notice+roundLabel(series.current())+'。あなたの馬は'+profile.name+'。出走16頭、8枠。');
}
function syncRound(){
  if(duel()||mode==='race'||mode==='places')return;
  const round=series.current();
  if(result&&result.round.serial!==round.serial)ready('別の画面でレースが終了しました。');
  else if(mode==='ready')ribbon(round);
  if(board.open)el('seriesBody').innerHTML=seriesTable(series.history());
}
window.addEventListener('storage',e=>{if(e.key===series.key)syncRound()});
window.addEventListener('pageshow',syncRound);
function resume(){
  if(mode==='drawing'&&Date.now()-started>=duration)finish(result);
}
document.addEventListener('visibilitychange',resume);
window.addEventListener('pageshow',resume);
document.addEventListener('keydown',e=>{if(e.key==='Escape')closeList()});
draw.addEventListener('click',roll);
machine.addEventListener('click',roll);
// 馬バトル：「出走する」→ 読みこみが おわったら 相手に 知らせる → 2人とも そろったら いっしょに 出走
function waiting(d,text){
  if(text)d.text=text;
  wait.hidden=mode!=='list'||d.started;wait.textContent=d.text||'';
  if(!wait.hidden)enter.hidden=back.hidden=true;
}
function gate(d){
  if(d.waiting)return;
  d.waiting=true;waiting(d,'競馬場を準備しているよ…');
  raceView.warm().catch(()=>{}).then(()=>{d.warm=true;link.tell('ready2');if(!d.go)waiting(d,'相手を待っているよ…')});
}
if(link)link.onDuel(m=>{
  const d=duel();if(!d)return;
  if(m.tengelRace==='foeready'){d.foeReady=true;if(!d.waiting&&!d.started)live.textContent='相手は出走の準備ができたよ';return}
  if(m.tengelRace==='go'){
    if(d.go)return;
    d.go=true;waiting(d,'まもなく出走！');
    setTimeout(()=>{d.started=true;wait.hidden=true;if(mode==='list')begin()},Math.max(0,Math.min(6000,+m.in||0)));return;
  }
  if(m.tengelRace==='foecheer'){const u=d.used[1-d.me];if(Number.isInteger(m.stage)&&m.stage>=0&&m.stage<TengerDuel.WINDOWS&&!u.includes(m.stage))u.push(m.stage)}
  else if(m.tengelRace==='lock'){d.used=[0,1].map(i=>TengerDuel.stages(m.us?.[i]));d.locked=true}
  else if(m.tengelRace==='solo')d.locked=true;
  raceView.duel(m);
});
enter.addEventListener('click',()=>{
 if(mode!=='list')return;
 raceView.unlock();
 syncRound();
 if(mode!=='list')return;
 if(duel()&&!duel().started){gate(duel());return}
 begin();
});
function begin(){
 stop();
 const race=result;
 controls('race',roundLabel(race.round));
 el('table').textContent='';
 // A normal finish, skipping to results and reopening results all refer
 // to one entry. Commit the award together with the next race number.
 function settle(plan){
   if(race.receipt)return race.receipt;
   if(result!==race||mode!=='race')return;
   race.receipt=series.settle(race.round,plan.player.rank);
   link?.finish(race,plan,race.receipt);
   return race.receipt;
 }
 raceView.start(race,plan=>{
  if(result!==race||mode!=='race')return;
  const receipt=settle(plan);
  const d=duel(),vs=d&&{no:d.foeNo,won:plan.player.rank===0,foeRank:plan.entries[d.foeNo-1].rank};
  const prize=vs?(vs.won?'あなたの勝ち！':'相手の勝ち'):receipt.stale?'別の画面で確定済み':('獲得 '+racePoints(receipt.amount));
  field.innerHTML=ui.list(race.n,race.horses,plan,race.round,receipt,vs);
  paintAction(after,vs?'次へ':link?'トレーニングセンターへ':'次のレースへ');
  controls('places',roundLabel(race.round)+'。優勝は'+plan.winners.map(w=>w.no+'番、'+w.name).join('と、')+'。あなたの馬は'+(plan.player.rank+1)+'着。'+prize+(vs?'。':'、累計 '+racePoints(receipt.total)+'。'));
  el('table').textContent=plan.results.map(p=>(p.rank+1)+'着 '+p.no+'番 '+p.name).join('。');
  after.focus({preventScroll:true});
 },()=>{if(mode==='race'&&result===race)show()},settle);
}
after.addEventListener('click',()=>{
 if(mode!=='places')return;
 if(link){window.tengerSound?.scene('boot');link.leave();return}
 const final=result.round.number===tengerRounds.length;
 ready(final?'全6戦終了。新しいシリーズです。':'次のレースの枠番を抽選できます。');
 draw.focus({preventScroll:true});
});
lineup.addEventListener('click',show);
back.addEventListener('click',closeList);
if(link)link.wait();
else{ready('');stage.hidden=false;el('boot').hidden=true}
})();
