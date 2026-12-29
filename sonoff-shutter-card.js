/* Sonoff Shutter Card — animated roller shutter card for time-based Sonoff / eWeLink shutter relays
   (Sonoff integration by AlexxIT: Dual R3 in motor mode, MINI R4M, ZBCurtain...) that only have open / close / stop.
   The card estimates the position from travel_time_up / travel_time_down, animates every run (started by the card
   or from outside: eWeLink app, wall switch) and stops at a percentage with open/close + stop after N seconds.
   Styles: futuristic, industrial, sport, glass, cyber. */
const SSC_VERSION = "0.1.1";
const SSC_TAG = 'sonoff-shutter-card';
(()=>{ if(!document.getElementById('hac-font-2')&&!document.getElementById('apc-font')){ const l=document.createElement('link'); l.id='hac-font-2'; l.rel='stylesheet'; l.href='https://fonts.googleapis.com/css2?family=Orbitron:wght@500;700;900&family=Rajdhani:wght@500;700&family=Righteous&display=swap'; document.head.appendChild(l); }
  try{ CSS.registerProperty({name:'--ssc-p',syntax:'<integer>',inherits:true,initialValue:'0'}); }catch(e){}
  try{ CSS.registerProperty({name:'--ssc-f',syntax:'<percentage>',inherits:true,initialValue:'0%'}); }catch(e){} })();
