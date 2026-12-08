/* musica.js - botão de música: o toque libera o áudio (exigência do iOS) e liga/desliga a trilha */
(function () {
  const btn = document.getElementById('musicBtn'), bgm = document.getElementById('bgm');
  if (!btn || !bgm) return;
  let wantOn = false, missing = false;
  bgm.volume = 0.5;
  function paint() {
    const on = wantOn && !missing;
    btn.classList.toggle('on', on); btn.classList.toggle('missing', missing);
    btn.setAttribute('aria-pressed', String(on));
    btn.setAttribute('aria-label', missing ? 'Música indisponível' : on ? 'Desligar música' : 'Ligar música');
    btn.title = missing ? 'Coloque o arquivo de música em audio/' : on ? 'Desligar música' : 'Ligar música';
  }
  bgm.addEventListener('error', () => { missing = true; wantOn = false; paint(); console.info('[musica] arquivo de áudio não encontrado'); });
  btn.addEventListener('click', async () => {
    if (wantOn) { wantOn = false; bgm.pause(); paint(); return; }
    wantOn = true; missing = false; paint();
    try { await bgm.play(); }
    catch (e) { if (e && e.name === 'NotSupportedError') missing = true; wantOn = false; }
    paint();
  });
  document.addEventListener('visibilitychange', () => {
    if (document.hidden) bgm.pause(); else if (wantOn) bgm.play().catch(() => {});
  });
})();
