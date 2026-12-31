// One sealed result per scene and per race object.
// No mutation of the 8 standard draw rolls or of the original decision.
const TengerCheer=(()=>{
  const limits=Object.freeze([4,8,20,24]);
  const stageAt=t=>!Number.isFinite(t)||t<4||t>=24 ? -1 : t<8 ? 0 : t<20 ? 1 : 2;
  function roll(a,b) {
    if(![a,b].every(r=>Number.isFinite(r)&&r>=0&&r<1)) throw Error('Invalid cheer sample');
    const active=a<1/15;
    return Object.freeze({active,hit:active&&b<1/3});
  }
  // 4 and 11 keep their linked first place even on a late comeback.
  function promote(n) {return n===4||n===11?[4,11]:[n]}
  function finalDecision(draw,granted) {
    if(!granted||draw.playerWon||draw.skills?.guaranteed||draw.winners.includes(draw.n))return draw;
    return {...draw,first:draw.n,playerWon:true,winners:promote(draw.n)};
  }
  // Keep the first 24s and original competition, including all sixteen
  // entries, timing, rider identities, and the order of the other runners.
  function comeback(race,base) {
    if(base.player.rank===0||race.playerWon||race.skills?.guaranteed)return base;
    const winners=promote(race.n),count=winners.length;
    const s=base.story;
    const order=winners.concat(s.order.filter(n=>!winners.includes(n)));
    const leaders=order.slice(0,Math.min(4,new Set([...winners,...s.leaders]).size));
    const gaps=order.map((n,i)=>{
      if(i<count)return 0;
      const gap=base.entries[n-1].deficit+.135;
      if(i>=leaders.length&&gap<4.85)return 4.92;
      return gap;
    });
    const story={...s,cheered:true,order,featured:leaders.slice(),leaders,gaps,
      winnerCount:count,outside:false,margin:gaps[1],
      photo:count===2?'1着同着':'応援が届いた！'};
    return planRace(race,story,base);
  }
  function candidates(race,plan){
    if(plan.player.rank===0)return plan.winners;
    return [...plan.winners,...promote(race.n).map(n=>plan.entries[n-1])];
  }
  // Validate snapshots once. No reference to the caller's mutable arrays escapes.
  function taps(input){
    if(!Array.isArray(input)||input.length>3)throw Error('Invalid cheer taps');
    const seen=new Set();
    return Array.from(input,item=>{
      const {stage,raceTime}=item||{};
      if(!Number.isInteger(stage)||stage<0||stage>2||seen.has(stage)||stageAt(raceTime)!==stage)
        throw Error('Invalid cheer stage or time');
      seen.add(stage);
      return {stage,raceTime};
    }).sort((a,b)=>a.stage-b.stage);
  }
  function snapshot(raw){
    if(!raw||typeof raw!=='object'||Array.isArray(raw)||!Array.isArray(raw.rolls)||raw.rolls.length!==3)
      throw Error('Invalid cheer entry');
    const rolls=Array.from(raw.rolls,pair=>{
      if(!Array.isArray(pair)||pair.length!==2)throw Error('Invalid cheer rolls');
      const [a,b]=pair;roll(a,b);
      return Object.freeze([a,b]);
    });
    const used=taps(raw.used===undefined?[]:raw.used).map(Object.freeze);
    return Object.freeze({rolls:Object.freeze(rolls),used:Object.freeze(used)});
  }
  const states=new WeakMap();
  function forRace(race){
    if(states.has(race))return states.get(race);
    const taken=[null,null,null],issued=race.hostCheer;
    if(issued===null)return null;
    let granted=false;
    const state=Object.freeze({
      available(i){return Number.isInteger(i)&&i>=0&&i<(race.duel?TengerDuel.WINDOWS:3)&&!taken[i]},      // 馬バトル（第4.330版）は 最初の直線と コーナーだけ
      tap(i,t,rng=Math.random) {
        if(stageAt(t)!==i || !state.available(i))return null;
        const result=issued?roll(...issued.rolls[i]):roll(rng(),rng());
        const flip=result.hit&&!granted&&!race.playerWon&&!race.skills?.guaranteed&&!race.winners.includes(race.n);
        if(result.hit)granted=true;
        return taken[i]=Object.freeze({stage:i,t,...result,flip});
      },
      outcome(){return finalDecision(race,granted)},
      records(){return taken.filter(Boolean)}
    });
    // Reconstruct the same outcome silently. No events, visual cues or sound.
    if(issued)for(const {stage,raceTime} of issued.used)state.tap(stage,raceTime);
    states.set(race,state);return state;
  }
  return Object.freeze({limits,stageAt,roll,snapshot,taps,forRace,candidates,comeback,finalDecision});
})();
if(typeof module!=='undefined'&&module.exports)module.exports=TengerCheer;
