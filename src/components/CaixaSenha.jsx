import { useEffect, useRef, useState } from "react";

import { useEventoESP32 } from "../context/ESP32Context";
import { PENALIDADE_ERRO_MS, penalizar, pararTemporizador } from "../services/temporizador";
import { useSequencia } from "../services/useSequencia";
import { useTemporizadorFase } from "../services/useTemporizadorFase";

import "./CaixaSenha.css";

// Tempo para o jogador ler "sequência correta" antes de seguir adiante
const ATRASO_ACERTO_MS = 1400;

const CORES = {
  vermelho: { nome: "Vermelho", hex: "#ff4040" },
  verde: { nome: "Verde", hex: "#2fd16b" },
  amarelo: { nome: "Amarelo", hex: "#ffd23a" },
  azul: { nome: "Azul", hex: "#2f7bff" },
};

// Teclas de controle mostradas como legenda dentro da caixa
const TECLAS = [
  { nome: "Preto", acao: "limpar", hex: "#000000" },
  { nome: "Branco", acao: "enviar", hex: "#ffffff" },
  { nome: "Cinza", acao: "fechar", hex: "#8a8f8c" },
];

function mensagemDeStatus(resultado, digitadas, total, comPenalidade) {
  if (resultado === "acerto") return "Sequência correta. Acesso liberado.";

  if (resultado === "erro") {
    if (!comPenalidade) return "Sequência incorreta. Tente novamente.";
    const minutos = PENALIDADE_ERRO_MS / 60000;
    return `Sequência incorreta. -${minutos} ${minutos === 1 ? "minuto" : "minutos"}.`;
  }

  if (resultado === "incompleta") {
    const faltam = total - digitadas.length;
    return `Faltam ${faltam} ${faltam === 1 ? "cor" : "cores"}. Complete a sequência.`;
  }

  if (digitadas.length === 0) return "Digite a sequência nos botões do painel.";
  return `${digitadas.length} de ${total} cores.`;
}

// A janela em si. Só existe enquanto a caixa está aberta: ao abrir ela começa
// vazia e, enquanto estiver fechada, os botões coloridos não registram nada.
function JanelaSenha({ senha, titulo, comPenalidade, aoAcertar, aoErrar, aoFechar }) {
  const [erros, setErros] = useState(0);
  const janelaRef = useRef(null);

  const { digitadas, resultado } = useSequencia({
    senha,
    aoAcertar,
    aoErrar: (tentativa) => {
      setErros((n) => n + 1);
      aoErrar?.(tentativa);
    },
  });

  // Foco na janela ao abrir, volta ao elemento anterior ao fechar, e trava a rolagem
  useEffect(() => {
    const anterior = document.activeElement;
    const overflowAnterior = document.body.style.overflow;

    janelaRef.current?.focus();
    document.body.style.overflow = "hidden";

    return () => {
      document.body.style.overflow = overflowAnterior;
      if (anterior instanceof HTMLElement) anterior.focus();
    };
  }, []);

  // Esc também fecha (para quem está no teclado)
  useEffect(() => {
    function aoTeclar(evento) {
      if (evento.key === "Escape") aoFechar();
    }
    window.addEventListener("keydown", aoTeclar);
    return () => window.removeEventListener("keydown", aoTeclar);
  }, [aoFechar]);

  const status =
    resultado === "acerto" ? "acerto" : resultado === "erro" ? "erro" : "neutro";

  return (
    <div className="cs">
      <div
        ref={janelaRef}
        className="cs-janela"
        role="dialog"
        aria-modal="true"
        aria-labelledby="cs-titulo"
        tabIndex={-1}
      >
        <div className="cs-barra">
          <h2 id="cs-titulo">{titulo}</h2>
          <span className="cs-controles" aria-hidden="true">
            <i />
            <i />
          </span>
        </div>

        <div className="cs-corpo">
          <p className="cs-instrucao">
            Qual é a sequência? Aperte as cores na ordem em que você acha que
            ela é e depois confirme.
          </p>

          {/* key: remonta a cada erro para a animação de tremor tocar de novo */}
          <ol
            key={`slots-${erros}`}
            className={`cs-slots${resultado === "erro" ? " cs-slots--erro" : ""}`}
            style={{ "--n": senha.length }}
            aria-label="Sequência digitada"
          >
            {senha.map((_, i) => {
              const cor = digitadas[i];
              const info = cor ? CORES[cor] : null;
              return (
                <li key={i} className={`cs-slot${info ? " cs-slot--cheio" : ""}`}>
                  <span
                    className="cs-slot-cor"
                    style={info ? { "--cor": info.hex } : undefined}
                    aria-hidden="true"
                  >
                    {info ? "" : "_"}
                  </span>
                  <span className="cs-slot-nome">
                    {info ? info.nome : <span className="cs-sr">vazio</span>}
                  </span>
                </li>
              );
            })}
          </ol>

          <p
            className={`cs-status cs-status--${status}`}
            role="status"
            aria-live="polite"
          >
            &gt; {mensagemDeStatus(resultado, digitadas, senha.length, comPenalidade)}
          </p>

          <ul className="cs-teclas" aria-label="Botões de controle">
            {TECLAS.map((tecla) => (
              <li key={tecla.nome} className="cs-tecla">
                <span
                  className="cs-tecla-cor"
                  style={{ backgroundColor: tecla.hex }}
                  aria-hidden="true"
                />
                <strong>{tecla.nome}</strong> {tecla.acao}
              </li>
            ))}
          </ul>

          <button type="button" className="cs-fechar" onClick={aoFechar}>
            Fechar (Esc)
          </button>
        </div>
      </div>
    </div>
  );
}

