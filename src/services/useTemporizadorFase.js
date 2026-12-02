import { useEffect } from "react";
import { useNavigate } from "react-router-dom";

import { iniciarBipes, pararBipes } from "./bipesDeTensao";
import { aoEsgotar, iniciarFase } from "./temporizador";

export const ROTA_DERROTA = "/derrota";

/**
 * Liga o relógio de uma fase (e os beeps de tensão) enquanto a página estiver
 * aberta e leva o jogador para a tela de derrota quando o tempo acabar.
 * Sem `fase`, não faz nada.
 */
export function useTemporizadorFase(fase) {
  const navigate = useNavigate();

  useEffect(() => {
    if (!fase) return undefined;

    iniciarFase(fase);
    iniciarBipes(); // precisa vir depois do iniciarFase, que cria o relógio
    const cancelar = aoEsgotar(() => navigate(ROTA_DERROTA));

    return () => {
      cancelar();
      pararBipes();
    };
  }, [fase, navigate]);
}
