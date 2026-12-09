/* musica.js - botão de música: o toque libera o áudio (exigência do iOS) e liga/desliga a trilha.
   O estado (ligada/desligada e posição) fica no sessionStorage, então a música continua ao trocar de página. */
(function () {
  const btn = document.getElementById('musicBtn'), bgm = document.getElementById('bgm');
  if (!btn || !bgm) return;
  const K = 'tp_music', KT = 'tp_music_t';
  let wantOn = false, missing = false, t0 = 0;
  try { wantOn = sessionStorage.getItem(K) === '1'; t0 = parseFloat(sessionStorage.getItem(KT)) || 0; } catch (e) {}
  bgm.volume = 0.5;
  const save = () => { try { sessionStorage.setItem(K, wantOn ? '1' : '0'); sessionStorage.setItem(KT, String(bgm.currentTime || 0)); } catch (e) {} };
  function paint() {
    const on = wantOn && !missing;
    btn.classList.toggle('on', on); btn.classList.toggle('missing', missing);
    btn.setAttribute('aria-pressed', String(on));
    btn.setAttribute('aria-label', missing ? 'Música indisponível' : on ? 'Desligar música' : 'Ligar música');
    btn.title = missing ? 'Coloque o arquivo de música em audio/' : on ? 'Desligar música' : 'Ligar música';
  }
  function play() {
    return bgm.play().catch(e => { if (e && e.name === 'NotSupportedError') { missing = true; wantOn = false; paint(); save(); } });
  }
  bgm.addEventListener('error', () => { missing = true; wantOn = false; paint(); save(); console.info('[musica] arquivo de áudio não encontrado'); });
  bgm.addEventListener('timeupdate', save);
  if (t0 > 0) bgm.addEventListener('loadedmetadata', () => { try { if (bgm.duration > t0) bgm.currentTime = t0; } catch (e) {} }, { once: true });

  btn.addEventListener('click', () => {
    if (wantOn && !bgm.paused) { wantOn = false; bgm.pause(); paint(); save(); return; }
    wantOn = true; missing = false; paint(); save(); play();
  });
  // veio de outra página com a música ligada: tenta continuar na hora; se o iPhone bloquear, volta no primeiro toque
  if (wantOn) {
    bgm.preload = 'auto'; paint(); play();
    const resume = e => {
      if (btn.contains(e.target)) return;
      if (!wantOn || missing) return cleanup();
      if (!bgm.paused) return cleanup();
      bgm.play().then(cleanup).catch(() => {});
    };
    const evs = ['pointerup', 'touchend', 'click'];
    const cleanup = () => evs.forEach(ev => document.removeEventListener(ev, resume, true));
    evs.forEach(ev => document.addEventListener(ev, resume, true));
  }
  document.addEventListener('visibilitychange', () => {
    if (document.hidden) { save(); bgm.pause(); } else if (wantOn && !missing) play();
  });
  addEventListener('pagehide', save);
  paint();
})();