const SSC_T = {
  it:{open:'Aperta',closed:'Chiusa',opening:'In apertura',closing:'In chiusura',partial:'Aperta al',unavailable:'Non disponibile',up:'Apri',stop:'Stop',down:'Chiudi',confirm:'Tocca di nuovo per confermare',est:'stima',err:'Errore'},
  en:{open:'Open',closed:'Closed',opening:'Opening',closing:'Closing',partial:'Open at',unavailable:'Unavailable',up:'Open',stop:'Stop',down:'Close',confirm:'Tap again to confirm',est:'estimate',err:'Error'}
};
const SSC_STYLES = {
  futuristic:{acc:'#00E5FF',acc2:'#C77DFF',txt:'#dff8ff',font:'Orbitron,"Segoe UI",monospace',num:'Orbitron,"Segoe UI",monospace',
    bg:'radial-gradient(120% 90% at 0% 0%,#00E5FF22 0%,transparent 55%),linear-gradient(160deg,#060d1f,#0a1530 60%,#050a18)',
    deco:'background:repeating-linear-gradient(0deg,#ffffff06 0 1px,transparent 1px 18px),repeating-linear-gradient(90deg,#ffffff06 0 1px,transparent 1px 18px)',
    border:'1px solid #00E5FF66',radius:'18px',frame:'#00E5FF',slat:'#0b2a4a',slatLine:'#00E5FF',slatOp:.9,btn:'neon'},
  industrial:{acc:'#E0A800',acc2:'#c0161c',txt:'#f3e7c4',font:'"Arial Black",Arial,sans-serif',num:'"Courier New",Courier,monospace',
    bg:'linear-gradient(160deg,#4a4d52,#2c2e32 60%,#1f2023)',
    deco:'background:radial-gradient(circle at 14px 14px,#9a9ea6 0 3px,#3a3c40 3.5px 4.5px,transparent 5px),radial-gradient(circle at calc(100% - 14px) 14px,#9a9ea6 0 3px,#3a3c40 3.5px 4.5px,transparent 5px),radial-gradient(circle at 14px calc(100% - 14px),#9a9ea6 0 3px,#3a3c40 3.5px 4.5px,transparent 5px),radial-gradient(circle at calc(100% - 14px) calc(100% - 14px),#9a9ea6 0 3px,#3a3c40 3.5px 4.5px,transparent 5px),repeating-linear-gradient(90deg,#ffffff05 0 2px,transparent 2px 6px)',
    border:'3px solid #6b6e74',radius:'10px',frame:'#b8a06a',slat:'#8a8f98',slatLine:'#5b6068',slatOp:1,btn:'metal'},
  sport:{acc:'#FF2A2A',acc2:'#FF6A00',txt:'#ffffff',font:'Rajdhani,"Segoe UI",sans-serif',num:'Orbitron,"Segoe UI",monospace',
    bg:'linear-gradient(135deg,#151515,#0a0a0a)',
    deco:'background:repeating-linear-gradient(45deg,#ffffff07 0 4px,transparent 4px 8px),repeating-linear-gradient(-45deg,#00000040 0 4px,transparent 4px 8px),linear-gradient(180deg,transparent 0 calc(100% - 16px),#FF2A2A calc(100% - 16px) calc(100% - 12px),transparent calc(100% - 12px) calc(100% - 8px),#FF6A00 calc(100% - 8px) calc(100% - 5px),transparent calc(100% - 5px))',
    border:'1px solid #FF2A2A88',radius:'14px',frame:'#d9d9d9',slat:'#1d1d1d',slatLine:'#FF2A2A',slatOp:1,btn:'sport'},
  glass:{acc:'#ffffff',acc2:'#9fd6ff',txt:'#ffffff',font:'Inter,-apple-system,"Segoe UI",sans-serif',num:'Inter,-apple-system,"Segoe UI",sans-serif',
    bg:'rgba(255,255,255,.14)',deco:'background:linear-gradient(135deg,#ffffff30,transparent 40%)',
    border:'1px solid rgba(255,255,255,.4)',radius:'22px',frame:'#ffffff',slat:'#ffffffcc',slatLine:'#c7d2e0',slatOp:.95,btn:'glass'},
  cyber:{acc:'#FF2BD6',acc2:'#7B2BFF',txt:'#ffe6fb',font:'Orbitron,"Segoe UI",monospace',num:'Orbitron,"Segoe UI",monospace',
    bg:'linear-gradient(170deg,#1a0633,#2b0a4a 55%,#3d0a3a)',
    deco:'background:linear-gradient(transparent 62%,#FF2BD622 62%),repeating-linear-gradient(90deg,#FF2BD622 0 1px,transparent 1px 24px)',
    border:'1px solid #FF2BD688',radius:'16px',frame:'#FF2BD6',slat:'#2b0a4a',slatLine:'#FF2BD6',slatOp:.92,btn:'neon'}
};
const sscEsc=s=>String(s==null?'':s).replace(/[&<>"']/g,ch=>({'&':'&amp;','<':'&lt;','>':'&gt;','"':'&quot;',"'":'&#39;'}[ch]));
const sscOwn=(o,k)=>typeof k==='string'&&Object.prototype.hasOwnProperty.call(o,k)?o[k]:null; // config keys -> only real table entries
const sscNum=v=>{ const n=Number(v); return v!=null&&v!==''&&isFinite(n)?n:null; };
const sscClamp=v=>Math.max(0,Math.min(100,v));

class SonoffShutterCard extends HTMLElement {
  static getStubConfig(h){ const ks=h?Object.keys(h.states).filter(k=>k.startsWith('cover.')):[]; const e=ks.find(k=>/sonoff|ewelink/i.test(k))||ks[0]; return {entity:e||'cover.sonoff_shutter',style:'futuristic',travel_time_up:25,travel_time_down:23}; }
  setConfig(c){
    if(!c||!c.entity) throw new Error(SSC_TAG+': "entity" is required (a cover.* entity of a Sonoff / eWeLink shutter relay)');
    this.c=Object.assign({lang:'it',style:'futuristic',position_by_time:true,confirm:true},c);
    const up=sscNum(c.travel_time_up!=null?c.travel_time_up:c.travel_time), dn=sscNum(c.travel_time_down!=null?c.travel_time_down:c.travel_time);
    this._tu=up>0?up:(dn>0?dn:30); this._td=dn>0?dn:this._tu;          // seconds for a full run 0->100 / 100->0 (default 30 s)
    this._timed=true;                                                  // this card is dedicated to time-based relays
    this._lk=SSC_TAG+':'+c.entity;
    if(this._lkL!==this._lk){ this._lkL=this._lk; this._ps=undefined; this._lr=undefined; this._unsure=false; this._pend=null; clearTimeout(this._pt);
      let s=null; try{ s=JSON.parse(localStorage.getItem(this._lk)||'null'); }catch(e){}
      this._est=s&&sscNum(s.p)!=null?sscClamp(sscNum(s.p)):null;
      const sm=s&&s.m; this._m=this._timed&&sm&&sscNum(sm.t0)!=null&&sscNum(sm.p0)!=null&&sscNum(sm.tg)!=null&&(sm.d===1||sm.d===-1)
        ?{d:sm.d,p0:sscClamp(sscNum(sm.p0)),t0:sscNum(sm.t0),tg:sscClamp(sscNum(sm.tg)),id:sscNum(sm.id)||sscNum(sm.t0),s:sm.s?1:0}:null; // only numbers from storage
      const m=this._m; // a timed move to an intermediate target whose stop is sent by the card
      if(m&&m.s&&m.tg>0&&m.tg<100){
        if(this._now()>=this._end(m)){ this._m=null; this._est=m.d>0?100:0; this._unsure=true; this._save(); } // page was closed: no stop was sent, the relay ran to the end
        else this._armStop(m); } }
    if(!this.shadowRoot){ this.attachShadow({mode:'open'});
      const R=this.shadowRoot;
      R.addEventListener('click',e=>{ const b=e.target.closest('[data-a]');
        if(!b){ if(e.target.closest('.art,.nm')){ const ev=new Event('hass-more-info',{bubbles:true,composed:true}); ev.detail={entityId:this.c.entity}; this.dispatchEvent(ev);} return; }
        e.stopPropagation(); if(b.disabled) return; this._tap(b.dataset.a); });
      R.addEventListener('change',e=>{ if(e.target.matches('input[type=range]')){ this._drag=false; this._tap('set',Number(e.target.value)); } });
      R.addEventListener('input',e=>{ if(e.target.matches('input[type=range]')){ this._drag=true; const o=R.getElementById('pv'); if(o){ o.classList.remove('an'); o.textContent=e.target.value; } } });
    }
    this._k=null; if(this._h) this.hass=this._h;
  }
  getCardSize(){ return 3; }
  getGridOptions(){ return {columns:6, rows:'auto'}; }
  connectedCallback(){ if(this._h) { this._k=null; this.hass=this._h; } }
  disconnectedCallback(){ clearInterval(this._iv); this._iv=null; clearTimeout(this._pt); this._pend=null; clearTimeout(this._et); this._err=null;
    /* this._stopT (the stop sent after a timed move) is deliberately kept: it ends a move already
       running on the relay, so it must fire even if the user leaves the view meanwhile. */ }
  _now(){ return Date.now(); }
  _save(){ try{ localStorage.setItem(this._lk,JSON.stringify({p:Math.round((this._est==null?0:this._est)*10)/10,m:this._m})); }catch(e){} }
  _cur(){ const m=this._m; if(!m) return this._est==null?0:this._est;
    const T=m.d>0?this._tu:this._td, p=m.p0+m.d*100*(this._now()-m.t0)/(T*1000);
    return m.d>0?Math.min(p,m.tg):Math.max(p,m.tg); }
  _end(m){ return m.t0+Math.abs(m.tg-m.p0)/100*(m.d>0?this._tu:this._td)*1000; }
  _start(d,tg){ const p=this._cur(); if((d>0&&p>=tg-0.5)||(d<0&&p<=tg+0.5)){ return false; }
    const t=this._now(); this._m={d,p0:Math.round(p*10)/10,t0:t,tg,id:t}; this._est=p; this._unsure=false; this._save(); return true; }
  _finish(p){ if(this._m){ this._est=sscClamp(p!=null?p:this._cur()); this._m=null; this._q=this._now(); this._save(); } }
  _tick(){ if(!this._m){ clearInterval(this._iv); this._iv=null; return; }
    if(!this._sid&&this._now()>=this._end(this._m)){ this._finish(this._m.tg); this._k=null; if(this._h) this.hass=this._h; return; }
    const r=this.shadowRoot&&this.shadowRoot.querySelector('input[type=range]'); if(r&&!this._drag&&!this._pend) r.value=Math.round(this._cur()); }
  _rr(){ this._k=null; if(this._h) this.hass=this._h; }
  _svc(s,d,ent){ const h=this._h; if(!h) return; ent=ent||this.c.entity; this._q=this._now();
    Promise.resolve().then(()=>h.callService('cover',s,Object.assign({entity_id:ent},d||{}))).catch(e=>{
      if(ent!==this.c.entity) return;
      this._cancelStop(); this._finish(); this._err=String((e&&(e.message||e.code))||e||'?').slice(0,90);
      clearTimeout(this._et); this._et=setTimeout(()=>{ this._err=null; this._rr(); },6000); this._rr(); }); }
  _cancelStop(){ clearTimeout(this._stopT); this._stopT=null; this._sid=null; }
  _armStop(m){ // stop_cover when the timed move m reaches its target, only if m is still the move this card started
    this._cancelStop(); const tok=m.id||m.t0, ent=this.c.entity; m.s=1; this._sid=tok;
    this._stopT=setTimeout(()=>{ if(this._sid!==tok) return; this._stopT=null; this._sid=null;
      const same=this.c.entity===ent, cur=same?this._m:null;
      if(cur&&(cur.id||cur.t0)!==tok) return;
      this._svc('stop_cover',null,ent);
      if(cur) this._finish(m.tg);
      if(same) this._rr(); },Math.max(0,this._end(m)-this._now())); }
  _clrPend(){ this._pend=null; clearTimeout(this._pt); }
  _tap(a,v){
    if(!this._h) return;
    if(a==='cf'&&!this._pend) return;                     // stale confirm button: ignore
    const st=this._h.states[this.c.entity];
    if(!st||st.state==='unavailable'||st.state==='unknown'){ this._clrPend(); return this._rr(); }
    if(a==='stop'){ this._clrPend(); this._do('stop'); return this._rr(); }   // stop: always immediate, cancels any pending confirm
    if(this.c.confirm!==false){ const p=this._pend;
      if(a==='cf'||(p&&p.a===a&&a!=='set')){ a=p.a; v=p.v; this._clrPend(); }
      else { this._pend={a,v}; clearTimeout(this._pt); this._pt=setTimeout(()=>{ this._pend=null; this._rr(); },3000); return this._rr(); } }
    else if(a==='cf') return;
    this._do(a,v); this._rr();
  }
  _do(a,v){
    const st=this._h.states[this.c.entity]; const sf=st?Number(st.attributes.supported_features)||0:0;
    if(a==='up'||a==='down'){ this._cancelStop(); this._svc(a==='up'?'open_cover':'close_cover'); if(this._timed) this._start(a==='up'?1:-1,a==='up'?100:0); }
    else if(a==='stop'){ this._cancelStop(); this._svc('stop_cover'); this._finish(); }
    else if(a==='set'){ v=sscClamp(Number(v)); if(!isFinite(v)) return;
      if(this._timed&&(this.c.position_by_time||!(sf&4))){
        if(v>=100) return this._do('up'); if(v<=0) return this._do('down');
        const p=this._cur(); if(Math.abs(v-p)<1) return; const d=v>p?1:-1;
        this._cancelStop(); if(!this._start(d,v)) return; this._armStop(this._m); this._save(); this._svc(d>0?'open_cover':'close_cover');
      } else { this._svc('set_cover_position',{position:Math.round(v)}); if(this._timed){ const p=this._cur(); if(Math.abs(v-p)>=1) this._start(v>p?1:-1,v); } }
    }
  }
  _sync(st){ // update the estimate / movement from the entity
    const state=st.state, real=sscNum(st.attributes.current_position), prev=this._ps; this._ps=state;
    const realCh=real!=null&&real!==this._lr; this._lr=real;
    if(!this._timed){ this._m=null; this._est=real!=null?sscClamp(real):(state==='closed'?0:100); return; }
    if(this._m&&!this._sid&&this._now()>=this._end(this._m)) this._finish(this._m.tg); // a pending stop finishes its own move
    if(state==='unavailable'||state==='unknown'){ this._cancelStop(); if(this._m) this._finish(); return; }
    if(state==='opening'||state==='closing'){ const d=state==='opening'?1:-1;
      if(this._m&&this._m.d===d){ if(realCh&&prev!=null){ this._m=Object.assign({},this._m,{p0:sscClamp(real),t0:this._now()}); this._save(); } }
      else if(prev===state&&!this._m){} // same stale state after this card ended the move (e.g. its own stop): do not restart it
      else { this._cancelStop(); if(real!=null&&(!this._m||realCh)) { this._m=null; this._est=sscClamp(real); } this._start(d,d>0?100:0); }
      return; }
    if(realCh&&real!=null) this._unsure=false;
    if(prev==='opening'||prev==='closing') this._cancelStop(); // stopped from outside
    if(this._m){ // static state while we think it moves
      if(prev==='opening'||prev==='closing') this._finish(real!=null?real:(state==='closed'?0:null));
      else if(realCh&&prev!=null&&real!==this._m.p0) this._m=Object.assign({},this._m,{p0:sscClamp(real),t0:this._now()});
      return; }
    if(real==null&&prev!=null&&prev!==state&&this._now()-(this._q||0)>4000){ // static change from outside (eWeLink app, wall switch): the relay started a full run
      if(state==='closed'&&this._cur()>0.5){ this._cancelStop(); this._start(-1,0); return; }
      if(state==='open'&&prev==='closed'&&this._cur()<99.5){ this._cancelStop(); this._start(1,100); return; } }
    const old=this._est;
    // relays without feedback keep a stale open/closed state: trust the estimate, use the state only when nothing is known
    this._est=real!=null?sscClamp(real):this._est==null?(state==='closed'?0:100):this._est;
    if(old!==this._est) this._save();
  }
  set hass(h){
    this._h=h; if(!this.c) return; const c=this.c, st=h.states[c.entity];
    const T=sscOwn(SSC_T,c.lang)||SSC_T.it, S=sscOwn(SSC_STYLES,c.style)||SSC_STYLES.futuristic;
    const state=st?st.state:'unavailable', na=state==='unavailable'||state==='unknown';
    if(st) this._sync(st);
    if(na&&this._pend) this._clrPend();
    const m=this._m, live=!!m, pos=this._cur();
    const moving=live||state==='opening'||state==='closing';
    const dir=live?(m.d>0?'opening':'closing'):state;
    const night=!!(h.states['sun.sun']&&h.states['sun.sun'].state==='below_horizon');
    const name=c.name||(st&&st.attributes.friendly_name)||c.entity;
    const pend=this._pend, err=this._err;
    const k=[err,this._unsure,state,live?[m.d,m.p0,m.t0,m.tg].join(','):Math.round(pos),night,name,c.style,c.lang,pend?pend.a+pend.v:''].join('|');
    if(live&&!this._iv) this._iv=setInterval(()=>this._tick(),1000);
    if(k===this._k) return; this._k=k;
    // animation of a time-based move: from the position at t0 to the target, started in the past (negative delay)
    let an='', durS=0, delS=0, from=pos, to=pos;
    if(live){ durS=Math.abs(m.tg-m.p0)/100*(m.d>0?this._tu:this._td); delS=(this._now()-m.t0)/1000; from=m.p0; to=m.tg; an=`${durS.toFixed(2)}s linear -${delS.toFixed(2)}s 1 forwards`; }
    const label=err?'⚠ '+T.err+': '+err:na?T.unavailable:moving?T[dir]+(live&&m.tg>0&&m.tg<100?' → '+Math.round(m.tg)+'%':''):pos<=0?T.closed:pos>=100?T.open:T.partial+' '+Math.round(pos)+'%';
    const acc=S.acc, sv=Math.round(Number(pend&&pend.a==='set'?pend.v:pos))||0;
    const btnCss={
      neon:`border:1.5px solid ${acc};color:${acc};background:${acc}14;box-shadow:0 0 10px ${acc}55,inset 0 0 10px ${acc}22;border-radius:10px`,
      metal:`border:2px solid #1a1a1a;color:#1a1a1a;background:linear-gradient(#f0d27a,#b88a2a);box-shadow:inset 0 1px 0 #fff8,0 2px 0 #000a;border-radius:6px`,
      sport:`border:none;color:#fff;background:linear-gradient(135deg,${acc},${S.acc2});transform:skewX(-12deg);border-radius:4px;box-shadow:0 0 12px ${acc}66`,
      glass:`border:1px solid #ffffff66;color:#fff;background:#ffffff26;backdrop-filter:blur(8px);border-radius:14px`
    }[S.btn];
    const btn=(a,ic,t)=>`<button class="b${pend&&pend.a===a?' pd':''}${live&&((a==='up'&&m.d>0)||(a==='down'&&m.d<0))?' on':''}" data-a="${sscEsc(a)}" title="${sscEsc(t)}" ${na?'disabled':''}>${ic}</button>`;
    const trk=c.style==='industrial'?'#1a1a1a':'#ffffff22';
    this.shadowRoot.innerHTML=`<style>
      ha-card{display:block;position:relative;overflow:hidden;padding:14px;color:${S.txt};font-family:${S.font};background:${S.bg};border:${S.border};border-radius:${S.radius};
        ${c.style==='glass'?'backdrop-filter:blur(18px);-webkit-backdrop-filter:blur(18px);':''}box-shadow:0 0 ${moving?24:14}px ${acc}${moving?'66':'2a'}}
      ha-card::before{content:'';position:absolute;inset:0;${S.deco};pointer-events:none}
      ${c.style==='futuristic'||c.style==='cyber'?`ha-card::after{content:'';position:absolute;left:0;right:0;height:40%;top:-40%;background:linear-gradient(180deg,transparent,${acc}14,transparent);animation:scan 4s linear infinite;pointer-events:none}`:''}
      ${c.style==='industrial'&&moving?`.hz{position:absolute;left:0;right:0;bottom:0;height:7px;background:repeating-linear-gradient(-45deg,#E0A800 0 10px,#111 10px 20px);animation:hz 1s linear infinite;background-size:28px 7px}`:'.hz{display:none}'}
      .row{display:flex;gap:12px;align-items:center;position:relative;z-index:1}
      .art{flex:0 0 40%;max-width:150px;cursor:pointer} .art svg{width:100%;height:auto;display:block}
      .info{flex:1;min-width:0}
      .nm{font-size:11px;letter-spacing:2px;text-transform:uppercase;opacity:.75;cursor:pointer;white-space:nowrap;overflow:hidden;text-overflow:ellipsis;font-weight:700}
      .pc{font:900 40px/1 ${S.num};margin:6px 0 2px;color:${c.style==='glass'?'#fff':acc};${c.style==='sport'?'font-style:italic;':''}text-shadow:0 0 ${c.style==='industrial'||c.style==='glass'?0:12}px ${acc};white-space:nowrap}
      .pc small{font-size:16px;opacity:.7;margin-left:2px}
      .pc .es{font:700 9px/1 ${S.font};letter-spacing:1.5px;text-transform:uppercase;opacity:.6;margin-left:6px;text-shadow:none;vertical-align:middle;font-style:normal}
      #pv.an{--ssc-p:${Math.round(to)};animation:pp ${an};counter-reset:p var(--ssc-p)} #pv.an::before{content:counter(p)}
      .lb{font-size:12px;letter-spacing:1px;text-transform:uppercase;opacity:.85;min-height:15px;font-weight:700;white-space:nowrap;overflow:hidden;text-overflow:ellipsis}
      .lb.er{color:${c.style==='industrial'?'#ff5a4f':S.acc2};opacity:1}
      .lb.mv{color:${acc};animation:bs 1.2s infinite;opacity:1}
      .bts{display:flex;gap:6px;margin-top:10px}
      .b{all:unset;cursor:pointer;flex:1;text-align:center;padding:7px 0;font:700 15px ${S.font};${btnCss};transition:filter .2s}
      .b:active{filter:brightness(1.35)} .b.on{animation:gw 1.2s ease-in-out infinite} .b[disabled]{opacity:.35;cursor:default}
      .b.pd{outline:2px solid ${S.acc2};outline-offset:2px;animation:bs .7s infinite}
      .cf{all:unset;cursor:pointer;display:block;box-sizing:border-box;width:100%;position:relative;z-index:2;margin-top:8px;padding:6px 8px;text-align:center;font:700 11px/1.2 ${S.font};letter-spacing:1px;text-transform:uppercase;
        color:${c.style==='industrial'?'#1a1a1a':S.txt};background:${c.style==='industrial'?'#E0A800':S.acc2+'33'};border:1px solid ${S.acc2};border-radius:8px;animation:bs 1s infinite}
      input[type=range]{-webkit-appearance:none;appearance:none;width:100%;height:6px;border-radius:3px;margin:12px 0 2px;outline:none;position:relative;z-index:1;
        --ssc-f:${sv}%;background:linear-gradient(90deg,${acc} 0 var(--ssc-f),${trk} var(--ssc-f) 100%)}
      input.an{--ssc-f:${Math.round(to)}%;animation:pf ${an}}
      input[type=range]::-webkit-slider-thumb{-webkit-appearance:none;width:18px;height:18px;border-radius:${c.style==='industrial'?'3px':'50%'};background:${c.style==='industrial'?'linear-gradient(#f0d27a,#b88a2a)':'#fff'};border:2px solid ${acc};box-shadow:0 0 8px ${acc};cursor:pointer}
      input[type=range]::-moz-range-thumb{width:16px;height:16px;border-radius:50%;background:#fff;border:2px solid ${acc}}
      @keyframes scan{to{top:110%}} @keyframes bl{50%{opacity:.35}} @keyframes bs{50%{opacity:.62}} @keyframes gw{0%,100%{filter:brightness(1.15)}50%{filter:brightness(1.6) drop-shadow(0 0 6px ${acc})}} @keyframes hz{to{background-position:28px 0}}
      @keyframes pp{from{--ssc-p:${Math.round(from)}}to{--ssc-p:${Math.round(to)}}}
      @keyframes pf{from{--ssc-f:${Math.round(from)}%}to{--ssc-f:${Math.round(to)}%}}
      @keyframes sl{from{transform:translateY(${(-1.06*from).toFixed(2)}px)}to{transform:translateY(${(-1.06*to).toFixed(2)}px)}}
      .sl.an{animation:sl ${an}}
      @keyframes sh{0%,100%{transform:translateY(0)}50%{transform:translateY(${dir==='opening'?-1.2:1.2}px)}}
      @keyframes ar{0%{opacity:0;transform:translateY(${dir==='opening'?6:-6}px)}50%{opacity:1}100%{opacity:0;transform:translateY(${dir==='opening'?-6:6}px)}}
      .mvg{animation:sh .5s ease-in-out infinite} .arw{animation:ar 1s linear infinite}
      @keyframes tw{50%{opacity:.2}} .star{animation:tw 2.5s ease-in-out infinite}
    </style><ha-card><span class="hz"></span>
      <div class="row"><div class="art">${this.win(S,pos,night,moving,dir,live?{from,to}:null)}</div>
      <div class="info"><div class="nm">${sscEsc(name)}</div><div class="pc">${na?'—':`<span id="pv"${live?' class="an"':''}>${live?'':Math.round(pos)}</span><small>%</small>${this._timed&&(this._lr==null||this._unsure)?`<span class="es">${sscEsc(T.est)}</span>`:''}`}</div>
        <div class="lb ${err?'er':moving&&!na?'mv':''}" title="${sscEsc(label)}">${sscEsc(label)}</div>
        <div class="bts">${btn('up','▲',T.up)}${btn('stop','■',T.stop)}${btn('down','▼',T.down)}</div></div></div>
      ${pend?`<button class="cf" data-a="cf"${na?' disabled':''}>${sscEsc(T.confirm)}${pend.a==='set'?' · '+Math.round(Number(pend.v))+'%':''}</button>`:''}
      <input type="range" min="0" max="100" step="1" value="${sv}"${live&&!pend?' class="an"':''} ${na?'disabled':''}>
    </ha-card>`;
  }
  win(S,pos,night,moving,dir,anim){
    const gx=16, gy=18, gw=88, gh=106, off=gh*pos/100;
    const sky=night?['#0b1030','#26305e']:['#4aa3ff','#bfe3ff'];
    let stars=''; if(night) [[30,30],[52,24],[80,36],[94,28],[40,50],[70,46]].forEach(([x,y],i)=>stars+=`<circle cx="${x}" cy="${y}" r=".9" fill="#fff" class="star" style="animation-delay:-${i*.4}s"/>`);
    // full curtain of slats covering the glass, slid up by "off" (CSS transform, animatable)
    let slats=''; const n=Math.ceil(gh/6);
    for(let i=0;i<n;i++){ const y=gy+gh-(i+1)*6; slats+=`<rect x="${gx}" y="${y.toFixed(1)}" width="${gw}" height="6" fill="${S.slat}" opacity="${S.slatOp}"/><line x1="${gx}" y1="${(y+5.4).toFixed(1)}" x2="${gx+gw}" y2="${(y+5.4).toFixed(1)}" stroke="${S.slatLine}" stroke-width="${S.btn==='neon'?.9:.7}" ${S.btn==='neon'?`style="filter:drop-shadow(0 0 2px ${S.slatLine})"`:''}/>`; }
    const arrow=moving?`<g class="arw"><path d="${dir==='opening'?'M60 64 l-7 8 h14 Z':'M60 80 l-7 -8 h14 Z'}" fill="${S.acc}" style="filter:drop-shadow(0 0 4px ${S.acc})"/></g>`:'';
    return `<svg viewBox="0 0 120 140"><defs><linearGradient id="sk" x1="0" y1="0" x2="0" y2="1"><stop offset="0" stop-color="${sky[0]}"/><stop offset="1" stop-color="${sky[1]}"/></linearGradient><clipPath id="gl"><rect x="${gx}" y="${gy}" width="${gw}" height="${gh}"/></clipPath></defs>
      <rect x="8" y="4" width="104" height="132" rx="${S.btn==='glass'?10:4}" fill="none" stroke="${S.frame}" stroke-width="3" ${S.btn==='neon'?`style="filter:drop-shadow(0 0 4px ${S.frame})"`:''}/>
      <g clip-path="url(#gl)">
        <rect x="${gx}" y="${gy}" width="${gw}" height="${gh}" fill="url(#sk)"/>${stars}
        ${night?`<circle cx="84" cy="40" r="9" fill="#f1f3ff"/><circle cx="88" cy="37" r="8" fill="${sky[0]}"/>`:`<circle cx="84" cy="42" r="10" fill="#FFD84A" style="filter:drop-shadow(0 0 6px #FFC93C)"/>`}
        <path d="M16 112 q22 -16 44 -4 q22 -14 44 0 V124 H16 Z" fill="${night?'#16224a':'#3d9a4a'}"/>
        <line x1="60" y1="${gy}" x2="60" y2="${gy+gh}" stroke="${S.frame}" stroke-width="1.5" opacity=".6"/>
        <g class="${moving&&!anim?'mvg':''}"><g class="sl${anim?' an':''}" style="transform:translateY(${(-off).toFixed(2)}px)">${slats}<rect x="${gx}" y="${gy+gh-3}" width="${gw}" height="3" fill="${S.slatLine}"/></g></g>
        ${arrow}
      </g>
      <rect x="6" y="4" width="108" height="14" rx="3" fill="${S.btn==='glass'?'#ffffff55':S.slat}" stroke="${S.frame}" stroke-width="1.5"/>
      <rect x="4" y="124" width="112" height="6" rx="2" fill="${S.frame}" opacity=".8"/></svg>`;
  }
}
if(!customElements.get(SSC_TAG)) customElements.define(SSC_TAG,SonoffShutterCard);
window.customCards=window.customCards||[];
if(!window.customCards.some(x=>x.type===SSC_TAG)) window.customCards.push({type:SSC_TAG,name:'Sonoff Shutter Card',preview:true,description:'Animated shutter card for time-based Sonoff / eWeLink relays (open/close/stop only): estimated position, stop at a percentage, 5 styles'});
console.info(`%c SONOFF-SHUTTER-CARD %c v${SSC_VERSION} `,'color:#020814;background:#00E5FF;font-weight:700','color:#00E5FF;background:#020814');
