import { useEffect, useRef, useState } from "react";
import { useNavigate } from "react-router-dom";
import { SERIAL_SUPORTADO } from "./services/useESP32";
import { liberarAudio } from "./services/bipes";

import { useESP32Context, useBotaoESP32 } from "./context/ESP32Context";

import "./css/App.css";

const NOME_DO_JOGO = "A Sequência";
const ROTA_DO_JOGO = "/Phase1";

// Ao clicar em ENTRAR, manda START para o ESP32: o relógio de 5 minutos começa
// e a sequência passa a ser conferida pelo painel.
// Deixe false enquanto estiver só testando os botões (o painel continua
// reportando cada aperto, mas sem relógio, buzzer ou penalidades).
const INICIAR_JOGO_NO_ESP = false;

// Os botões físicos. Os ids são os nomes que o ESP32 envia (BTN:vermelho, BTN:preto, ...).
// A ordem define as teclas 1 a 6 no modo simulado.
const BOTOES = [
  { id: "preto", nome: "Preto", hex: "#000000", textoAceso: "#ffffff" },
  { id: "azul", nome: "Azul", hex: "#2f7bff" },
  { id: "amarelo", nome: "Amarelo", hex: "#ffd23a" },
  { id: "verde", nome: "Verde", hex: "#2fd16b" },
  { id: "branco", nome: "Branco", hex: "#ffffff" },
  { id: "vermelho", nome: "Vermelho", hex: "#ff4040" },
];

// Sequência só do tutorial (não é a do jogo)
const SEQUENCIA_TESTE = ["vermelho", "amarelo", "azul"];

const ROTULO_ESTADO = {
  desconectado: "SEM SINAL",
  conectando: "PROCURANDO...",
  conectado: "CONECTADO",
  erro: "FALHA NA CONEXÃO",
};

function Janela({ id, titulo, children }) {
  return (
    <section className="lp-janela" aria-labelledby={id}>
      <div className="lp-janela-barra">
        <h2 id={id}>{titulo}</h2>
        <span className="lp-janela-controles" aria-hidden="true">
          <i />
          <i />
        </span>
      </div>
      <div className="lp-janela-corpo">{children}</div>
    </section>
  );
}

