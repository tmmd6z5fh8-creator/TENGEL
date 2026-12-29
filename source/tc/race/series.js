// The draw and the race simulation stay independent of series progression.
const tengerRounds = [
  ['暁の蹄賞', 5000],
  ['疾風カップ', 5000],
  ['雲海ステークス', 5000],
  ['銀翼記念', 10000],
  ['天空王冠', 15000],
  ['TENGERグランプリ', 20000]
].map(([name,prize],i)=>Object.freeze({number:i+1,name,prize}));
const racePoints = n=>n.toLocaleString('ja-JP')+'P';
function gameSeries(version,initial=null){
  const key='tenger.series.v1.'+version;
  const count=tengerRounds.length;
  let memory=initial||{completed:0,points:0,places:[]};
  function history(){
    if(initial)return memory;
    try{
      const state=JSON.parse(localStorage.getItem(key));
      if(state && Number.isSafeInteger(state.completed) && state.completed>=memory.completed &&
          Number.isSafeInteger(state.points) && state.points>=0 &&
          Array.isArray(state.places) && state.places.length===state.completed%count &&
          state.places.every(n=>Number.isInteger(n)&&n>=1&&n<=16))memory=state;
    }catch{} // Storage may be unavailable in an embedded or private view.
    return memory;
  }
  function current(){
    const serial=history().completed;
    return {...tengerRounds[serial%count],serial};
  }
  function settle(round,rank){
    const prev=history();
    if(prev.completed!==round.serial)return {amount:0,total:prev.points,stale:true};
    const amount=rank===0?round.prize:0;
    const completed=prev.completed+1,points=prev.points+amount;
    const places=completed%count?[...prev.places,rank+1]:[];
    memory={completed,points,places};
    try{if(!initial)localStorage.setItem(key,JSON.stringify(memory))}catch{}
    return {amount,total:points,stale:false};
  }
  return {current,history,settle,key};
}
function roundStrip(round){
  const progress=tengerRounds.map(r=>'<i class="'+(r.number<=round.number?'lit':'')+'"></i>').join('');
  return '<span class="raceNo">第'+round.number+'戦<span class="pips">'+progress+'</span></span>'+
    '<span class="raceTitle">'+round.name+'</span>'+
    '<span class="racePurse">優勝 <strong>'+racePoints(round.prize)+'</strong></span>'+
    '<svg aria-hidden="true" viewBox="0 0 48 48"><path stroke="currentColor" stroke-width="4" stroke-linecap="round" d="M8 11h1m9 0h23M8 24h1m9 0h23M8 37h1m9 0h23"/></svg>';
}
function seriesTable(state){
  const rows=tengerRounds.map(({name,number,prize},i)=>{
    const place=state.places[i],next=state.places.length===i;
    return '<li'+(next?' aria-current="step"':'')+'><span>第'+number+'戦</span><strong>'+name+'</strong>'+
      '<span class="payout">'+racePoints(prize)+'</span>'+
      (next?'<b>今回</b>':place?'<b class="'+(place===1?'winner':'')+'">'+place+'着</b>':'<b>―</b>')+'</li>';
  }).join('');
  return '<ol>'+rows+'</ol><div class="balance"><span>累計獲得ポイント</span><strong>'+racePoints(state.points)+'</strong></div>';
}
