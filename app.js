/* O Sertão é Notícia - lógica do app. Para trocar links e conteúdos, edite config.js */
{
const C = window.APP_CONFIG || {};
const $ = id => document.getElementById(id);
const esc = s => String(s ?? '').replace(/[&<>"']/g, c => ({'&':'&amp;','<':'&lt;','>':'&gt;','"':'&quot;',"'":'&#39;'}[c]));
const store = { get(k){ try{ return localStorage.getItem('sen_'+k) }catch{ return null } }, set(k,v){ try{ localStorage.setItem('sen_'+k,v) }catch{} } };

const ICON = {
  play: '<svg viewBox="0 0 24 24" fill="currentColor" aria-hidden="true"><path d="M7 4v16l13-8z"/></svg>',
  pause: '<svg viewBox="0 0 24 24" fill="currentColor" aria-hidden="true"><path d="M6 4h4v16H6zM14 4h4v16h-4z"/></svg>',
  wa: '<svg viewBox="0 0 24 24" fill="currentColor" aria-hidden="true"><path d="M12 2a10 10 0 0 0-8.6 15.1L2 22l5-1.3A10 10 0 1 0 12 2zm5.2 14.1c-.2.6-1.3 1.2-1.8 1.2-.5.1-1 .2-3.3-.7-2.8-1.1-4.5-3.9-4.7-4.1-.1-.2-1.1-1.5-1.1-2.8s.7-2 1-2.3c.2-.3.5-.3.7-.3h.5c.2 0 .4 0 .6.5l.8 2c.1.1.1.3 0 .5l-.3.5-.4.4c-.1.2-.3.3-.1.6.2.3.8 1.3 1.7 2.1 1.2 1 2.1 1.3 2.4 1.5.3.1.5.1.6-.1l.9-1.1c.2-.3.4-.2.6-.1l1.9.9c.3.1.5.2.5.3.1.2.1.7-.1 1.3z"/></svg>'
};

/* ---------------- abas ---------------- */
const VIEWS = ['noticias','tv','radio','conteudos'];
const tabs = [...document.querySelectorAll('nav.tabs button')];
let current = null;
function show(v){
  if(!VIEWS.includes(v)) v = 'noticias';
  if(v === current) return;
  current = v;
  VIEWS.forEach(x => $('v-'+x).classList.toggle('on', x === v));
  tabs.forEach(b => b.setAttribute('aria-selected', b.dataset.v === v));
  if(v !== 'tv' && tvVideo && !tvVideo.paused) tvVideo.pause();
  if(v === 'noticias') News.ensure();
  if(v === 'tv') TV.ensure();
  updateMini();
  store.set('tab', v);
  if(location.hash.slice(1) !== v) history.replaceState(null,'','#'+v);
}
tabs.forEach(b => b.addEventListener('click', () => show(b.dataset.v)));
addEventListener('hashchange', () => show(location.hash.slice(1)));

/* ---------------- programação ---------------- */
const DAYN = ['dom','seg','ter','qua','qui','sex','sab'];
const DAYL = ['Domingo','Segunda','Terça','Quarta','Quinta','Sexta','Sábado'];
function daysOf(d){
  d = String(d||'todos').toLowerCase().replace(/[áà]/g,'a');
  if(d === 'todos') return [0,1,2,3,4,5,6];
  if(d === 'fds') return [0,6];
  const out = new Set();
  d.split(',').map(s=>s.trim()).forEach(p => {
    const [a,b] = p.split('-').map(x => DAYN.indexOf(x.slice(0,3)));
    if(a < 0) return;
    if(b === undefined || b < 0) out.add(a); else for(let i=a;;i=(i+1)%7){ out.add(i); if(i===b) break; }
  });
  return [...out];
}
const mins = t => { const [h,m] = String(t||'0:0').split(':').map(Number); return h*60+(m||0) };
function dayList(list, day){ return (list||[]).filter(p => daysOf(p.dias).includes(day)).sort((a,b)=>mins(a.inicio)-mins(b.inicio)) }
function onAir(list){
  const n = new Date(), d = n.getDay(), m = n.getHours()*60+n.getMinutes();
  for(const p of (list||[])){
    const s = mins(p.inicio), e = mins(p.fim);
    const days = daysOf(p.dias);
    if(e > s){ if(days.includes(d) && m >= s && m < e) return p }
    else { if((days.includes(d) && m >= s) || (days.includes((d+6)%7) && m < e)) return p }
  }
  return null;
}
function nextUp(list){
  const n = new Date(), d = n.getDay(), m = n.getHours()*60+n.getMinutes();
  for(let k=0;k<7;k++){
    const day = (d+k)%7;
    const p = dayList(list, day).find(p => k>0 || mins(p.inicio) > m);
    if(p) return {p, k, day};
  }
  return null;
}
function renderSched(list, daysEl, ulEl){
  const today = new Date().getDay();
  let sel = today;
  const draw = () => {
    daysEl.innerHTML = [0,1,2,3,4,5,6].map(i => { const d=(today+i)%7; return `<button aria-pressed="${d===sel}" data-d="${d}">${i===0?'Hoje':i===1?'Amanhã':DAYL[d]}</button>` }).join('');
    const cur = onAir(list);
    const items = dayList(list, sel);
    ulEl.innerHTML = items.length ? items.map(p => `<li class="${p===cur && sel===today?'cur':''}"><time>${esc(p.inicio)}</time><div><b>${esc(p.titulo)}</b><small>${p.apresentador && !/TROCAR/.test(p.apresentador)?'com '+esc(p.apresentador)+' · ':''}até ${esc(p.fim)}</small></div></li>`).join('')
      : '<li><time>—</time><div><b>Programação livre</b><small>Sem programas cadastrados neste dia</small></div></li>';
  };
  daysEl.addEventListener('click', e => { const b = e.target.closest('button'); if(b){ sel = +b.dataset.d; draw() } });
  draw();
  return draw;
}
function nowText(list, fallback){
  const c = onAir(list); const nx = nextUp(list);
  const nextTxt = nx ? `A seguir: ${nx.p.titulo} · ${nx.k===0?'hoje':nx.k===1?'amanhã':DAYL[nx.day]} às ${nx.p.inicio}` : '';
  return { now: c ? c.titulo : fallback, sub: c ? (c.apresentador && !/TROCAR/.test(c.apresentador) ? 'com '+c.apresentador : 'até '+c.fim) : '', next: nextTxt };
}

/* ---------------- mensagem (WhatsApp) ---------------- */
function msgForm(el, dest, opts){
  const num = String(dest || C.whatsapp || '').replace(/\D/g,'');
  const pre = el.id;
  el.innerHTML = `<form class="msg" id="${pre}F" novalidate>
    <div class="row2"><label>Seu nome<input id="${pre}Nome" autocomplete="name" required></label><label>Cidade<input id="${pre}Cid" autocomplete="address-level2"></label></div>
    ${opts.musica ? `<label>Pedido de música (opcional)<input id="${pre}Mus" placeholder="Música e cantor"></label>` : ''}
    <label>Mensagem<textarea id="${pre}Txt" placeholder="${esc(opts.ph)}"></textarea></label>
    <button class="wa" type="submit">${ICON.wa} Enviar pelo WhatsApp</button>
    <p class="hint" id="${pre}H">${num ? 'Abre o WhatsApp com a mensagem pronta, é só tocar em enviar.' : 'O número de WhatsApp ainda não foi configurado.'}</p>
  </form>`;
  $(pre+'F').addEventListener('submit', e => {
    e.preventDefault();
    const nome = $(pre+'Nome').value.trim(), cid = $(pre+'Cid').value.trim(), txt = $(pre+'Txt').value.trim(), mus = opts.musica ? $(pre+'Mus').value.trim() : '';
    if(!nome || (!txt && !mus)){ $(pre+'H').textContent = 'Preencha seu nome e escreva uma mensagem.'; return }
    if(!num){ $(pre+'H').textContent = 'O número de WhatsApp ainda não foi configurado no app.'; return }
    const body = `*${opts.para}* (via app)\nNome: ${nome}${cid?`\nCidade: ${cid}`:''}${mus?`\nPedido: ${mus}`:''}${txt?`\n\n${txt}`:''}`;
    const url = `https://wa.me/${num}?text=${encodeURIComponent(body)}`;
    const a = document.createElement('a'); a.href = url; a.target = '_blank'; a.rel = 'noopener'; document.body.appendChild(a); a.click(); a.remove();
    $(pre+'H').innerHTML = `Se o WhatsApp não abriu, <a href="${esc(url)}" target="_blank" rel="noopener">toque aqui</a>.`;
  });
}

/* ---------------- HLS helper ---------------- */
function attach(media, url, onFatal){
  if(media._hls){ media._hls.destroy(); media._hls = null }
  if(/\.m3u8(\?|$)/i.test(url)){
    if(media.canPlayType('application/vnd.apple.mpegurl')){ media.src = url; return }
    if(window.Hls && Hls.isSupported()){
      const h = new Hls({ lowLatencyMode: true, backBufferLength: 30 });
      h.on(Hls.Events.ERROR, (_, d) => { if(d.fatal){ if(d.type === Hls.ErrorTypes.NETWORK_ERROR) setTimeout(()=>h.startLoad(), 3000); else if(d.type === Hls.ErrorTypes.MEDIA_ERROR) h.recoverMediaError(); else onFatal && onFatal() } });
      h.loadSource(url); h.attachMedia(media); media._hls = h; return;
    }
  }
  media.src = url;
}
const fixPls = u => { const m = String(u||'').match(/^(https?:\/\/[^/]+)\/listen\.pls(?:\?sid=(\d+))?/i); return m ? `${m[1]}/stream?sid=${m[2]||1}` : u };

/* ---------------- NOTÍCIAS ---------------- */
const News = (() => {
  const site = (C.noticias?.site || '').replace(/\/$/,'');
  const frame = $('newsFrame'), list = $('newsList'), reader = $('reader');
  let mode = store.get('newsMode') || C.noticias?.modo || 'site', loadedSite = false, loadedList = false, posts = [];
  $('nOpen').href = site;
  function setMode(m){
    mode = m; store.set('newsMode', m);
    $('mSite').setAttribute('aria-pressed', m==='site'); $('mLista').setAttribute('aria-pressed', m!=='site');
    list.classList.toggle('on', m !== 'site'); reader.classList.remove('on');
    ensure();
  }
  function ensure(){
    if(mode === 'site' && !loadedSite){ frame.src = site; loadedSite = true }
    if(mode !== 'site' && !loadedList) loadList();
  }
  async function loadList(){
    loadedList = true;
    list.innerHTML = '<p class="note">Carregando as últimas notícias…</p>';
    try{
      const r = await fetch(`${site}/wp-json/wp/v2/posts?per_page=${C.noticias?.quantidade||20}&_embed=wp:featuredmedia`);
      if(!r.ok) throw new Error(r.status);
      posts = await r.json();
      const img = p => p._embedded?.['wp:featuredmedia']?.[0]?.media_details?.sizes?.medium_large?.source_url || p._embedded?.['wp:featuredmedia']?.[0]?.source_url;
      const txt = h => { const d = document.createElement('div'); d.innerHTML = h; return d.textContent };
      const date = s => new Date(s).toLocaleDateString('pt-BR',{day:'2-digit',month:'short',hour:'2-digit',minute:'2-digit'});
      list.innerHTML = posts.map((p,i) => `<button class="post${i===0?' big':''}" data-i="${i}">${img(p)?`<img loading="lazy" alt="" src="${esc(img(p))}">`:'<span class="ph"></span>'}<span><h3>${esc(txt(p.title.rendered))}</h3><small>${esc(date(p.date))}</small></span></button>`).join('')
        + `<p class="note"><a href="${esc(site)}" target="_blank" rel="noopener">Ver todas no site</a></p>`;
    }catch(e){
      loadedList = false;
      list.innerHTML = `<p class="note">Não foi possível carregar a lista agora.<br><button class="pill" id="nRetry" style="margin-top:10px">Tentar de novo</button></p>`;
      $('nRetry').onclick = loadList;
    }
  }
  function clean(html){
    const d = new DOMParser().parseFromString(html, 'text/html');
    d.querySelectorAll('script,style,form,noscript,object,embed').forEach(n => n.remove());
    d.querySelectorAll('*').forEach(n => [...n.attributes].forEach(a => { if(/^on/i.test(a.name) || /^\s*javascript:/i.test(a.value)) n.removeAttribute(a.name) }));
    d.querySelectorAll('iframe').forEach(f => { if(!/^https:\/\/(www\.)?(youtube(-nocookie)?\.com|player\.vimeo\.com|archive\.org|www\.instagram\.com|platform\.twitter\.com)\//.test(f.src)) f.remove() });
    d.querySelectorAll('a').forEach(a => { a.target = '_blank'; a.rel = 'noopener' });
    return d.body.innerHTML;
  }
  list.addEventListener('click', e => {
    const b = e.target.closest('.post'); if(!b) return;
    const p = posts[+b.dataset.i];
    const im = p._embedded?.['wp:featuredmedia']?.[0]?.source_url;
    reader.innerHTML = `<div class="back"><button class="pill" id="rBack">← Voltar</button><a class="pill" href="${esc(p.link)}" target="_blank" rel="noopener">Abrir no site</a></div>
      <h1>${p.title.rendered ? clean(p.title.rendered) : ''}</h1><small style="color:var(--mute)">${esc(new Date(p.date).toLocaleString('pt-BR'))}</small>
      ${im?`<img class="hero" alt="" src="${esc(im)}">`:''}<div class="body">${clean(p.content.rendered)}</div>`;
    reader.classList.add('on'); reader.scrollTop = 0;
    $('rBack').onclick = () => reader.classList.remove('on');
  });
  $('mSite').onclick = () => setMode('site');
  $('mLista').onclick = () => setMode('lista');
  $('nReload').onclick = () => {
    if(mode === 'site'){ frame.src = site } else { reader.classList.remove('on'); loadList() }
  };
  setMode(mode);
  return { ensure };
})();

/* ---------------- TV ---------------- */
const tvVideo = $('tvVideo');
const TV = (() => {
  const cfg = C.tv || {};
  let ready = false;
  const over = $('tvOver');
  function ensure(){
    if(ready) return; ready = true;
    if(!cfg.sinal){ over.innerHTML = '<div><b>Sinal da TV ainda não configurado</b></div>'; tvVideo.removeAttribute('controls'); return }
    const go = () => attach(tvVideo, cfg.sinal, () => { over.hidden = false; over.innerHTML = '<div><b>O sinal está fora do ar no momento.</b><br>Tente novamente em instantes.</div>' });
    go();
  }
  tvVideo.addEventListener('play', () => { over.hidden = true; $('liveTag').hidden = false; if(!rdAudio.paused) rdAudio.pause() });
  tvVideo.addEventListener('pause', () => { $('liveTag').hidden = true });
  if(cfg.sinalDeTeste){ $('tvWarn').hidden = false; $('tvWarn').textContent = 'Sinal de teste: troque pelo link .m3u8 da TV no arquivo config.js.' }
  const draw = renderSched(cfg.programacao, $('tvDays'), $('tvSched'));
  const upd = () => { const t = nowText(cfg.programacao, cfg.nome || 'Ao vivo'); $('tvNow').textContent = t.now; $('tvNext').textContent = [t.sub, t.next].filter(Boolean).join(' · ') };
  upd(); setInterval(() => { upd(); draw() }, 60000);
  msgForm($('tvMsg'), cfg.whatsapp, { para: 'Mensagem para a TV', ph: 'Mande sua pergunta, sugestão de pauta ou recado ao vivo' });
  return { ensure };
})();

/* ---------------- RÁDIO ---------------- */
const rdAudio = $('rdAudio');
const Radio = (() => {
  const cfg = C.radio || {};
  const url = fixPls(cfg.sinal);
  $('rdName').textContent = cfg.nome || 'Rádio';
  $('rdFreq').textContent = cfg.frequencia || 'Ao vivo';
  $('miniName').textContent = cfg.nome || 'Rádio';
  if(!url){ $('rdWarn').hidden = false; $('rdWarn').textContent = 'Link da rádio ainda não configurado no arquivo config.js.' }
  const setBtn = () => { const on = !rdAudio.paused; $('rdPlay').innerHTML = on ? ICON.pause : ICON.play; $('rdPlay').setAttribute('aria-label', on ? 'Pausar rádio' : 'Tocar rádio'); $('miniBtn').innerHTML = on ? ICON.pause : ICON.play; $('rdEq').classList.toggle('on', on); updateMini() };
  async function toggle(){
    if(!url) return;
    if(!rdAudio.paused){ rdAudio.pause(); rdAudio.removeAttribute('src'); if(rdAudio._hls){ rdAudio._hls.destroy(); rdAudio._hls = null } rdAudio.load(); setBtn(); return }
    attach(rdAudio, url);
    try{ $('rdWarn').hidden = true; await rdAudio.play() }
    catch(e){ $('rdWarn').hidden = false; $('rdWarn').textContent = 'Não foi possível tocar a rádio agora. Verifique a internet e toque no play de novo.' }
    setBtn();
  }
  rdAudio.addEventListener('play', () => { if(!tvVideo.paused) tvVideo.pause(); setBtn() });
  rdAudio.addEventListener('pause', setBtn);
  rdAudio.addEventListener('error', () => { if(rdAudio.getAttribute('src')){ $('rdWarn').hidden = false; $('rdWarn').textContent = 'A transmissão caiu. Toque no play para reconectar.'; setBtn() } });
  $('rdPlay').onclick = toggle; $('miniBtn').onclick = toggle; $('miniGo').onclick = () => show('radio');
  const vol = $('rdVol'); vol.value = store.get('vol') ?? 1; rdAudio.volume = +vol.value;
  vol.oninput = () => { rdAudio.volume = +vol.value; store.set('vol', vol.value) };
  const draw = renderSched(cfg.programacao, $('rdDays'), $('rdSched'));
  const upd = () => { const t = nowText(cfg.programacao, 'Programação musical'); $('rdNow').textContent = [t.now, t.sub].filter(Boolean).join(' · '); $('miniNow').textContent = t.now;
    if('mediaSession' in navigator) navigator.mediaSession.metadata = new MediaMetadata({ title: t.now, artist: cfg.nome || '', album: C.nome || '' }) };
  upd(); setInterval(() => { upd(); draw() }, 60000);
  setBtn();
  msgForm($('rdMsg'), cfg.whatsapp, { para: 'Recado para a rádio', ph: 'Mande um alô, participe do programa…', musica: true });
})();
function updateMini(){ $('mini').classList.toggle('on', !rdAudio.paused && current !== 'radio') }

/* ---------------- CONTEÚDOS ---------------- */
(() => {
  const cfg = C.conteudos || {};
  const SNAP = window.CATALOGO_YT || {};
  const listId = s => { const m = String(s||'').match(/[?&]list=([\w-]+)/) || String(s||'').match(/\/show\/VL([\w-]+)/); return m ? m[1] : String(s||'').trim() };
  const iaId = s => { const m = String(s||'').match(/archive\.org\/(?:details|embed)\/([^/?#]+)/); return m ? m[1] : String(s||'').trim() };
  const tidy = t => { const parts = String(t||'').split(/\s+\|\s+/).filter((p,i) => i===0 || !/^(tv\s+)?o sert[aã]o [eé] not[ií]cia$|^osen$|^ao vivo$|^minuto (o sert[aã]o [eé] not[ií]cia|osen)$/i.test(p.trim())); return parts.join(' · ') };
  const yThumb = (id, q='hqdefault') => `https://i.ytimg.com/vi/${id}/${q}.jpg`;
  const rows = []; // {titulo, pl, eps:[{id,t}], tipo}
  const all = [];  // itens achatados para busca e índice
  const rowsEl = $('cRows'), heroEl = $('cHero');

  async function apiList(pl){
    const key = cfg.youtubeApiKey; if(!key) return null;
    try{
      const eps = []; let page = '';
      for(let i=0;i<4;i++){
        const r = await fetch(`https://www.googleapis.com/youtube/v3/playlistItems?part=snippet&maxResults=50&playlistId=${encodeURIComponent(pl)}&key=${encodeURIComponent(key)}${page?`&pageToken=${page}`:''}`);
        if(!r.ok) return null;
        const j = await r.json();
        (j.items||[]).forEach(it => { const id = it.snippet?.resourceId?.videoId; const t = it.snippet?.title; if(id && !/^(Private|Deleted) video$/i.test(t)) eps.push([id, t]) });
        if(!(page = j.nextPageToken)) break;
      }
      let t = '';
      try{ const r = await fetch(`https://www.googleapis.com/youtube/v3/playlists?part=snippet&id=${encodeURIComponent(pl)}&key=${encodeURIComponent(key)}`); t = (await r.json()).items?.[0]?.snippet?.title || '' }catch{}
      return { t, v: eps };
    }catch{ return null }
  }

  async function build(){
    const pls = cfg.playlists || [];
    const data = await Promise.all(pls.map(async p => { const pl = listId(p.link); return { p, pl, d: (await apiList(pl)) || SNAP[pl] || null } }));
    data.forEach(({p, pl, d}) => {
      const eps = (d?.v || []).map(([id,t]) => ({ tipo:'video', id, t: tidy(t), pl }));
      rows.push({ titulo: p.titulo || tidy(d?.t) || 'Playlist', pl, eps });
    });
    const aud = (cfg.audios||[]).map(a => ({ tipo:'audio', id: iaId(a.link || a.id), t: a.titulo || iaId(a.link || a.id) })).filter(a => a.id);
    if(aud.length) rows.push({ titulo: cfg.audiosTitulo || 'Áudios', eps: aud, tipo:'audio' });
    rows.forEach((r, ri) => r.eps.forEach((e, ei) => { e.ri = ri; e.ei = ei; e.k = all.length; all.push(e) }));
    renderHero(); render();
  }

  const card = e => e.tipo === 'audio'
    ? `<button class="card au" data-k="${e.k}"><div class="th" style="background-image:url('https://archive.org/services/img/${encodeURIComponent(e.id)}')"><span>ÁUDIO</span></div><b>${esc(e.t)}</b></button>`
    : `<button class="card" data-k="${e.k}"><div class="th" style="background-image:url('${yThumb(e.id,'mqdefault')}')"></div><b>${esc(e.t)}</b></button>`;
  const rowHtml = r => r.eps.length
    ? `<div class="crow"><h3>${esc(r.titulo)} <small>${r.eps.length} ${r.eps.length===1?'episódio':'episódios'}</small></h3><div class="rail">${r.eps.map(card).join('')}</div></div>`
    : (r.pl ? `<div class="crow"><h3>${esc(r.titulo)}</h3><div class="rail"><button class="card" data-pl="${esc(r.pl)}" data-t="${esc(r.titulo)}"><div class="th"><em>Assistir playlist</em></div><b>${esc(r.titulo)}</b></button></div></div>` : '');

  function renderHero(){
    const want = listId(cfg.destaque);
    const r = rows.find(x => x.pl === want && x.eps.length) || rows.find(x => x.eps.length && x.tipo !== 'audio');
    if(!r){ heroEl.remove(); return }
    const e = r.eps[0];
    heroEl.style.backgroundImage = `url('${yThumb(e.id,'maxresdefault')}'),url('${yThumb(e.id)}')`;
    heroEl.innerHTML = `<div><span class="tag">Em destaque</span><h2>${esc(r.titulo)}</h2><p>${r.eps.length} ${r.eps.length===1?'episódio':'episódios'} · ${esc(e.t)}</p><div class="btns"><button class="btn" id="hPlay">${ICON.play} Assistir</button><button class="btn alt" id="hEps">Episódios</button></div></div>`;
    $('hPlay').onclick = () => open(e);
    $('hEps').onclick = () => open(e, true);
  }
  function render(q){
    q = (q||'').toLowerCase().trim();
    if(q){
      const seen = new Set();
      const hits = all.filter(e => (e.t + ' ' + rows[e.ri].titulo).toLowerCase().includes(q) && !seen.has(e.id) && seen.add(e.id));
      rowsEl.innerHTML = `<div class="crow"><h3>Resultados <small>${hits.length}</small></h3><div class="grid">${hits.map(card).join('') || '<p class="note">Nada encontrado.</p>'}</div></div>`;
      return;
    }
    rowsEl.innerHTML = rows.map(rowHtml).join('');
  }
  $('cSearch').addEventListener('input', e => render(e.target.value));
  rowsEl.addEventListener('click', e => {
    const b = e.target.closest('.card'); if(!b) return;
    if(b.dataset.pl) return openPl(b.dataset.pl, b.dataset.t);
    open(all[+b.dataset.k]);
  });

  const sheet = $('sheet'), box = $('sheetBox');
  function frame(src, au, title){ return `<div class="frame${au?' au':''}"><button class="close" id="sClose" aria-label="Fechar">×</button><iframe src="${esc(src)}" title="${esc(title)}" allow="autoplay; encrypted-media; picture-in-picture; fullscreen" allowfullscreen></iframe></div>` }
  function open(e, noAuto){
    if(!e) return;
    if(!rdAudio.paused) rdAudio.pause();
    const r = rows[e.ri], au = e.tipo === 'audio';
    const src = au ? `https://archive.org/embed/${encodeURIComponent(e.id)}` : `https://www.youtube-nocookie.com/embed/${encodeURIComponent(e.id)}?${r.pl?`list=${encodeURIComponent(r.pl)}&`:''}autoplay=${noAuto?0:1}&rel=0&playsinline=1`;
    box.innerHTML = frame(src, au, e.t) +
      `<div class="pad"><span class="tag">${esc(r.titulo)}</span><h2>${esc(e.t)}</h2>${au?'':`<a class="pill" href="https://www.youtube.com/watch?v=${encodeURIComponent(e.id)}" target="_blank" rel="noopener">Abrir no YouTube</a>`}</div>
      <h3 class="eph">Episódios <small>${r.eps.length}</small></h3>
      <ol class="eps">${r.eps.map(x => `<li><button data-k="${x.k}" aria-current="${x===e}">${au?'':`<img loading="lazy" alt="" src="${yThumb(x.id,'mqdefault')}">`}<span><small>${x.ei+1}</small>${esc(x.t)}</span></button></li>`).join('')}</ol>`;
    sheet.classList.add('on'); box.scrollTop = 0;
    $('sClose').onclick = close;
    box.querySelectorAll('.eps button').forEach(b => b.onclick = () => open(all[+b.dataset.k]));
  }
  function openPl(pl, t){
    if(!rdAudio.paused) rdAudio.pause();
    box.innerHTML = frame(`https://www.youtube-nocookie.com/embed/videoseries?list=${encodeURIComponent(pl)}&rel=0&playsinline=1`, false, t) + `<div class="pad"><h2>${esc(t)}</h2><p class="hint">Use o menu de lista no player para escolher o episódio.</p></div>`;
    sheet.classList.add('on'); $('sClose').onclick = close;
  }
  function close(){ sheet.classList.remove('on'); box.innerHTML = '' }
  sheet.addEventListener('click', e => { if(e.target === sheet) close() });
  addEventListener('keydown', e => { if(e.key === 'Escape' && sheet.classList.contains('on')) close() });
  build();
})();

/* ---------------- abertura ---------------- */
{
  const sp = $('splash');
  if(sp){ const hide = () => { sp.classList.add('out'); setTimeout(() => sp.remove(), 600) }; const t0 = performance.now(); addEventListener('load', () => setTimeout(hide, Math.max(0, 1600 - (performance.now() - t0)))); setTimeout(hide, 4000) }
}

show(location.hash.slice(1) || store.get('tab') || 'noticias');
}
