import { CORES_DO_PAINEL } from "./painel";

// Todas as cores usadas nos fundos da página.
// Laranja e roxo não existem no painel: são distratores.
export const PALETA = {
  vermelho: "#c92a2a",
  azul: "#2b6fd6",
  amarelo: "#f0b92b",
  verde: "#237a47",
  laranja: "#d9480f",
  roxo: "#7a4bc2",
};

// Seções da página, de CIMA para BAIXO.
// O fundo vem da PALETA a partir de `cor`, então o que o jogador vê e o que o
// validador espera nunca discordam. Para trocar uma cor, mude só o nome aqui.
export const SECOES = [
  {
    id: "inicio",
    cor: "vermelho",
    texto: "claro",
    arte: "post",
    titulo: "Publique suas paixões, do seu jeito",
    corpo: "Crie um blog único e bonito com facilidade.",
    botao: true,
  },
  {
    id: "design",
    cor: "azul",
    texto: "claro",
    arte: "paleta",
    titulo: "Escolha o design perfeito",
    corpo:
      "Monte um blog que combina com o seu estilo. Escolha entre modelos fáceis de usar, com layouts flexíveis e centenas de imagens de fundo, ou crie algo do zero.",
  },
  {
    id: "endereco",
    cor: "amarelo",
    texto: "escuro",
    arte: "endereco",
    titulo: "Tenha o seu endereço",
    corpo:
      "Dê ao seu blog uma casa de verdade. Pegue um endereço gratuito do site ou compre um domínio próprio em poucos cliques.",
  },
  {
    id: "renda",
    cor: "verde",
    texto: "claro",
    arte: "moedas",
    titulo: "Ganhe com o seu trabalho",
    corpo:
      "Seu esforço pode render. Anúncios relevantes podem aparecer automaticamente no blog para você ter uma renda publicando sobre o que gosta.",
  },
  {
    id: "publico",
    cor: "roxo",
    texto: "claro",
    arte: "grafico",
    titulo: "Conheça o seu público",
    corpo:
      "Descubra quais publicações fazem sucesso com as estatísticas do próprio site. Veja de onde vêm os leitores e o que interessa a eles.",
  },
  {
    id: "memorias",
    cor: "vermelho",
    texto: "claro",
    arte: "fotos",
    titulo: "Guarde as suas memórias",
    corpo:
      "Salve os momentos que importam. Armazene com segurança milhares de textos, fotos e vídeos.",
  },
];

// A SENHA DA FASE 1: os fundos lidos de BAIXO para CIMA, ignorando as cores
// que o painel não tem (os distratores). Hoje resulta em:
// vermelho, verde, amarelo, azul, vermelho
export const SENHA_FASE_1 = [...SECOES]
  .reverse()
  .map((secao) => secao.cor)
  .filter((cor) => CORES_DO_PAINEL.includes(cor));
