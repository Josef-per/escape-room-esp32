import { CORES_DO_PAINEL } from "./painel";

// Cores das peças do jogo de tabuleiro (usadas para desenhar as peças).
// Laranja e roxo não existem no painel: são distratores.
export const CORES = {
  verde: { nome: "Verde", hex: "#2e9e5b" },
  vermelho: { nome: "Vermelho", hex: "#d63c3c" },
  roxo: { nome: "Roxo", hex: "#7a4bc2" },
  amarelo: { nome: "Amarelo", hex: "#f0b92b" },
  azul: { nome: "Azul", hex: "#2b6fd6" },
  laranja: { nome: "Laranja", hex: "#ef7d22" },
};

// A trilha da "Partida lendária" da Galeria, exatamente como aparece na foto.
// Para mudar a resposta, é só trocar a ordem aqui.
export const SEQUENCIA = ["azul", "amarelo", "vermelho", "verde"];

// Ordem de turnos mostrada nas Regras. É uma ISCA: não é a sequência.
export const ORDEM_DE_TURNOS = ["azul", "laranja", "vermelho", "amarelo"];

// A SENHA DA FASE 3: a trilha lendária, ignorando as cores que o painel não
// tem (o roxo é um distrator). Hoje resulta em: amarelo, vermelho, verde
export const SENHA_FASE_3 = SEQUENCIA.filter((cor) =>
  CORES_DO_PAINEL.includes(cor)
);
