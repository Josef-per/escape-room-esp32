import { useCallback, useEffect, useRef, useState } from "react";
import { useBotaoESP32 } from "../context/ESP32Context";

// Só estas cores entram na sequência. Qualquer outro botão (como o cinza,
// que abre a caixa de senha) é ignorado aqui.
const CORES_ACEITAS = ["vermelho", "verde", "amarelo", "azul"];

/**
 * Junta os botões apertados no painel e confere com a senha da fase.
 * Funciona para qualquer fase: basta passar a senha dela.
 *
 *   - cor (vermelho, verde, amarelo, azul): entra na sequência digitada
 *   - preto: apaga o que foi digitado
 *   - branco: envia. Acertou -> aoAcertar(); errou -> aoErrar() e apaga
 *
 * senha: array de cores, ex.: ["vermelho", "verde", "amarelo"]
 * aoAcertar(): chamada uma única vez, quando a sequência enviada está certa
 * aoErrar(digitadas): chamada quando a sequência completa enviada está errada
 *
 * Retorna:
 *   digitadas: cores digitadas até agora
 *   resultado: null | "acerto" | "erro" | "incompleta" (resultado do último envio)
 *   limpar(): apaga o que foi digitado
 *   reiniciar(): apaga tudo e volta a aceitar botões depois de um acerto
 */
export function useSequencia({ senha, aoAcertar, aoErrar }) {
  const [digitadas, setDigitadas] = useState([]);
  const [resultado, setResultado] = useState(null);

  // A cópia em ref evita ler um valor velho se dois botões chegarem muito juntos
  const digitadasRef = useRef([]);
  const concluidoRef = useRef(false);
  const aoAcertarRef = useRef(aoAcertar);
  const aoErrarRef = useRef(aoErrar);

  useEffect(() => {
    aoAcertarRef.current = aoAcertar;
    aoErrarRef.current = aoErrar;
  });

  const definirDigitadas = useCallback((novas) => {
    digitadasRef.current = novas;
    setDigitadas(novas);
  }, []);

  const limpar = useCallback(() => {
    definirDigitadas([]);
    setResultado(null);
  }, [definirDigitadas]);

  const reiniciar = useCallback(() => {
    concluidoRef.current = false;
    limpar();
  }, [limpar]);

  function conferir() {
    const atual = digitadasRef.current;

    if (atual.length !== senha.length) {
      setResultado("incompleta");
      return;
    }

    const correta = atual.every((cor, i) => cor === senha[i]);

    if (correta) {
      concluidoRef.current = true;
      setResultado("acerto");
      aoAcertarRef.current?.();
    } else {
      setResultado("erro");
      definirDigitadas([]);
      aoErrarRef.current?.(atual);
    }
  }

  function aoApertar(botao) {
    if (concluidoRef.current) return;

    if (botao === "preto") {
      limpar();
    } else if (botao === "branco") {
      conferir();
    } else if (
      CORES_ACEITAS.includes(botao) &&
      digitadasRef.current.length < senha.length
    ) {
      definirDigitadas([...digitadasRef.current, botao]);
      setResultado(null);
    }
  }

  useBotaoESP32(aoApertar, { controles: true });

  return { digitadas, resultado, limpar, reiniciar };
}