/**
 * Caixa para digitar a senha. Fica invisível até o jogador apertar o botão
 * CINZA do painel; apertar o cinza de novo fecha.
 *
 * Use uma vez por fase:
 *   <CaixaSenha senha={SENHA_FASE_1} aoAcertar={() => navigate("/Phase2")} />
 *
 * senha: array de cores, ex.: ["vermelho", "verde", "amarelo"]
 * fase: nome da fase (ex.: "fase1"). Liga o relógio de 3 minutos: cada senha
 *   errada tira 1 minuto e, quando o tempo acaba, vai para a tela de derrota.
 *   Sem esta prop, não há relógio.
 * aoAcertar(): chamada depois de mostrar "sequência correta"
 * aoErrar(tentativa): chamada a cada sequência completa e errada
 * titulo: texto da barra da janela
 */
export default function CaixaSenha({
  senha,
  fase,
  aoAcertar,
  aoErrar,
  titulo = "senha.exe",
}) {
  const [aberta, setAberta] = useState(false);
  const [vencida, setVencida] = useState(false);
  const temporizador = useRef(null);

  useEffect(() => () => clearTimeout(temporizador.current), []);

  // Relógio da fase: começa ao abrir a página e leva à derrota se acabar
  useTemporizadorFase(fase);

  // O cinza abre e fecha a caixa (menos depois de acertar, para não cancelar a saída)
  useEventoESP32("BTN", (botao) => {
    if (botao.toLowerCase() === "cinza" && !vencida) {
      setAberta((atual) => !atual);
    }
  });

  function tratarAcerto() {
    // Para o relógio na hora, para o tempo não acabar durante o "sequência correta"
    if (fase) pararTemporizador();
    setVencida(true);
    temporizador.current = setTimeout(() => {
      setVencida(false);
      setAberta(false);
      aoAcertar?.();
    }, ATRASO_ACERTO_MS);
  }

  function tratarErro(tentativa) {
    if (fase) penalizar();
    aoErrar?.(tentativa);
  }

  if (!aberta) return null;

  return (
    <JanelaSenha
      senha={senha}
      titulo={titulo}
      comPenalidade={Boolean(fase)}
      aoAcertar={tratarAcerto}
      aoErrar={tratarErro}
      aoFechar={() => {
        if (!vencida) setAberta(false);
      }}
    />
  );
}
