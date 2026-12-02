/* eslint-disable react-refresh/only-export-components */
// Este arquivo exporta o Provider (componente) e também hooks. A regra acima
// só avisa que o Fast Refresh não preserva o estado ao salvar este arquivo.
// Não afeta o funcionamento do jogo.

import {
  createContext,
  useCallback,
  useContext,
  useEffect,
  useMemo,
  useRef,
  useState,
} from "react";

// O nome do arquivo precisa ser IGUAL ao do import (maiúsculas e minúsculas contam).
import { useEsp32, SERIAL_SUPORTADO } from "../services/useESP32";

export { SERIAL_SUPORTADO };

const ESP32Context = createContext(null);

const CORES = ["vermelho", "verde", "amarelo", "azul"];
const CONTROLES = ["preto", "branco", "cinza"];

// fase: "espera" (modo de teste) | "jogando" | "vitoria" | "derrota"
// tempo: segundos restantes (null antes do jogo começar)
// erros: quantas sequências erradas o jogador já enviou
const JOGO_INICIAL = { fase: "espera", tempo: null, erros: 0 };

function paraNumero(texto) {
  const numero = Number(texto);
  return Number.isFinite(numero) ? numero : null;
}

// Separa "TEMPO:240" em { tipo: "TEMPO", valor: "240" }
function separarMensagem(mensagem) {
  const texto = mensagem.trim();
  const indice = texto.indexOf(":");

  return {
    tipo: (indice === -1 ? texto : texto.slice(0, indice)).trim().toUpperCase(),
    valor: indice === -1 ? "" : texto.slice(indice + 1).trim(),
  };
}

// Converte a mensagem serial em um botão reconhecido pelo jogo.
// Por padrão só aceita as 4 cores; com `controles` aceita também preto e branco.
function interpretarBotao(mensagem, controles) {
  let valor = mensagem.trim().toLowerCase();

  if (valor.startsWith("btn:")) {
    valor = valor.slice(4);
  }

  const aceitos = controles ? [...CORES, ...CONTROLES] : CORES;

  return aceitos.includes(valor) ? valor : null;
}

/**
 * Coloque UMA vez no topo do app, dentro do BrowserRouter. Ela nunca é
 * desmontada ao trocar de página, e é por isso que a conexão sobrevive.
 */
