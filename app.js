/* O Sertão é Notícia - app. Dados: config.js (padrão) + painel (Firebase, doc config/osen-app) */
(async () => {
const $ = id => document.getElementById(id);
const esc = s => String(s ?? '').replace(/[&<>"']/g, c => ({'&':'&amp;','<':'&lt;','>':'&gt;','"':'&quot;',"'":'&#39;'}[c]));
const store = { get(k){ try{ return localStorage.getItem('sen_'+k) }catch{ return null } }, set(k,v){ try{ localStorage.setItem('sen_'+k,v) }catch{} } };
const I = {
  play:'<svg viewBox="0 0 24 24" fill="currentColor" aria-hidden="true"><path d="M7 4v16l13-8z"/></svg>',
  pause:'<svg viewBox="0 0 24 24" fill="currentColor" aria-hidden="true"><path d="M6 4h4v16H6zM14 4h4v16h-4z"/></svg>',
  info:'<svg viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="2.2" aria-hidden="true"><circle cx="12" cy="12" r="9"/><path d="M12 11v6M12 7.5v.5"/></svg>',
  share:'<svg viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="2.2" aria-hidden="true"><circle cx="18" cy="5" r="3"/><circle cx="6" cy="12" r="3"/><circle cx="18" cy="19" r="3"/><path d="M8.6 13.5l6.8 4M15.4 6.5l-6.8 4"/></svg>',
  back:'<svg viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="2.4" aria-hidden="true"><path d="M15 5l-7 7 7 7"/></svg>',
  x:'<svg viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="2.6" aria-hidden="true"><path d="M6 6l12 12M18 6L6 18"/></svg>',
  up:'<svg viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="2.4" aria-hidden="true"><path d="M4 9V4h5M20 15v5h-5M4 4l6 6M20 20l-6-6"/></svg>'
};
function toast(t){ const el = $('toast'); el.textContent = t; el.classList.add('on'); clearTimeout(toast.t); toast.t = setTimeout(() => el.classList.remove('on'), 2200) }

/* ---------- dados ---------- */
const DEF = window.APP_CONFIG || {};
let D = {
  site: DEF.noticias?.site || '',
  tv: DEF.tv || {}, radio: DEF.radio || {},
  playlists: DEF.conteudos?.playlists || [], destaques: DEF.conteudos?.destaques || [],
  audios: DEF.conteudos?.audios || [], audiosTitulo: DEF.conteudos?.audiosTitulo || 'Áudios',
  youtubeApiKey: DEF.conteudos?.youtubeApiKey || ''
};
async function remote(){
  const fb = DEF.firebase; if(!fb?.projectId) return null;
  const url = `https://firestore.googleapis.com/v1/projects/${fb.projectId}/databases/(default)/documents/config/${DEF.firebaseDoc||'osen-app'}?key=${fb.apiKey}`;
  const ctl = new AbortController(); const t = setTimeout(() => ctl.abort(), 3500);
  try{ const r = await fetch(url, { signal: ctl.signal, cache: 'no-store' }); if(!r.ok) return null; const j = await r.json(); return JSON.parse(j.fields?.json?.stringValue || 'null') }
  catch{ return null } finally{ clearTimeout(t) }
}
try{ const cached = JSON.parse(store.get('cfg') || 'null'); if(cached) D = { ...D, ...cached } }catch{}
const fresh = await remote();
if(fresh){ D = { ...D, ...fresh }; store.set('cfg', JSON.stringify(fresh)) }
/* programação antiga de exemplo (com "TROCAR") salva por engano: usa a do config.js */
for(const k of ['tv','radio']){ const pr = D[k]?.programacao; if(!pr?.length || pr.some(x => /TROCAR/i.test(x.apresentador||''))) D[k] = { ...D[k], programacao: DEF[k]?.programacao || [] } }

/* ---------- navegação ---------- */
const VIEWS = ['noticias','tv','radio','conteudos','programa'];
let current = null;
const navBtns = [...document.querySelectorAll('[data-go]')];
navBtns.forEach(b => b.addEventListener('click', () => go(b.dataset.go)));
function go(h){ if(location.hash !== '#'+h) location.hash = h; else route() }
function route(){
  const h = location.hash.slice(1) || store.get('tab') || 'noticias';
  let v = h.startsWith('p-') ? 'programa' : h;
  if(!VIEWS.includes(v)) v = 'noticias';
  if(v === 'programa' && !Prog.open(h.slice(2))) v = 'conteudos';
  current = v; document.body.dataset.v = v;
  VIEWS.forEach(x => $('v-'+x).classList.toggle('on', x === v));
  const tab = v === 'programa' ? 'conteudos' : v;
  navBtns.forEach(b => b.setAttribute('aria-current', b.dataset.go === tab));
  if(v !== 'programa') store.set('tab', v);
  if(v === 'noticias' && !$('newsFrame').src){ News.loading(); $('newsFrame').src = D.site }
  if(v !== 'programa') $('v-'+v).scrollTop = 0;
  TV.place(); Mini.update(); onScroll();
}
/* barra de carregamento das matérias (o site avisa quando começa a abrir outra página) */
const News = (() => {
  const bar = $('newsBar'), fr = $('newsFrame'); let t;
  const loading = () => { clearTimeout(t); bar.className = ''; void bar.offsetWidth; bar.className = 'on' };
  const done = () => { bar.className = 'on done'; clearTimeout(t); t = setTimeout(() => bar.className = '', 700) };
  fr.addEventListener('load', done);
  addEventListener('message', e => { let o = ''; try{ o = new URL(D.site).origin }catch{} if(e.origin === o && e.data && e.data.osen === 'loading') loading() });
  return { loading };
})();
addEventListener('hashchange', route);
const header = $('top');
function onScroll(){ const el = $('v-'+current); header.classList.toggle('solid', !!el && el.scrollTop > 40) }
VIEWS.forEach(v => $('v-'+v).addEventListener('scroll', onScroll, { passive: true }));
async function share(title, hash){
  const url = location.href.split('#')[0] + (hash ? '#'+hash : '');
  try{ if(navigator.share){ await navigator.share({ title, url }); return } }catch{ return }
  try{ await navigator.clipboard.writeText(url); toast('Link copiado') }catch{ toast(url) }
}

/* ---------- programação ---------- */
const DAYN = ['dom','seg','ter','qua','qui','sex','sab'];
const DAYL = ['Domingo','Segunda','Terça','Quarta','Quinta','Sexta','Sábado'];
const DAYS = ['Dom','Seg','Ter','Qua','Qui','Sex','Sáb'];
function daysOf(d){
  d = String(d||'todos').toLowerCase().normalize('NFD').replace(/[̀-ͯ]/g,'');
  if(d === 'todos') return [0,1,2,3,4,5,6];
  if(d === 'fds') return [0,6];
  const out = new Set();
  d.split(',').map(s => s.trim()).forEach(p => {
    const [a,b] = p.split('-').map(x => DAYN.indexOf(x.trim().slice(0,3)));
    if(a < 0) return;
    if(b === undefined || b < 0) out.add(a); else for(let i=a;;i=(i+1)%7){ out.add(i); if(i===b) break }
  });
  return [...out];
}
const mins = t => { const [h,m] = String(t||'0:0').split(':').map(Number); return h*60+(m||0) };
const dayList = (list, day) => (list||[]).filter(p => daysOf(p.dias).includes(day)).sort((a,b) => mins(a.inicio)-mins(b.inicio));
function timeline(list){
  // devolve [agora, a seguir, na sequência] com dia relativo
  const n = new Date(), d = n.getDay(), m = n.getHours()*60+n.getMinutes();
  const items = [];
  for(let k=-1;k<8;k++){ const day=(d+k+7)%7; dayList(list, day).forEach(p => { let s=mins(p.inicio)+k*1440, e=mins(p.fim)+k*1440; if(e<=s) e+=1440; items.push({p,s,e,k}) }) }
  items.sort((a,b) => a.s-b.s);
  const now = items.find(x => x.s <= m && m < x.e) || null;
  const next = items.filter(x => x.s > m);
  return { now, next: next.slice(0,2) };
}
const quando = x => x.k===0 ? x.p.inicio : x.k===1 ? `amanhã, ${x.p.inicio}` : `${DAYL[(new Date().getDay()+x.k)%7]}, ${x.p.inicio}`;
const pres = p => p.apresentador && !/TROCAR/i.test(p.apresentador) ? p.apresentador : '';
function nowCards(list, fallback){
  const t = timeline(list);
  const c = (lbl, x, on) => `<div><small class="${on?'on':''}">${lbl}</small><b>${esc(x ? x.p.titulo : fallback)}</b><span>${x ? (on ? `até ${esc(x.p.fim)}${pres(x.p)?' · '+esc(pres(x.p)):''}` : esc(quando(x))) : ''}</span></div>`;
  return `<div class="now" style="grid-template-columns:repeat(3,minmax(0,1fr))">${c('Agora', t.now, true)}${c('A seguir', t.next[0])}${c('Na sequência', t.next[1])}</div>`;
}
function schedule(el, list){
  const today = new Date().getDay(); let sel = today;
  const order = [1,2,3,4,5,6,0];
  const draw = () => {
    const t = timeline(list);
    el.querySelector('.days').innerHTML = order.map(d => `<button aria-pressed="${d===sel}" data-d="${d}">${d===today?'Hoje':DAYL[d]}</button>`).join('');
    const items = dayList(list, sel);
    el.querySelector('.sched').innerHTML = items.length ? items.map(p => `<li class="${t.now && t.now.p===p && sel===today?'cur':''}"><time>${esc(p.inicio)}</time><div><b>${esc(p.titulo)}</b><small>${pres(p)?'com '+esc(pres(p))+' · ':''}${p.info?esc(p.info)+' · ':''}até ${esc(p.fim)}</small></div></li>`).join('') : '<li><time>—</time><div><b>Programação contínua</b><small>Sem programas cadastrados neste dia</small></div></li>';
  };
  el.querySelector('.days').addEventListener('click', e => { const b = e.target.closest('button'); if(b){ sel = +b.dataset.d; draw() } });
  draw(); return draw;
}

/* ---------- HLS ---------- */
function attach(media, url, onFatal){
  if(media._hls){ media._hls.destroy(); media._hls = null }
  if(/\.m3u8(\?|$)/i.test(url)){
    const ios = /iPad|iPhone|iPod/.test(navigator.userAgent) || (navigator.platform === 'MacIntel' && navigator.maxTouchPoints > 1);
    const native = media.canPlayType('application/vnd.apple.mpegurl');
    if(native && (ios || !(window.Hls && Hls.isSupported()))){ media.src = url; return }
    if(window.Hls && Hls.isSupported()){
      const h = new Hls({ lowLatencyMode: true, backBufferLength: 30 });
      h.on(Hls.Events.ERROR, (_, d) => { if(d.fatal){ if(d.type === Hls.ErrorTypes.NETWORK_ERROR) setTimeout(() => h.startLoad(), 3000); else if(d.type === Hls.ErrorTypes.MEDIA_ERROR) h.recoverMediaError(); else onFatal && onFatal() } });
      h.loadSource(url); h.attachMedia(media); media._hls = h; return;
    }
  }
  media.src = url;
}
const fixPls = u => { const m = String(u||'').match(/^(https?:\/\/[^/]+)\/listen\.pls(?:\?sid=(\d+))?/i); return m ? `${m[1]}/stream?sid=${m[2]||1}` : u };

/* ---------- TV ---------- */
const TV = (() => {
  const c = D.tv;
  const v = document.createElement('video');
  v.playsInline = true; v.controls = true; v.preload = 'none'; v.setAttribute('playsinline','');
  const wrap = document.createElement('div'); wrap.id = 'tvMini';
  wrap.innerHTML = `<button class="ib" id="tvMiniX" aria-label="Fechar TV" style="right:5px">${I.x}</button><span class="bd live">AO VIVO</span>`;
  document.querySelector('main').appendChild(wrap);
  let started = false;
  $('v-tv').innerHTML = `
    <div style="padding:calc(var(--top) + 66px) var(--pad) 14px"><h1 style="font-size:clamp(26px,6vw,40px);font-weight:800;letter-spacing:-.02em">TV ao vivo</h1></div>
    <div id="ytBanner" style="max-width:1400px;margin:0 auto"></div>
    <div class="screen" id="tvScreen" style="max-width:1400px;margin:0 auto">
      <span class="bd live">AO VIVO</span>
      <button id="tvCover" aria-label="Assistir à TV ao vivo" style="position:absolute;inset:0;z-index:1;border:0;padding:0;background:#fff center/contain no-repeat;display:grid;place-items:center">
        <img src="logo-preta.png" alt="" style="position:absolute;left:0;right:0;top:12%;margin:0 auto;height:66%;width:auto">
        <span style="position:absolute;right:16px;bottom:16px;width:64px;height:64px;border-radius:50%;background:#000;color:#fff;display:grid;place-items:center;box-shadow:0 8px 24px #0006">${I.play.replace('<svg','<svg style="width:28px;height:28px;margin-left:3px"')}</span>
      </button>
    </div>
    <div style="padding:16px var(--pad) 0;max-width:1400px;margin:0 auto">
      <div class="badges"><span class="bd w">Canal de TV</span><span class="meta">${esc(c.generos||'')}</span></div>
      <h2 style="font-size:22px;font-weight:800;margin-top:6px">${esc(c.nome||'TV')}</h2>
      ${c.descricao?`<p class="meta" style="margin-top:4px;max-width:760px">${esc(c.descricao)}</p>`:''}
    </div>
    <div id="tvNow" style="max-width:1400px;margin:0 auto"></div>
    <section class="row" id="tvProg" style="max-width:1400px;margin:0 auto"><h2>Programação</h2><div class="days"></div><ul class="sched"></ul></section>
    <footer><img src="logo-branca.png" alt=""><span>TV O Sertão é Notícia</span></footer>`;
  const screen = $('tvScreen');
  function home(){ return current === 'tv' }
  function place(){
    const playing = started && !v.paused;
    if(home() || !started){ if(v.parentNode !== screen) screen.appendChild(v); v.controls = true; wrap.style.display = 'none' }
    else if(playing || v.parentNode === wrap){ if(v.parentNode !== wrap) wrap.appendChild(v); v.controls = false; wrap.style.display = 'block'; if(!pos) wrap.style.bottom = `calc(var(--nav) + var(--bot) + ${Mini.on() ? 78 : 10}px)`; if(!pos && matchMedia('(min-width:900px)').matches) wrap.style.bottom = Mini.on() ? '96px' : '24px' }
    if(v.paused === false) v.play().catch(()=>{});
  }
  function start(){
    if(!c.sinal){ toast('Sinal da TV não configurado'); return }
    $('tvCover').hidden = true; started = true;
    if(!v.src && !v._hls) attach(v, c.sinal, () => toast('O sinal da TV está fora do ar no momento'));
    v.play().catch(() => {});
  }
  $('tvCover').onclick = start;
  v.addEventListener('play', () => { if(!rdAudio.paused) rdAudio.pause(); place() });
  $('tvMiniX').onclick = e => { e.stopPropagation(); v.pause(); screen.appendChild(v); v.controls = true; wrap.style.display = 'none' };
  // arrastar a miniatura para qualquer lugar da tela
  let drag = null, moved = false, pos = null;
  wrap.style.touchAction = 'none';
  wrap.addEventListener('pointerdown', e => { if(e.target.closest('#tvMiniX')) return; const r = wrap.getBoundingClientRect(), m = wrap.parentNode.getBoundingClientRect(); drag = { dx: e.clientX - r.left, dy: e.clientY - r.top, m }; moved = false; wrap.setPointerCapture(e.pointerId) });
  wrap.addEventListener('pointermove', e => { if(!drag) return; const { m } = drag;
    const x = Math.min(Math.max(e.clientX - m.left - drag.dx, 6), m.width - wrap.offsetWidth - 6), y = Math.min(Math.max(e.clientY - m.top - drag.dy, 6), m.height - wrap.offsetHeight - 6);
    if(!moved && Math.abs(x - (wrap.offsetLeft)) + Math.abs(y - wrap.offsetTop) < 8) return;
    moved = true; pos = { x, y }; Object.assign(wrap.style, { left: x+'px', top: y+'px', right: 'auto', bottom: 'auto', transition: 'none' }) });
  const end = () => { if(!drag) return; const m = drag.m; drag = null;
    if(moved && pos){ pos.x = pos.x + wrap.offsetWidth/2 < m.width/2 ? 10 : m.width - wrap.offsetWidth - 10; wrap.style.transition = 'left .2s'; wrap.style.left = pos.x + 'px' } };
  wrap.addEventListener('pointerup', end); wrap.addEventListener('pointercancel', end);
  wrap.addEventListener('click', e => { if(moved){ moved = false; return } if(!e.target.closest('#tvMiniX')) go('tv') });
  addEventListener('resize', () => { if(pos){ const m = wrap.parentNode.getBoundingClientRect(); pos.y = Math.min(pos.y, m.height - wrap.offsetHeight - 6); wrap.style.top = pos.y + 'px'; wrap.style.left = (pos.x > m.width/2 - wrap.offsetWidth/2 ? m.width - wrap.offsetWidth - 10 : 10) + 'px' } });
  screen.appendChild(v);
  const upd = () => { $('tvNow').innerHTML = nowCards(c.programacao, c.nome || 'Programação ao vivo') };
  const draw = schedule($('tvProg'), c.programacao);
  upd(); setInterval(() => { upd(); draw() }, 60000);
  return { place, start, video: v, pause(){ if(!v.paused) v.pause(); if(v.parentNode === wrap){ screen.appendChild(v); v.controls = true; wrap.style.display = 'none' } } };
})();

/* ---------- Rádio ---------- */
const rdAudio = $('rdAudio');
const Radio = (() => {
  const c = D.radio; const url = fixPls(c.sinal);
  $('v-radio').innerHTML = `
    <div class="ch"><div class="blur" style="background-image:url(logo-branca.png)"></div>
      <div class="in">
        <div style="grid-column:1/-1"><h1 style="margin:0">Rádio ao vivo</h1></div>
        <div class="poster" style="justify-self:center">${'<img src="logo-preta.png" alt="">'}</div>
        <div style="text-align:center" class="rinfo">
          <div class="badges" style="justify-content:center"><span class="bd live">AO VIVO</span><span class="bd">Rádio</span>${c.frequencia?`<span class="bd">${esc(c.frequencia)}</span>`:''}</div>
          <h2 style="font-size:24px;font-weight:800;margin-top:8px">${esc(c.nome||'Rádio')}</h2>
          <p class="meta" id="rdNow" style="margin-top:2px"></p>
          <div class="btns" style="justify-content:center;margin-top:16px"><button class="btn" id="rdPlay" style="min-width:190px"></button></div>
        </div>
      </div></div>
    <div id="rdTl"></div>
    <section class="row" id="rdProg"><h2>Programação</h2><div class="days"></div><ul class="sched"></ul></section>
    <footer><img src="logo-branca.png" alt=""><span>${esc(c.nome||'')}</span></footer>`;
  const st = document.createElement('style'); st.textContent = '@media(min-width:900px){.rinfo{text-align:left!important}.rinfo .badges,.rinfo .btns{justify-content:flex-start!important}}'; document.head.appendChild(st);
  $('miniName').textContent = c.nome || 'Rádio';
  const setBtn = () => { const on = !rdAudio.paused;
    $('rdPlay').innerHTML = on ? `${I.pause} Pausar <span class="eq"><i></i><i></i><i></i><i></i></span>` : `${I.play} Ouvir ao vivo`;
    $('miniBtn').innerHTML = on ? I.pause : I.play; Mini.update(); TV.place() };
  async function toggle(){
    if(!url){ toast('Link da rádio não configurado'); return }
    if(!rdAudio.paused){ rdAudio.pause(); return }
    rdAudio.removeAttribute('src'); if(rdAudio._hls){ rdAudio._hls.destroy(); rdAudio._hls = null }
    attach(rdAudio, url);
    try{ await rdAudio.play() }catch{ toast('Não foi possível tocar a rádio agora') }
  }
  rdAudio.addEventListener('play', () => { TV.pause(); setBtn() });
  rdAudio.addEventListener('pause', setBtn);
  rdAudio.addEventListener('error', () => { if(rdAudio.getAttribute('src')){ toast('A transmissão caiu. Toque para reconectar'); setBtn() } });
  $('rdPlay').onclick = toggle; $('miniBtn').onclick = toggle;
  $('mini').addEventListener('click', e => { if(!e.target.closest('button')) go('radio') });
  const upd = () => { const t = timeline(c.programacao); const now = t.now ? t.now.p.titulo : 'Programação musical';
    $('rdNow').textContent = 'No ar: ' + now; $('miniNow').textContent = now; $('rdTl').innerHTML = nowCards(c.programacao, 'Programação musical');
    if('mediaSession' in navigator) navigator.mediaSession.metadata = new MediaMetadata({ title: now, artist: c.nome || '', artwork: [{ src: 'icon-512.png', sizes: '512x512', type: 'image/png' }] }) };
  const draw = schedule($('rdProg'), c.programacao);
  upd(); setInterval(() => { upd(); draw() }, 60000);
  return { toggle, setBtn };
})();
const Mini = { on: () => !rdAudio.paused && current !== 'radio', update(){ $('mini').classList.toggle('on', Mini.on()) } };
Radio.setBtn();

/* ---------- Catálogo ---------- */
const SNAP = window.CATALOGO_YT || {};
const listId = s => { const m = String(s||'').match(/[?&]list=([\w-]+)/) || String(s||'').match(/\/show\/VL([\w-]+)/); return m ? m[1] : String(s||'').trim() };
const iaId = s => { const m = String(s||'').match(/archive\.org\/(?:details|embed)\/([^/?#]+)/); return m ? m[1] : String(s||'').trim() };
const tidy = t => String(t||'').split(/\s+\|\s+/).filter((p,i) => i===0 || !/^(tv\s+)?o sert[aã]o [eé] not[ií]cia$|^osen$|^ao vivo$|^minuto (o sert[aã]o [eé] not[ií]cia|osen)$/i.test(p.trim())).join(' · ');
const slug = s => String(s||'').toLowerCase().normalize('NFD').replace(/[̀-ͯ]/g,'').replace(/[^a-z0-9]+/g,'-').replace(/^-|-$/g,'');
const yt = (id, q='hqdefault') => `https://i.ytimg.com/vi/${id}/${q}.jpg`;
function img(id, q, cls=''){ // imagem 16:9 do YouTube com troca automática se a resolução alta não existir
  return `<img class="${cls}" loading="lazy" alt="" src="${yt(id,q)}" onload="if(this.naturalWidth<=120&&!this.dataset.f){this.dataset.f=1;this.src='${yt(id,'hqdefault')}'}" onerror="if(!this.dataset.f){this.dataset.f=1;this.src='${yt(id,'hqdefault')}'}">`;
}
async function apiList(pl){
  const key = D.youtubeApiKey; if(!key) return null;
  try{
    const eps = []; let page = '';
    for(let i=0;i<4;i++){
      const r = await fetch(`https://www.googleapis.com/youtube/v3/playlistItems?part=snippet&maxResults=50&playlistId=${encodeURIComponent(pl)}&key=${encodeURIComponent(key)}${page?`&pageToken=${page}`:''}`);
      if(!r.ok) return null; const j = await r.json();
      (j.items||[]).forEach(it => { const id = it.snippet?.resourceId?.videoId, t = it.snippet?.title; if(id && !/^(private|deleted) video$/i.test(t)) eps.push([id,t]) });
      if(!(page = j.nextPageToken)) break;
    }
    return { t:'', v: eps };
  }catch{ return null }
}
const PROGS = [];
const BYSLUG = {};
async function buildCatalog(){
  const data = await Promise.all((D.playlists||[]).map(async p => { const pl = listId(p.link); return { p, pl, d: SNAP[pl] || (await apiList(pl)) } }));
  data.forEach(({p, pl, d}, i) => {
    const titulo = p.titulo || tidy(d?.t) || 'Programa';
    const prog = { i, titulo, categoria: p.categoria || 'Programas', descricao: p.descricao || '', capa: p.capa || '', pl, slug: slug(titulo), tipo: 'video',
      eps: (d?.v||[]).map(([id,t], n) => ({ id, t: tidy(t), n })) };
    PROGS.push(prog);
  });
  const aud = (D.audios||[]).map(a => ({ id: iaId(a.link||a.id), t: a.titulo || '' })).filter(a => a.id);
  if(aud.length) PROGS.push({ titulo: D.audiosTitulo || 'Áudios', categoria: D.audiosTitulo || 'Áudios', descricao: '', pl: '', slug: slug(D.audiosTitulo||'audios'), tipo: 'audio', eps: aud.map((a,n) => ({ ...a, n, t: a.t || a.id })) });
  PROGS.forEach(p => { let s = p.slug, k = 2; while(BYSLUG[s]) s = p.slug + '-' + k++; p.slug = s; BYSLUG[s] = p; p.eps.forEach(e => e.prog = p) });
}
await buildCatalog();
const cover = p => p.capa ? `<img loading="lazy" alt="" src="${esc(p.capa)}">` : p.tipo === 'audio' ? `<img loading="lazy" alt="" src="https://archive.org/services/img/${encodeURIComponent(p.eps[0]?.id||'')}">` : p.eps[0] ? img(p.eps[0].id, 'sddefault') : '<img alt="" src="og.jpg">';
const nEp = p => p.eps.length ? `${p.eps.length} ${p.eps.length===1?'episódio':'episódios'}` : 'Assista à playlist';
const progCard = p => `<button class="pc" data-p="${esc(p.slug)}"><div class="cv">${cover(p)}<img class="mk" src="logo-branca.png" alt=""><div class="tt"><b>${esc(p.titulo)}</b><small>${esc(nEp(p))}</small></div></div></button>`;
const epCard = e => `<button class="ec" data-p="${esc(e.prog.slug)}" data-e="${e.n}"><div class="cv">${e.prog.tipo==='audio'?`<img loading="lazy" alt="" src="https://archive.org/services/img/${encodeURIComponent(e.id)}">`:img(e.id,'mqdefault')}</div><small>${esc(e.prog.titulo)}</small><b>${esc(e.t)}</b></button>`;
const liveCards = () => `
  <button class="pc lc" data-live="tv"><div class="cv"><span class="bd live">AO VIVO</span><img src="logo-preta.png" alt=""><div class="tt"><b>${esc(D.tv.nome||'TV')}</b><small>${esc(timeline(D.tv.programacao).now?.p.titulo || 'Assista agora')}</small></div></div></button>
  <button class="pc lc" data-live="radio"><div class="cv"><span class="bd live">AO VIVO</span><img src="logo-preta.png" alt=""><div class="tt"><b>${esc(D.radio.nome||'Rádio')}</b><small>${esc(timeline(D.radio.programacao).now?.p.titulo || 'Ouça agora')}</small></div></div></button>`;

/* ---------- Lives do YouTube: ao vivo agora e transmissões agendadas aparecem sozinhas ---------- */
const YTLive = (() => {
  let live = null, prox = []; const subs = [];
  const prog = id => { const v = id ? prox.find(x => x.id === id) : live; return v && { titulo: v.quando ? 'Transmissão agendada' : 'Ao vivo no YouTube', categoria: 'Ao vivo', descricao: '', pl: '', slug: 'ao-vivo-youtube', tipo: 'video', info: { ...v, when: v.quando ? quando(v.quando) : (v.ini ? 'Ao vivo desde ' + new Date(v.ini).toLocaleTimeString('pt-BR', { hour: '2-digit', minute: '2-digit' }) : 'Ao vivo agora') }, eps: [{ id: v.id, t: v.t, n: 0 }] } };
  async function uploads(key){
    const cached = store.get('upl'); if(cached) return cached;
    const canal = String(DEF.conteudos?.canal || '').trim(); if(!canal) return null;
    const q = canal.startsWith('UC') ? `id=${encodeURIComponent(canal)}` : `forHandle=${encodeURIComponent(canal.startsWith('@') ? canal : '@'+canal)}`;
    const r = await fetch(`https://www.googleapis.com/youtube/v3/channels?part=contentDetails&${q}&key=${encodeURIComponent(key)}`); if(!r.ok) return null;
    const u = (await r.json()).items?.[0]?.contentDetails?.relatedPlaylists?.uploads; if(u) store.set('upl', u); return u || null;
  }
  async function check(){
    const key = D.youtubeApiKey; if(!key || document.hidden) return;
    try{
      const c = JSON.parse(sessionStorage.getItem('sen_ytlive3') || 'null');
      if(c && Date.now() - c.at < 90000){ set(c.live, c.prox); return }
    }catch{}
    try{
      const u = await uploads(key); if(!u) return;
      const r = await fetch(`https://www.googleapis.com/youtube/v3/playlistItems?part=contentDetails&maxResults=25&playlistId=${encodeURIComponent(u)}&key=${encodeURIComponent(key)}`); if(!r.ok) return;
      const ids = ((await r.json()).items || []).map(i => i.contentDetails?.videoId).filter(Boolean); if(!ids.length) return set(null, [], true);
      const r2 = await fetch(`https://www.googleapis.com/youtube/v3/videos?part=snippet,liveStreamingDetails&id=${ids.join(',')}&key=${encodeURIComponent(key)}`); if(!r2.ok) return;
      const items = (await r2.json()).items || [];
      const v = items.find(x => x.snippet?.liveBroadcastContent === 'live');
      const now = Date.now();
      const up = items.filter(x => x.snippet?.liveBroadcastContent === 'upcoming' && x.liveStreamingDetails?.scheduledStartTime)
        .map(x => ({ id: x.id, t: x.snippet.title, d: x.snippet.description || '', quando: x.liveStreamingDetails.scheduledStartTime }))
        .filter(x => new Date(x.quando).getTime() > now - 6*3600e3)
        .sort((a, b) => new Date(a.quando) - new Date(b.quando));
      set(v ? { id: v.id, t: v.snippet.title, d: v.snippet.description || '', ini: v.liveStreamingDetails?.actualStartTime || '' } : null, up, true);
    }catch{}
  }
  function set(l, p, save){
    p = p || [];
    if(save) try{ sessionStorage.setItem('sen_ytlive3', JSON.stringify({ at: Date.now(), live: l, prox: p })) }catch{}
    if(JSON.stringify([l, p]) === JSON.stringify([live, prox])) return;
    live = l; prox = p; subs.forEach(f => f());
  }
  const DIAS = ['Dom','Seg','Ter','Qua','Qui','Sex','Sáb'];
  function quando(iso){
    const d = new Date(iso), h = d.toLocaleTimeString('pt-BR', { hour: '2-digit', minute: '2-digit' });
    const hoje = new Date(); hoje.setHours(0,0,0,0); const dia = new Date(d); dia.setHours(0,0,0,0);
    const diff = Math.round((dia - hoje) / 864e5);
    if(d.getTime() < Date.now()) return 'Começa em instantes';
    if(diff === 0) return 'Hoje às ' + h; if(diff === 1) return 'Amanhã às ' + h;
    return `${DIAS[d.getDay()]}, ${d.toLocaleDateString('pt-BR', { day: '2-digit', month: '2-digit' })} às ${h}`;
  }
  const upCard = x => `<button class="pc yl" data-ytlive="${esc(x.id)}"><div class="cv">${img(x.id, 'mqdefault')}<span class="bd soon">EM BREVE</span><div class="tt"><b>${esc(tidy(x.t))}</b><small>${esc(quando(x.quando))}</small></div></div></button>`;
  const card = () => (live ? `<button class="pc yl" data-ytlive><div class="cv">${img(live.id, 'mqdefault')}<span class="bd live">AO VIVO</span><div class="tt"><b>${esc(tidy(live.t))}</b><small>Ao vivo no YouTube</small></div></div></button>` : '');
  const cards = () => prox.map(upCard).join('');
  const banner = () => (live ? `<button class="ytb" data-ytlive><div class="cv">${img(live.id, 'mqdefault')}<span class="bd live">AO VIVO</span></div><div><small>Estamos ao vivo no YouTube</small><b>${esc(tidy(live.t))}</b><span class="btn">${I.play} Assistir</span></div></button>` : '')
    + (prox.length ? `<section class="row"><h2>Próximas transmissões</h2><div class="rail">${cards()}</div></section>` : '');
  setTimeout(check, 400); setInterval(check, 120000);
  setInterval(() => subs.forEach(f => f()), 60000); // atualiza "Hoje às…" / "Começa em instantes"
  document.addEventListener('visibilitychange', () => { if(!document.hidden) check() });
  return { card, cards, banner, prog, on: f => subs.push(f) };
})();
YTLive.on(() => { $('ytBanner').innerHTML = YTLive.banner() });

/* ---------- Conteúdos (home do streaming) ---------- */
(() => {
  const el = $('v-conteudos');
  const want = (D.destaques||[]).map(listId);
  let hero = want.map(id => PROGS.find(p => p.pl === id)).filter(p => p && p.eps.length);
  if(!hero.length) hero = PROGS.filter(p => p.eps.length && p.tipo !== 'audio').slice(0,5);
  const cats = [...new Set(PROGS.map(p => p.categoria))];
  const latest = PROGS.filter(p => p.tipo !== 'audio' && p.eps.length && !/reportagens|entrevistas/i.test(p.titulo)).map(p => p.eps[0]).slice(0,14);
  el.innerHTML = `
    <div class="hero" id="hero"><div class="bg" id="heroBg"></div><div class="in" id="heroIn"></div></div>
    <div class="dots" id="dots">${hero.map((_,i) => `<button aria-label="Destaque ${i+1}" data-i="${i}"></button>`).join('')}</div>
    <section class="row"><h2>Ao vivo agora</h2><div class="rail" id="liveRail">${YTLive.card()}${liveCards()}${YTLive.cards()}</div></section>
    ${latest.length ? `<section class="row"><h2>Novos episódios</h2><div class="rail">${latest.map(epCard).join('')}</div></section>` : ''}
    ${cats.map(c => `<section class="row"><h2>${esc(c)}</h2><div class="rail">${PROGS.filter(p => p.categoria === c).map(progCard).join('')}</div></section>`).join('')}
    <footer><img src="logo-branca.png" alt=""><span>O Sertão é Notícia · Conteúdos</span></footer>`;
  let hi = 0, timer;
  function showHero(i){
    if(!hero.length){ $('hero').remove(); $('dots').remove(); return }
    hi = (i + hero.length) % hero.length; const p = hero[hi];
    $('heroBg').innerHTML = p.capa ? `<img alt="" src="${esc(p.capa)}">` : img(p.eps[0].id, 'maxresdefault');
    $('heroIn').innerHTML = `<div class="badges"><span class="bd w">${esc(p.categoria)}</span><span class="meta">${esc(nEp(p))}</span></div>
      <h1>${esc(p.titulo)}</h1>${p.descricao?`<p class="d">${esc(p.descricao)}</p>`:''}
      <div class="btns"><button class="btn" data-play="${esc(p.slug)}">${I.play} Assistir</button><button class="btn g" data-p="${esc(p.slug)}">${I.info} Saiba mais</button></div>`;
    $('dots').querySelectorAll('button').forEach((b,k) => b.setAttribute('aria-current', k===hi));
    clearTimeout(timer); timer = setTimeout(() => { if(current === 'conteudos' && !$('play').classList.contains('on')) showHero(hi+1); else timer = setTimeout(() => showHero(hi), 3000) }, 8000);
  }
  $('dots')?.addEventListener('click', e => { const b = e.target.closest('button'); if(b) showHero(+b.dataset.i) });
  let sx = null; const hEl = $('hero');
  hEl?.addEventListener('touchstart', e => sx = e.touches[0].clientX, { passive: true });
  hEl?.addEventListener('touchend', e => { if(sx === null) return; const dx = e.changedTouches[0].clientX - sx; if(Math.abs(dx) > 50) showHero(hi + (dx < 0 ? 1 : -1)); sx = null });
  showHero(0);
  YTLive.on(() => { $('liveRail').innerHTML = YTLive.card() + liveCards() + YTLive.cards() });
})();

/* cliques em capas (em qualquer lugar) */
document.addEventListener('click', e => {
  const yl = e.target.closest('[data-ytlive]'); if(yl){ const p = YTLive.prog(yl.dataset.ytlive); if(p) Player.open(p, 0); return }
  const live = e.target.closest('[data-live]'); if(live){ if(live.dataset.live === 'tv'){ go('tv'); setTimeout(TV.start, 50) } else { go('radio'); if(rdAudio.paused) Radio.toggle() } return }
  const pl = e.target.closest('[data-play]'); if(pl){ const p = BYSLUG[pl.dataset.play]; if(p) Player.open(p, 0); return }
  const c = e.target.closest('[data-p]'); if(!c) return;
  const p = BYSLUG[c.dataset.p]; if(!p) return;
  if(c.dataset.e !== undefined){ Player.open(p, +c.dataset.e); return }
  closeSearch(); go('p-'+p.slug);
});

/* ---------- Página do programa ---------- */
const Prog = {
  open(s){
    const p = BYSLUG[s]; if(!p) return false;
    const el = $('v-programa');
    const more = PROGS.filter(x => x.categoria === p.categoria && x !== p);
    el.innerHTML = `
      <button class="ib back" onclick="history.length>1?history.back():location.hash='conteudos'" aria-label="Voltar">${I.back}</button>
      <div class="ph"><div class="bg">${p.capa?`<img alt="" src="${esc(p.capa)}">`:p.eps[0]&&p.tipo!=='audio'?img(p.eps[0].id,'maxresdefault'):''}</div>
        <div class="in"><div class="badges"><span class="bd w">${esc(p.categoria)}</span><span class="meta">${esc(nEp(p))}</span></div>
          <h1>${esc(p.titulo)}</h1>${p.descricao?`<p class="d">${esc(p.descricao)}</p>`:''}
          <div class="btns"><button class="btn" data-play="${esc(p.slug)}">${I.play} ${p.eps.length>1?'Assistir episódio 1':'Assistir'}</button><button class="btn g" id="pShare">${I.share} Compartilhar</button></div></div></div>
      <section class="row"><h2>Episódios <small>${esc(nEp(p))}</small></h2>
        <ol class="eps">${p.eps.map(e => `<li><button data-p="${esc(p.slug)}" data-e="${e.n}"><div class="cv">${p.tipo==='audio'?`<img loading="lazy" alt="" src="https://archive.org/services/img/${encodeURIComponent(e.id)}">`:img(e.id,'mqdefault')}<span>${I.play.replace('<svg','<svg style="width:30px;height:30px"')}</span></div><div><small>Episódio ${e.n+1}</small><b>${esc(e.t)}</b></div></button></li>`).join('') || `<li class="note">Toque em Assistir para ver a playlist completa.</li>`}</ol></section>
      ${more.length?`<section class="row"><h2>Mais em ${esc(p.categoria)}</h2><div class="rail">${more.map(progCard).join('')}</div></section>`:''}
      <footer><img src="logo-branca.png" alt=""><span>O Sertão é Notícia</span></footer>`;
    $('pShare').onclick = () => share(p.titulo, 'p-'+p.slug);
    el.scrollTop = 0;
    return true;
  }
};

/* ---------- Player de episódios ---------- */
/* tela de detalhes da live: descrição + conteúdos parecidos */
const STOP = new Set('a o e é de da do das dos em no na nos nas um uma para por com que se ao à as os sertão sertao notícia noticia ao vivo live hoje edição edicao osen tv'.split(' '));
const words = t => String(t||'').toLowerCase().normalize('NFD').replace(/[̀-ͯ]/g,'').split(/[^a-z0-9]+/).filter(w => w.length > 2 && !STOP.has(w));
function related(title){
  const W = new Set(words(title)); const all = PROGS.filter(p => p.tipo !== 'audio').flatMap(p => p.eps.map(e => ({ e, sc: words(e.t + ' ' + p.titulo + ' ' + p.categoria).filter(w => W.has(w)).length + (words(p.titulo).some(w => W.has(w)) ? 2 : 0) })));
  const best = all.filter(x => x.sc > 0).sort((a, b) => b.sc - a.sc || a.e.n - b.e.n).map(x => x.e);
  const seen = new Set(); const out = [];
  for(const e of [...best, ...PROGS.filter(p => p.tipo !== 'audio' && p.eps.length).map(p => p.eps[0])]){ if(!seen.has(e.id)){ seen.add(e.id); out.push(e) } if(out.length >= 12) break }
  return { list: out, match: best.length > 0 };
}
const linkify = t => esc(t).replace(/(https?:\/\/[^\s<]+)/g, '<a href="$1" target="_blank" rel="noopener" style="text-decoration:underline">$1</a>').replace(/\n/g, '<br>');
function liveInfo(v){
  const r = related(v.t);
  return `<div class="lvi">
    <div class="badges">${v.quando ? '<span class="bd soon">EM BREVE</span>' : '<span class="bd live">AO VIVO</span>'}<span class="meta">${esc(v.when)}</span></div>
    <h2>${esc(tidy(v.t))}</h2>
    ${v.d ? `<p class="desc" id="lvDesc">${linkify(v.d.trim())}</p>${v.d.length > 220 ? '<button class="lk" id="lvMore" onclick="this.previousElementSibling.classList.add(\'open\');this.remove()">Mostrar mais</button>' : ''}` : '<p class="desc">Transmissão do O Sertão é Notícia no YouTube.</p>'}
    <div class="btns"><button class="btn g" id="pShare2">${I.share} Compartilhar</button><a class="btn g" href="https://www.youtube.com/watch?v=${encodeURIComponent(v.id)}" target="_blank" rel="noopener">Abrir no YouTube</a></div>
  </div>
  ${r.list.length ? `<section class="row"><h2>${r.match ? 'Parecidos com esta transmissão' : 'Assista também'}</h2><div class="rail">${r.list.map(epCard).join('')}</div></section>` : ''}
  ${PROGS.length ? `<section class="row"><h2>Programas</h2><div class="rail">${PROGS.filter(p => p.eps.length).slice(0, 12).map(progCard).join('')}</div></section>` : ''}`;
}
const Player = (() => {
  const box = $('play'); let prog = null, idx = 0;
  function open(p, n){
    prog = p; idx = n; TV.pause(); if(!rdAudio.paused) rdAudio.pause();
    const e = p.eps[n];
    let src;
    if(p.tipo === 'audio') src = `https://archive.org/embed/${encodeURIComponent(e.id)}`;
    else if(!e) src = `https://www.youtube-nocookie.com/embed/videoseries?list=${encodeURIComponent(p.pl)}&rel=0&playsinline=1&modestbranding=1&iv_load_policy=3&color=white`;
    else src = `https://www.youtube-nocookie.com/embed/${encodeURIComponent(e.id)}?autoplay=1&rel=0&playsinline=1&modestbranding=1&iv_load_policy=3&color=white${p.pl?`&list=${encodeURIComponent(p.pl)}&index=${n+1}`:''}`;
    $('pTitle').innerHTML = `${esc(e ? e.t : p.titulo)}<small>${esc(p.titulo)}${e && p.eps.length>1 ? ` · Episódio ${n+1} de ${p.eps.length}` : ''}</small>`;
    $('pStage').innerHTML = `<iframe src="${esc(src)}" title="${esc(e ? e.t : p.titulo)}" allow="autoplay; encrypted-media; picture-in-picture; fullscreen" allowfullscreen></iframe>`;
    $('pMore').innerHTML = p.eps.length > 1 ? `<div class="btns" style="padding:0 var(--pad) 14px">${n < p.eps.length-1 ? `<button class="btn" data-p="${esc(p.slug)}" data-e="${n+1}">${I.play} Próximo episódio</button>` : ''}<button class="btn g" id="pShare2">${I.share} Compartilhar</button></div>
      <h3>Episódios</h3><ol class="eps">${p.eps.map(x => `<li><button data-p="${esc(p.slug)}" data-e="${x.n}" aria-current="${x.n===n}"><div class="cv">${p.tipo==='audio'?'':img(x.id,'mqdefault')}</div><div><small>Episódio ${x.n+1}${x.n===n?' · assistindo':''}</small><b>${esc(x.t)}</b></div></button></li>`).join('')}</ol>` : '';
    if(p.info) $('pMore').innerHTML = liveInfo(p.info);
    $('pShare2') && ($('pShare2').onclick = () => share(p.info ? p.info.t : p.titulo, p.info ? '' : 'p-'+p.slug));
    box.classList.add('on'); $('pMore').scrollTop = 0;
    $('pMore').querySelector('[aria-current=true]')?.scrollIntoView({ block: 'nearest' });
  }
  function close(){ box.classList.remove('on'); $('pStage').innerHTML = '' }
  $('pClose').onclick = close;
  addEventListener('keydown', e => { if(e.key === 'Escape'){ if(box.classList.contains('on')) close(); closeSearch(); $('msg').classList.remove('on') } });
  return { open, close };
})();

/* ---------- Busca ---------- */
function closeSearch(){ $('search').classList.remove('on') }
$('sBtn').onclick = () => { $('search').classList.add('on'); $('q').focus(); renderQ('') };
$('qClose').onclick = closeSearch;
$('search').addEventListener('click', e => { if(e.target === $('search')) closeSearch() });
function renderQ(q){
  q = q.toLowerCase().normalize('NFD').replace(/[̀-ͯ]/g,'').trim();
  const norm = s => s.toLowerCase().normalize('NFD').replace(/[̀-ͯ]/g,'');
  if(!q){ $('qRes').innerHTML = `<h3 style="font-size:15px;margin:16px 0 0">Programas</h3><div class="grid">${PROGS.map(progCard).join('')}</div>`; return }
  const ps = PROGS.filter(p => norm(p.titulo+' '+p.categoria+' '+p.descricao).includes(q));
  const seen = new Set(); const es = PROGS.flatMap(p => p.eps).filter(e => norm(e.t).includes(q) && !seen.has(e.id) && seen.add(e.id)).slice(0,60);
  $('qRes').innerHTML = (ps.length ? `<h3 style="font-size:15px;margin:16px 0 0">Programas</h3><div class="grid">${ps.map(progCard).join('')}</div>` : '') +
    (es.length ? `<h3 style="font-size:15px;margin:18px 0 0">Episódios</h3><div class="grid">${es.map(epCard).join('')}</div>` : '') +
    (!ps.length && !es.length ? '<p class="note" style="padding-left:0">Nada encontrado.</p>' : '');
}
$('q').addEventListener('input', e => renderQ(e.target.value));

/* ---------- início ---------- */
route();
const sp = $('splash'); const hide = () => { sp.classList.add('out'); setTimeout(() => sp.remove(), 600) };
const t0 = window.__t0 || 0; setTimeout(hide, Math.max(300, 1500 - (performance.now() - t0)));
})();
