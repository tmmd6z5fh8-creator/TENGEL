// 脚質適性の 画面（見る だけ）：レースの 画面と、トレーニングセンターの 脚質ボードを 押した とき（tc_run.js）の 両方で 使う。もとは まさちゃんの レースの アプリの training-ui.js（文を テンゲルの 話し方に・メーターの 伸ばし方を 足した）
function trainingPanel(screen) {
  const styles=['逃げ','先行','差し','追込'];
  const activation=[null,10,8,6,4], win=[null,3,3,2,2];
  const switches=[
    {key:'bond',name:'仲良し',label:'本気スイッチ',counts:[0,10,20,30],rates:[null,6,4,2]},
    {key:'training',name:'トレーニング',label:'努力スイッチ',counts:[0,5,10,15],rates:[null,5,4,3]}
  ];
  const dialog=document.createElement('dialog');
  dialog.id='trainingPanel';
  dialog.setAttribute('aria-labelledby','trainingTitle');
  const shoe='<svg aria-hidden="true" viewBox="0 0 48 48"><path fill="#ba7117" d="M3 23L11 6 20 11 13 23 15 32 24 37 33 32 35 23 28 11 37 6 45 23 43 35 33 45H15L5 35Z"/><path fill="#ffde7b" d="M3 21L11 4 20 9 13 21 15 30 24 35 33 30 35 21 28 9 37 4 45 21 43 33 33 43H15L5 33Z"/><path fill="#fff6c4" d="M3 21L11 4 14 10 9 21 11 32 5 33Z M15 43L24 35 33 43Z M28 9L37 4 35 11Z"/><path fill="#df941e" d="M11 4L20 9 14 10Z M15 43L5 33 15 30 24 35Z M45 21L33 30 35 21 37 4Z"/></svg>';
  const fractions=values=>values.map(x=>'<td>1/'+x+'</td>').join('');
  const guide=s=>'<section><h4>'+s.label+'</h4><p>'+
    (s.key==='bond'?'発動したら、4つの脚質のどれかが強くなるよ。':'発動したら、メーターが一番高い脚質が強くなるよ（同じ高さなら抽選・全部0なら発動しないよ）。')+
    '</p><dl>'+s.counts.slice(1).map((v,i)=>'<div><dt>'+s.name+' '+v+'回達成</dt><dd>1/'+s.rates[i+1]+'</dd></div>').join('')+'</dl></section>';
  dialog.innerHTML=`<header>${shoe}<h2 id="trainingTitle">脚質適性</h2>${shoe}</header>
    <div class="tr-page">
      <div class="tr-values"></div>
      <details>
        <summary>発動のしくみと確率</summary>
        <div class="tr-guide">
          <section><h4>メーターの伸ばし方</h4>
            <p>お世話50回ごとに、50回目に選んだお世話で1つ伸びるよ（300回まで・全部で6回。1つの脚質は4つまで）。<br>エサ＝逃げ　リンゴ＝先行　ニンジン＝差し　お掃除＝追込</p></section>
          <p>レースの枠番を引く時に、一緒に抽選するよ。発動した脚質と、引いた枠が合ったら1着確定！（同着も1着だよ）</p>
          ${switches.map(guide).join('')}
          <section><h4>脚質メーター</h4>
            <p>引いた枠の脚質のメーターで抽選するよ。発動したら、下の確率で1着確定！外れても、普通に勝つチャンスはあるよ。</p>
            <table aria-label="脚質メーターの発動率と発動後の優勝確率">
              <thead><tr><th>目盛り</th><th>1</th><th>2</th><th>3</th><th>4</th></tr></thead>
              <tbody><tr><th>発動</th>${fractions(activation.slice(1))}</tr>
              <tr><th>発動後の優勝</th>${fractions(win.slice(1))}</tr></tbody>
            </table>
          </section>
        </div>
      </details>
    </div>
    <footer><button type="button" class="tr-close" autofocus>閉じる</button></footer>`;
  screen.append(dialog);
  const values=dialog.querySelector('.tr-values');
  const page=dialog.querySelector('.tr-page');
  const details=dialog.querySelector('details');
  let profile,report;
  function result() {
    if(!report)return '';
    const rows=report.effects.map(e=>{
      const style=styles[e.style]||'';
      const state=!e.active?'未発動':'発動'+(style?'・'+style+(e.matched?' 一致':' 不一致'):'');
      return `<li><span>${e.label}</span><b class="${e.active?'tr-active':''}">${state}</b></li>`;
    }).join('');
    return `<section class="tr-draw"><h3>今回の抽選 <strong>${report.frame}枠 ・ ${styles[report.matchedStyle]}</strong></h3>
      <ul>${rows}</ul></section>`;
  }
  function meter(name,i) {
    const level=profile.meters[i];
    const bars=[1,2,3,4].map(v=>`<i class="${v<=level?'tr-fill':''}"></i>`).join('');
    const current=report?.matchedStyle===i;
    return `<div class="tr-meter${current?' tr-match':''}" role="group" aria-label="${name}、4段階の${level}">
      <span class="tr-style">${name}</span><span class="tr-frames">${i*2+1}・${i*2+2}枠</span>
      <div class="tr-scale">${bars}</div>
      <span class="tr-rate" aria-label="発動率 ${level?'1/'+activation[level]:'なし'}">${level?'1/'+activation[level]:'―'}</span>
    </div>`;
  }
  function counter(s) {
    const value=profile[s.key],tier=s.counts.filter(threshold=>value>=threshold).length-1;
    const waiting=s.key==='training'&&!profile.meters.some(Boolean)&&tier>0;
    const rate=waiting?'待機中':s.rates[tier]?'発動 1/'+s.rates[tier]:'未達';
    const next=s.counts[tier+1];                       // 次の スイッチまで（第4.331版）
    return `<section class="tr-counter">
      <h4>${s.name}<b>${value}回</b></h4>
      <div class="tr-switch">${s.label}<span>${rate}</span></div>
      <p class="tr-next">${next?`あと${next-value}回で 1/${s.rates[tier+1]}`:'スイッチMAX'}</p>
    </section>`;
  }
  function render() {
    values.innerHTML=result()+
      `<section class="tr-meters">
        <h3><span>脚質</span><span>対応枠</span><span>メーター</span><span>発動率</span></h3>
        ${styles.map(meter).join('')}
      </section>
      <div class="tr-counters">${switches.map(counter).join('')}</div>`;
  }
  // 開いた 指の「クリック」が すぐ あとに 届く（トレーニングセンターでは 指を はなした ときに 開く）→ 0.45秒は とじない（iPad では 窓の 外に 届いて 開いた 瞬間に とじて いた）
  let openedAt=-1e9;
  const fresh=()=>performance.now()-openedAt<450;
  dialog.querySelector('.tr-close').addEventListener('click',()=>{if(!fresh())dialog.close()});
  dialog.addEventListener('click',evt=>{
    if(evt.target!==dialog||fresh())return;
    const box=dialog.getBoundingClientRect();
    if(evt.clientX<box.left||evt.clientX>box.right||evt.clientY<box.top||evt.clientY>box.bottom)dialog.close();
  });
  details.addEventListener('toggle',()=>{
    if(details.open)page.scrollTop+=details.getBoundingClientRect().top-page.getBoundingClientRect().top;
  });
  function update(next,nextReport=null){
    profile=next;
    report=nextReport;
    if(dialog.open)render();
  }
  function open(){
    if(!profile||dialog.open)return;
    details.open=false;
    render();
    dialog.showModal();openedAt=performance.now();
    page.scrollTop=0;
  }
  return {update,open};
}
