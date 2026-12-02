// Relógio das fases, sem tela. Fica fora do React de propósito: assim ele
// continua valendo quando o jogador troca de página dentro da mesma fase
// (como na fase 3, que tem Início, Regras e Galeria).

export const DURACAO_FASE_MS = 3 * 60 * 1000; // tempo de cada fase
export const PENALIDADE_ERRO_MS = 60 * 1000; // quanto se perde ao errar a senha

const CHAVE = "temporizador-fase";

let faseAtual = null; // ex.: "fase1" (null = nenhum relógio rodando)
let fimEmMs = null; // instante (Date.now) em que o tempo acaba
let temporizador = null;
const ouvintes = new Set();

// O prazo fica salvo na sessão, então recarregar a página não devolve o tempo
function salvar() {
  try {
    if (faseAtual === null) {
      sessionStorage.removeItem(CHAVE);
    } else {
      sessionStorage.setItem(CHAVE, JSON.stringify({ fase: faseAtual, fimEm: fimEmMs }));
    }
  } catch {
    // sem sessionStorage: o relógio só não sobrevive a um recarregamento
  }
}

function carregar() {
  try {
    const bruto = sessionStorage.getItem(CHAVE);
    if (!bruto) return;

    const { fase, fimEm } = JSON.parse(bruto);
    if (typeof fase === "string" && Number.isFinite(fimEm)) {
      faseAtual = fase;
      fimEmMs = fimEm;
    }
  } catch {
    // ignora dados inválidos
  }
}

// Agenda o aviso para o instante exato em que o tempo acaba
function armar() {
  clearTimeout(temporizador);
  if (fimEmMs === null) return;
  temporizador = setTimeout(esgotar, Math.max(0, fimEmMs - Date.now()));
}

function esgotar() {
  pararTemporizador();
  ouvintes.forEach((ouvinte) => ouvinte());
}

/**
 * Começa o relógio de uma fase. Se essa mesma fase já estiver rodando (por
 * exemplo, ao trocar de página dentro da fase 3), o relógio continua de onde está.
 */
export function iniciarFase(fase) {
  if (faseAtual === fase && fimEmMs !== null) {
    armar();
    return;
  }

  faseAtual = fase;
  fimEmMs = Date.now() + DURACAO_FASE_MS;
  salvar();
  armar();
}

/** Tira um tempo (por padrão, o de uma senha errada). Se zerar, o tempo acaba. */
export function penalizar(ms = PENALIDADE_ERRO_MS) {
  if (fimEmMs === null) return;

  fimEmMs -= ms;
  salvar();
  armar();
}

/** Para o relógio (use quando o jogador acertar a senha da fase). */
export function pararTemporizador() {
  clearTimeout(temporizador);
  faseAtual = null;
  fimEmMs = null;
  salvar();
}

/** Milissegundos que faltam, ou null se não houver relógio rodando. */
export function tempoRestanteMs() {
  return fimEmMs === null ? null : Math.max(0, fimEmMs - Date.now());
}

/** Chama `ouvinte` quando o tempo acabar. Retorna a função para cancelar. */
export function aoEsgotar(ouvinte) {
  ouvintes.add(ouvinte);
  return () => {
    ouvintes.delete(ouvinte);
  };
}

carregar();
