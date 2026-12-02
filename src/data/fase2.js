import { CORES_DO_PAINEL } from "./painel";

// Catálogo completo (a ordem aqui é "embaralhada" de propósito).
// `familia` diz a qual cor do painel a tinta corresponde. As que não têm
// `familia` (areia, rosa, cinza...) são distratores.
export const CORES = [
  { codigo: "AR-014", nome: "Areia de Duna", hex: "#D9C2A0" },
  { codigo: "VR-102", nome: "Vermelho Cereja", hex: "#C62D3A", familia: "vermelho" },
  { codigo: "CZ-240", nome: "Cinza Chumbo", hex: "#4A4F57" },
  { codigo: "AZ-310", nome: "Azul Oceano", hex: "#1F5FA8", familia: "azul" },
  { codigo: "RS-058", nome: "Rosa Antigo", hex: "#D9A5A8" },
  { codigo: "AM-077", nome: "Amarelo Milho", hex: "#F2C230", familia: "amarelo" },
  { codigo: "BR-001", nome: "Branco Gelo", hex: "#F1F3F2" },
  { codigo: "TC-133", nome: "Terracota", hex: "#B8573A" },
  { codigo: "VD-205", nome: "Verde Folha", hex: "#3E8E4E", familia: "verde" },
  { codigo: "LL-091", nome: "Lilás Névoa", hex: "#B9ABD1" },
  { codigo: "MR-166", nome: "Marrom Café", hex: "#5B3A29" },
  { codigo: "PT-999", nome: "Preto Grafite", hex: "#1E1F22" },
];

// As tintas da seção "Mais vendidas do mês", na ordem em que aparecem na tela.
// Para trocar as cores do enigma, troque os códigos aqui.
export const MAIS_VENDIDAS = ["VR-102", "AZ-310", "AM-077", "VD-205"];

export const porCodigo = (codigo) => CORES.find((c) => c.codigo === codigo);

const numeroDoCodigo = (codigo) => Number(codigo.split("-")[1]);

// A SENHA DA FASE 2: as cores da seção "Mais vendidas", mas na ordem do NÚMERO
// do código, do menor para o maior (e não na ordem do ranking). Hoje resulta em:
// AM-077, VR-102, VD-205, AZ-310 = amarelo, vermelho, verde, azul
export const SENHA_FASE_2 = [...MAIS_VENDIDAS]
  .sort((a, b) => numeroDoCodigo(a) - numeroDoCodigo(b))
  .map((codigo) => porCodigo(codigo).familia)
  .filter((familia) => CORES_DO_PAINEL.includes(familia));
