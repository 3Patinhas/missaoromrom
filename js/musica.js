/* musica.js - música de fundo de cada fase + botão de mutar.
   - Cada página diz a sua faixa em <audio data-track="musica1">; o arquivo é procurado em music/<faixa>.mp3 (ou .m4a, .wav, .ogg).
   - O jogo chama Musica.start() quando o jogador aperta A/B depois do texto inicial (o toque libera o áudio no iPhone).
   - O botão só liga/desliga o som; quem silenciou continua silenciado nas outras fases (sessionStorage).
   O menu usa musica0 e começa a tocar no primeiro toque (o iPhone só libera som depois de um toque). */
(function () {
  const btn = document.getElementById('musicBtn'), bgm = document.getElementById('bgm');
  if (!btn || !bgm) return;
  const track = bgm.getAttribute('data-track'), K = 'tp_mute', EXT = ['mp3', 'm4a', 'wav', 'ogg'];
  let muted = false, missing = false, started = false, ei = 0;
  try { muted = sessionStorage.getItem(K) === '1'; } catch (e) {}
  bgm.volume = 0.5; bgm.loop = true;
  const save = () => { try { sessionStorage.setItem(K, muted ? '1' : '0'); } catch (e) {} };
  function paint() {
    const on = !muted && !missing;
    btn.classList.toggle('on', on); btn.classList.toggle('missing', missing);
    btn.setAttribute('aria-pressed', String(on));
    btn.setAttribute('aria-label', missing ? 'Música indisponível' : on ? 'Silenciar música' : 'Ligar música');
    btn.title = missing ? 'Coloque o arquivo em music/' + track + '.mp3' : on ? 'Silenciar música' : 'Ligar música';
  }
  function load() { bgm.src = 'music/' + track + '.' + EXT[ei]; }
  function play() {
    if (!track || muted || missing) return;
    if (!bgm.src) load();
    const p = bgm.play(); if (p && p.catch) p.catch(() => {});
  }
  if (track) bgm.addEventListener('error', () => {                  // tenta a próxima extensão; acabou: arquivo não existe
    if (++ei < EXT.length) { load(); if (started && !muted) play(); }
    else { missing = true; paint(); console.info('[musica] arquivo não encontrado: music/' + track); }
  });

  window.Musica = { start() { started = true; if (bgm.paused) play(); }, get muted() { return muted; } };

  btn.addEventListener('click', () => {
    muted = !muted; save(); paint();
    if (muted) bgm.pause(); else { started = true; play(); }
  });
  document.addEventListener('visibilitychange', () => {
    if (document.hidden) bgm.pause(); else if (started) play();
  });
  paint();
})();