export function ESP32Provider({ children }) {
  const [painelPronto, setPainelPronto] = useState(false);
  const [jogo, setJogo] = useState(JOGO_INICIAL);
  const [log, setLog] = useState([
    "> sistema iniciado",
    "> aguardando conexão com o painel de botões",
  ]);

  const ouvintesRef = useRef(new Set());
  const temporizadorOiRef = useRef(null);
  const enviarRef = useRef(null);

  const registrar = useCallback((texto) => {
    setLog((atual) => [...atual, `> ${texto}`].slice(-8));
  }, []);

  // Atualiza o estado do jogo conforme as mensagens do protocolo
  const atualizarEstado = useCallback(
    (mensagem) => {
      const { tipo, valor } = separarMensagem(mensagem);

      switch (tipo) {
        case "PRONTO":
          clearTimeout(temporizadorOiRef.current);
          setPainelPronto(true);
          registrar("painel reconhecido");
          break;

        case "INICIO":
          setJogo({ fase: "jogando", tempo: null, erros: 0 });
          registrar("jogo iniciado");
          break;

        case "TEMPO":
          setJogo((j) => ({ ...j, tempo: paraNumero(valor) }));
          break;

        case "ERRO":
          setJogo((j) => ({
            ...j,
            erros: j.erros + 1,
            tempo: paraNumero(valor),
          }));
          registrar("sequência errada: -1 minuto");
          break;

        case "VITORIA":
          setJogo((j) => ({ ...j, fase: "vitoria" }));
          registrar("sequência correta");
          break;

        case "DERROTA":
          setJogo((j) => ({ ...j, fase: "derrota", tempo: 0 }));
          registrar("tempo esgotado");
          break;

        case "BTN":
          // Quem cuida dos botões são os componentes inscritos (useBotaoESP32)
          break;

        default:
          registrar("sinal desconhecido ignorado");
      }
    },
    [registrar]
  );

  // Cada mensagem atualiza o estado e depois é entregue a quem está inscrito
  const receberMensagem = useCallback(
    (mensagem) => {
      atualizarEstado(mensagem);
      ouvintesRef.current.forEach((ouvinte) => {
        ouvinte(mensagem);
      });
    },
    [atualizarEstado]
  );

  const aoMudarEstado = useCallback(
    (novo, detalhe) => {
      clearTimeout(temporizadorOiRef.current);
      setPainelPronto(false);
      setJogo(JOGO_INICIAL);

      if (novo === "conectando") {
        registrar("procurando o painel...");
      } else if (novo === "conectado") {
        registrar("porta aberta, aguardando o painel");
        // Se o ESP32 não reiniciou ao abrir a porta, ele não diz PRONTO sozinho.
        // Depois de um tempo, perguntamos.
        temporizadorOiRef.current = setTimeout(() => {
          enviarRef.current?.("OI");
        }, 2500);
      } else {
        const rotulo = novo === "erro" ? "falha na conexão" : "desconectado";
        registrar(`${rotulo}${detalhe ? ` (${detalhe})` : ""}`);
      }
    },
    [registrar]
  );

  const { estado, conectar, desconectar, enviar } = useEsp32({
    aoReceberMensagem: receberMensagem,
    aoMudarEstado,
  });

  useEffect(() => {
    enviarRef.current = enviar;
  }, [enviar]);

  useEffect(() => () => clearTimeout(temporizadorOiRef.current), []);

  // Permite que qualquer página escute as mensagens do ESP32.
  const assinarMensagens = useCallback((ouvinte) => {
    ouvintesRef.current.add(ouvinte);

    return () => {
      ouvintesRef.current.delete(ouvinte);
    };
  }, []);

  const valor = useMemo(
    () => ({
      estado,
      painelPronto,
      jogo,
      log,
      conectar,
      desconectar,
      enviar,
      registrar,
      assinarMensagens,
      iniciarJogo: () => enviar("START"),
      voltarAoTeste: () => enviar("RESET"),
      // Injeta uma mensagem como se tivesse vindo do ESP32 (útil sem o hardware).
      // Ex.: simular("BTN:vermelho") ou simular("VITORIA")
      simular: receberMensagem,
    }),
    [
      estado,
      painelPronto,
      jogo,
      log,
      conectar,
      desconectar,
      enviar,
      registrar,
      assinarMensagens,
      receberMensagem,
    ]
  );

  return <ESP32Context.Provider value={valor}>{children}</ESP32Context.Provider>;
}

// Acessa as funções e o estado da conexão.
export function useESP32Context() {
  const contexto = useContext(ESP32Context);

  if (!contexto) {
    throw new Error(
      "useESP32Context deve ser utilizado dentro de ESP32Provider."
    );
  }

  return contexto;
}

// Escuta os apertos de botão. Por padrão, só os 4 coloridos.
// useBotaoESP32(aoApertar, { controles: true }) inclui preto e branco.
export function useBotaoESP32(callback, { controles = false } = {}) {
  const { assinarMensagens } = useESP32Context();
  const callbackRef = useRef(callback);

  useEffect(() => {
    callbackRef.current = callback;
  }, [callback]);

  useEffect(() => {
    return assinarMensagens((mensagem) => {
      const botao = interpretarBotao(mensagem, controles);

      if (botao) {
        callbackRef.current?.(botao);
      }
    });
  }, [assinarMensagens, controles]);
}

// Reage a UM evento do painel, uma vez por mensagem recebida.
// Ex.: useEventoESP32("VITORIA", () => navigate("/Phase2"));
// Tipos: PRONTO, INICIO, TEMPO, ERRO, VITORIA, DERROTA
export function useEventoESP32(tipoEvento, callback) {
  const { assinarMensagens } = useESP32Context();
  const callbackRef = useRef(callback);

  useEffect(() => {
    callbackRef.current = callback;
  }, [callback]);

  useEffect(() => {
    const alvo = tipoEvento.toUpperCase();

    return assinarMensagens((mensagem) => {
      const { tipo, valor } = separarMensagem(mensagem);

      if (tipo === alvo) {
        callbackRef.current?.(valor);
      }
    });
  }, [assinarMensagens, tipoEvento]);
}