export default function LandingPage() {
  const navigate = useNavigate();

  // Conexão, registro e comandos vêm do contexto (uma conexão para o site todo)
  const {
    estado,
    painelPronto,
    log,
    conectar,
    desconectar,
    iniciarJogo,
    registrar,
  } = useESP32Context();

  const [simulado, setSimulado] = useState(false);
  const [progresso, setProgresso] = useState(0);
  const [aceso, setAceso] = useState(null);
  const temporizador = useRef(null);

  const concluido = progresso >= SEQUENCIA_TESTE.length;

  function apertar(id) {
    const botao = BOTOES.find((b) => b.id === id);
    if (!botao) return;

    const nome = botao.nome.toLowerCase();

    setAceso(id);
    clearTimeout(temporizador.current);
    temporizador.current = setTimeout(() => setAceso(null), 350);

    if (concluido) {
      registrar(`botão ${nome}`);
    } else if (id === "preto") {
      // No jogo, o preto apaga o que foi digitado
      setProgresso(0);
      registrar("sequência apagada");
    } else if (id === "branco") {
      // O branco "envia"; o teste não usa, então só acende na tela
      registrar("botão branco");
    } else if (id === SEQUENCIA_TESTE[progresso]) {
      setProgresso(progresso + 1);
      registrar(`botão ${nome}: correto`);
    } else {
      setProgresso(0);
      registrar(`botão ${nome}: errado, recomece`);
    }
  }

  // Botões apertados no painel de verdade (as 4 cores + preto e branco)
  useBotaoESP32(apertar, { controles: true });

  // No modo simulado, as teclas 1 a 6 funcionam como os botões
  useEffect(() => {
    if (!simulado) return undefined;

    function aoTeclar(evento) {
      if (evento.target instanceof HTMLInputElement) return;
      const botao = BOTOES[Number(evento.key) - 1];
      if (botao) apertar(botao.id);
    }

    window.addEventListener("keydown", aoTeclar);
    return () => window.removeEventListener("keydown", aoTeclar);
  });

  useEffect(() => () => clearTimeout(temporizador.current), []);

  function recomecarTeste() {
    setProgresso(0);
    registrar("teste reiniciado");
  }

  async function entrar() {
    // O navegador só libera o som depois de um clique: é este
    liberarAudio();

    if (INICIAR_JOGO_NO_ESP && estado === "conectado") {
      await iniciarJogo();
    }
    navigate(ROTA_DO_JOGO);
  }

  const rotuloEstado =
    estado === "conectado" && painelPronto
      ? "PAINEL RECONHECIDO"
      : ROTULO_ESTADO[estado];

  return (
    <div className="lp">
      <header className="lp-topo">
        <p className="lp-sala">SALA 01 // CONEXÃO ESTABELECIDA</p>
        <h1 className="lp-titulo">{NOME_DO_JOGO}</h1>
        <p className="lp-intro">
          Bem-vindo(a). Antes de entrar, precisamos conferir se os botões
          estão te ouvindo. Siga as instruções e não feche esta janela.
        </p>
      </header>

      <main className="lp-janelas">
        <Janela id="lp-tutorial" titulo="tutorial.exe">
          <ol className="lp-passos">
            <li>
              <strong>Procure.</strong> Em alguns sites existe uma sequência de
              cores escondida. Ela pode estar onde você menos espera.
            </li>
            <li>
              <strong>Anote.</strong> A ordem importa. Uma cor fora do lugar
              invalida tudo.
            </li>
            <li>
              <strong>Aperte.</strong> Use os botões coloridos do painel,
              na mesma ordem em que você encontrou as cores.
            </li>
          </ol>
        </Janela>

        <Janela id="lp-conexao" titulo="conexao.exe">
          <div className="lp-form">
            <p>
              Conecte o painel ao computador pelo cabo USB e clique no botão
              abaixo. O navegador vai pedir para você escolher a porta.
            </p>
            <div className="lp-form-linha">
              {estado === "conectado" ? (
                <button type="button" className="lp-btn" onClick={desconectar}>
                  Desconectar
                </button>
              ) : (
                <button
                  type="button"
                  className="lp-btn"
                  onClick={conectar}
                  disabled={estado === "conectando" || !SERIAL_SUPORTADO}
                >
                  Selecionar porta
                </button>
              )}
            </div>
            {!SERIAL_SUPORTADO && (
              <p className="lp-aviso" role="alert">
                Este navegador não tem acesso à porta serial. Abra a página no
                Chrome ou no Edge, no computador.
              </p>
            )}
          </div>

          <p className={`lp-estado lp-estado--${estado}`} role="status">
            <span className="lp-led" aria-hidden="true" />
            {rotuloEstado}
          </p>

          <div className="lp-console" aria-label="Registro do sistema" aria-live="polite">
            {log.map((linha, i) => (
              <p key={`${i}-${linha}`}>{linha}</p>
            ))}
            <p className="lp-cursor" aria-hidden="true">
              &gt;
            </p>
          </div>

          <label className="lp-check">
            <input
              type="checkbox"
              checked={simulado}
              onChange={(e) => setSimulado(e.target.checked)}
            />
            Testar sem o painel (cliques na tela ou teclas 1 a 6)
          </label>
          <p className="lp-nota">
            Dica: feche o Monitor Serial da Arduino IDE antes de conectar, pois
            só um programa pode usar a porta por vez. Algumas placas reiniciam
            ao abrir a conexão, então espere um segundo antes de apertar os
            botões.
          </p>
        </Janela>

        <Janela id="lp-teste" titulo="teste.exe">
          <p className="lp-instrucao">Aperte estes botões, nesta ordem:</p>

          <ol className="lp-alvo" aria-label="Sequência do teste">
            {SEQUENCIA_TESTE.map((id, i) => {
              const botao = BOTOES.find((b) => b.id === id);
              const situacao =
                i < progresso ? "feito" : i === progresso ? "atual" : "espera";
              return (
                <li key={id} className={`lp-alvo-item lp-alvo-item--${situacao}`}>
                  <span
                    className="lp-alvo-cor"
                    style={{ backgroundColor: botao.hex }}
                    aria-hidden="true"
                  />
                  {botao.nome}
                  {situacao === "feito" && <span className="lp-ok"> ✓</span>}
                </li>
              );
            })}
          </ol>

          <div className="lp-botoes">
            {BOTOES.map((botao) => (
              <button
                key={botao.id}
                type="button"
                className={`lp-botao${aceso === botao.id ? " lp-botao--aceso" : ""}`}
                style={{ "--cor": botao.hex, "--texto-aceso": botao.textoAceso }}
                disabled={!simulado}
                onClick={() => apertar(botao.id)}
              >
                {botao.nome}
              </button>
            ))}
          </div>

          <p className="lp-resultado" role="status">
            {concluido
              ? "Teste concluído. A porta está destrancada."
              : `Progresso: ${progresso} de ${SEQUENCIA_TESTE.length}`}
          </p>

          {progresso > 0 && !concluido && (
            <button
              type="button"
              className="lp-btn lp-btn--discreto"
              onClick={recomecarTeste}
            >
              Recomeçar teste
            </button>
          )}
        </Janela>
      </main>

      <footer className="lp-entrar">
        <button
          type="button"
          className="lp-entrar-botao"
          disabled={!concluido}
          onClick={entrar}
          aria-describedby="lp-entrar-aviso"
        >
          ENTRAR
        </button>
        <p id="lp-entrar-aviso" className="lp-nota">
          {concluido
            ? "Tudo certo. Boa sorte."
            : "Conclua o teste para destrancar a porta."}
        </p>
      </footer>
    </div>
  );
}
