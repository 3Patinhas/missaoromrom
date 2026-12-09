/* rotas.js - endereços das páginas (nomes em formato de token, para não dar pra "adivinhar" a próxima fase pela URL)
   e o progresso salvo do jogo. Para renomear uma página: troque o arquivo .html e o nome aqui. */
(function () {
'use strict';
window.ROTAS = { menu: './index.html', f1: './t-a6faa76876ad.html', f2: './t-98aee41d1d06.html', f3: './t-9efd755530f7.html' };
// progresso: quantas fases já foram completadas (0 a 3). A fase N fica liberada quando a N-1 foi completada.
const K = 'tp_progresso';
window.PROG = {
  get() { try { return Math.min(3, Math.max(0, parseInt(localStorage.getItem(K), 10) || 0)); } catch (e) { return 0; } },
  done(n) { try { if (n > this.get()) localStorage.setItem(K, String(n)); } catch (e) {} },
  unlocked(n) { return n <= 1 || this.get() >= n - 1; }
};
})();
