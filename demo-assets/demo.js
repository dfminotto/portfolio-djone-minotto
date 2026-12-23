/* Nome pelo link (?nome=) e simulação de marcação. Cada página define window.DEMO.conversa antes deste ficheiro. */
(function () {
  var nome = (new URLSearchParams(location.search).get('nome') || '').trim().slice(0, 40);
  if (nome) {
    document.querySelectorAll('.js-nome').forEach(function (el) { el.textContent = nome; });
    document.title = nome + ' · Demonstração';
  }
  var h1 = document.querySelector('h1.js-nome');
  nome = h1.textContent;
  if (nome.length > 16) h1.classList.add('longo');

  var header = document.querySelector('header.top');
  function stick() { header.classList.toggle('solid', window.scrollY > 60); }
  window.addEventListener('scroll', stick, { passive: true }); stick();

  document.body.insertAdjacentHTML('beforeend',
    '<span class="wa-hint" id="wa-hint">Marque pelo WhatsApp</span>' +
    '<button class="wa-fab" id="wa-fab" type="button" aria-label="Abrir simulação de marcação pelo WhatsApp" aria-expanded="false" aria-controls="wa-panel"><svg viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="2" stroke-linecap="round" stroke-linejoin="round" aria-hidden="true"><path d="M21 11.5a8.5 8.5 0 0 1-12.6 7.4L3 20.5l1.7-5.2A8.5 8.5 0 1 1 21 11.5z"/><path d="M8.5 10h7M8.5 13.5h4.5"/></svg><span class="ping" aria-hidden="true"></span></button>' +
    '<div class="wa-panel" id="wa-panel" role="dialog" aria-label="Simulação de marcação pelo WhatsApp" hidden><div class="wa-top"><div class="wa-avatar" aria-hidden="true"></div><div><b></b><small>Resposta automática</small></div><button class="wa-close" type="button" aria-label="Fechar">×</button></div><div class="wa-body" aria-live="polite"></div><div class="wa-foot"><span>Simulação · <a href="https://chamou.pt" target="_blank" rel="noopener">feito com o Chamou</a></span><button class="wa-replay" type="button">Ver de novo</button></div></div>');
  var fab = document.getElementById('wa-fab'), panel = document.getElementById('wa-panel'), hint = document.getElementById('wa-hint');
  var body = panel.querySelector('.wa-body');
  panel.querySelector('b').textContent = nome;
  panel.querySelector('.wa-avatar').textContent = nome.replace(/^(a|o) sua? |^o seu /i, '').charAt(0).toUpperCase();
  var reduce = window.matchMedia && matchMedia('(prefers-reduced-motion: reduce)').matches;
  var timers = [];
  function add(cls, text) {
    var d = new Date(), m = document.createElement('div'), t = document.createElement('time');
    m.className = 'msg ' + cls; m.textContent = text.replace('{nome}', nome);
    t.textContent = ('0' + d.getHours()).slice(-2) + ':' + ('0' + d.getMinutes()).slice(-2);
    m.appendChild(t); body.appendChild(m); body.scrollTop = body.scrollHeight;
  }
  function stop() { timers.forEach(clearTimeout); timers = []; }
  function play() {
    stop(); body.textContent = '';
    var at = 0;
    window.DEMO.conversa.forEach(function (s) {
      if (reduce) return add(s[0], s[1]);
      at += s[0] === 'in' ? 1700 : 1500;
      if (s[0] === 'in') timers.push(setTimeout(function () {
        var t = document.createElement('div'); t.className = 'msg in typing'; t.innerHTML = '<i></i><i></i><i></i>';
        body.appendChild(t); body.scrollTop = body.scrollHeight;
      }, at - 1100));
      timers.push(setTimeout(function () { var t = body.querySelector('.typing'); if (t) t.remove(); add(s[0], s[1]); }, at));
    });
  }
  function open(e) {
    if (e) e.preventDefault();
    panel.hidden = false; hint.hidden = true; fab.setAttribute('aria-expanded', 'true');
    var p = fab.querySelector('.ping'); if (p) p.remove();
    play();
  }
  function close() { panel.hidden = true; fab.setAttribute('aria-expanded', 'false'); stop(); fab.focus(); }
  fab.addEventListener('click', function () { panel.hidden ? open() : close(); });
  panel.querySelector('.wa-close').addEventListener('click', close);
  panel.querySelector('.wa-replay').addEventListener('click', play);
  document.querySelectorAll('[data-chat]').forEach(function (a) { a.addEventListener('click', open); });
  document.addEventListener('keydown', function (e) { if (e.key === 'Escape' && !panel.hidden) close(); });
})();
