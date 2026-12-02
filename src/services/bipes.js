// Beeps gerados direto no navegador (Web Audio API), sem arquivos de áudio.

const VOLUME = 0.12; // de 0 a 1

let contexto = null;

function obterContexto() {
  if (contexto) return contexto;

  const Contexto =
    typeof window !== "undefined" && (window.AudioContext || window.webkitAudioContext);
  if (!Contexto) return null;

  contexto = new Contexto();
  return contexto;
}

/**
 * Os navegadores só liberam o som depois de um clique do jogador.
 * Chame esta função dentro de um clique (o botão ENTRAR da landing, por exemplo).
 */
export function liberarAudio() {
  const ctx = obterContexto();
  if (ctx && ctx.state === "suspended") {
    ctx.resume().catch(() => {});
  }
}

/** Toca um beep curto. frequencia em Hz, duracaoMs em milissegundos. */
export function tocarBipe(frequencia = 800, duracaoMs = 70) {
  const ctx = obterContexto();
  if (!ctx) return;

  if (ctx.state === "suspended") {
    ctx.resume().catch(() => {});
  }

  const inicio = ctx.currentTime;
  const fim = inicio + duracaoMs / 1000;

  const oscilador = ctx.createOscillator();
  const ganho = ctx.createGain();

  oscilador.type = "square"; // som de beep retro
  oscilador.frequency.value = frequencia;

  // Sobe e desce o volume rapidinho para não dar estalo no começo e no fim
  ganho.gain.setValueAtTime(0, inicio);
  ganho.gain.linearRampToValueAtTime(VOLUME, inicio + 0.005);
  ganho.gain.setValueAtTime(VOLUME, Math.max(inicio + 0.005, fim - 0.01));
  ganho.gain.linearRampToValueAtTime(0, fim);

  oscilador.connect(ganho).connect(ctx.destination);
  oscilador.start(inicio);
  oscilador.stop(fim + 0.02);
}
