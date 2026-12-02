import { tocarBipe } from "./bipes";
import { tempoRestanteMs } from "./temporizador";

// Liga ou desliga todos os beeps do jogo
const BIPES_ATIVOS = true;

// Quanto menos tempo, mais rápido e mais agudo.
// `ate`: a faixa vale quando restam até tantos segundos.
// `intervalo`: tempo entre um beep e o próximo (ms). `duracao`: tamanho do beep (ms).
// Com mais de 90 segundos sobrando, fica em silêncio. Ordene por `ate`, do menor para o maior.
const FAIXAS = [
  { ate: 7, intervalo: 150, frequencia: 1400, duracao: 70 },
  { ate: 15, intervalo: 300, frequencia: 1100, duracao: 70 },
  { ate: 30, intervalo: 500, frequencia: 950, duracao: 70 },
  { ate: 60, intervalo: 800, frequencia: 800, duracao: 70 },
  { ate: 90, intervalo: 1200, frequencia: 700, duracao: 70 },
];

const VERIFICACAO_MS = 50;

let verificador = null;
let proximoEm = 0;

function faixaDe(segundos) {
  return FAIXAS.find((faixa) => segundos <= faixa.ate) ?? null;
}

function verificar() {
  const restanteMs = tempoRestanteMs();

  // Sem relógio rodando (acertou a senha ou o tempo acabou): para de vez
  if (restanteMs === null) {
    pararBipes();
    return;
  }

  const faixa = faixaDe(restanteMs / 1000);

  // Ainda no silêncio: o primeiro beep sai assim que a faixa começar
  if (!faixa) {
    proximoEm = 0;
    return;
  }

  const agora = Date.now();

  // Se a faixa ficou mais rápida (ex.: depois de uma penalidade), o ritmo novo vale já
  proximoEm = Math.min(proximoEm, agora + faixa.intervalo);

  if (agora >= proximoEm) {
    tocarBipe(faixa.frequencia, faixa.duracao);
    proximoEm = agora + faixa.intervalo;
  }
}

/** Começa a vigiar o relógio e a tocar os beeps. Pode chamar mais de uma vez. */
export function iniciarBipes() {
  if (!BIPES_ATIVOS || verificador !== null) return;

  proximoEm = 0;
  verificador = setInterval(verificar, VERIFICACAO_MS);
}

export function pararBipes() {
  clearInterval(verificador);
  verificador = null;
}
