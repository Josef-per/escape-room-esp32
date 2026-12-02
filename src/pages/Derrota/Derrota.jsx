import { useEffect, useState } from "react";
import { useNavigate } from "react-router-dom";

import "./Derrota.css";

const NOME_DO_JOGO = "A Sequência";
const ROTA_INICIAL = "/";

// Por que o jogador perdeu: edite para combinar com a sua regra de derrota
const MOTIVO = "O tempo acabou.";

// Linhas do "terminal" que aparecem uma a uma
const LINHAS = [
  "verificando a sequência... falhou",
  "tempo esgotado.",
  "reforçando as trancas...",
  "porta bloqueada.",
];
const INTERVALO_MS = 900;

// Uma corrente desenhada com elos alternados (um de frente, um de lado)
function Corrente({ de, ate, elos }) {
  const [x1, y1] = de;
  const [x2, y2] = ate;
  const angulo = (Math.atan2(y2 - y1, x2 - x1) * 180) / Math.PI;

  return (
    <g>
      {Array.from({ length: elos }, (_, i) => {
        const t = i / (elos - 1);
        const x = x1 + (x2 - x1) * t;
        const y = y1 + (y2 - y1) * t;
        const deFrente = i % 2 === 0;

        return (
          <ellipse
            key={i}
            cx={x}
            cy={y}
            rx={deFrente ? 9 : 4}
            ry={5}
            transform={`rotate(${angulo} ${x} ${y})`}
            className={`dr-elo${deFrente ? "" : " dr-elo--lado"}`}
          />
        );
      })}
    </g>
  );
}

function Janela({ id, titulo, children }) {
  return (
    <section className="dr-janela" aria-labelledby={id}>
      <div className="dr-janela-barra">
        <h2 id={id}>{titulo}</h2>
        <span className="dr-janela-controles" aria-hidden="true">
          <i />
          <i />
        </span>
      </div>
      <div className="dr-janela-corpo">{children}</div>
    </section>
  );
}

export default function Derrota() {
  const navigate = useNavigate();

  // Quem prefere menos movimento já vê tudo pronto
  const [visiveis, setVisiveis] = useState(() =>
    window.matchMedia("(prefers-reduced-motion: reduce)").matches
      ? LINHAS.length
      : 0
  );

  useEffect(() => {
    if (visiveis >= LINHAS.length) return undefined;

    const temporizador = setTimeout(() => setVisiveis((v) => v + 1), INTERVALO_MS);
    return () => clearTimeout(temporizador);
  }, [visiveis]);

  const concluido = visiveis >= LINHAS.length;

  return (
    <div className={`dr${concluido ? " dr--trancada" : ""}`}>
      <header className="dr-topo">
        <p className="dr-sala">SALA 01 // ACESSO NEGADO</p>
        <h1 className="dr-titulo">Você não escapou</h1>
        <p className="dr-intro">
          {MOTIVO} A porta continua trancada. {NOME_DO_JOGO} chegou ao fim.
        </p>
      </header>

      <main className="dr-janelas">
        <Janela id="dr-porta" titulo="porta.exe">
          <div className="dr-porta-area">
            {/* A porta fica fechada; as correntes caem quando o terminal termina */}
            <div className="dr-palco" aria-hidden="true">
              <span className="dr-aura" />
              <div className="dr-porta">
                <span className="dr-porta-folha" />
                <svg
                  className="dr-correntes"
                  viewBox="0 0 190 280"
                  focusable="false"
                >
                  <Corrente de={[6, 12]} ate={[184, 268]} elos={23} />
                  <Corrente de={[184, 12]} ate={[6, 268]} elos={23} />
                  <circle cx="95" cy="140" r="8" className="dr-rebite" />
                </svg>
              </div>
            </div>

            <div
              className="dr-console"
              aria-label="Registro do sistema"
              aria-live="polite"
            >
              {LINHAS.slice(0, visiveis).map((linha) => (
                <p key={linha}>&gt; {linha}</p>
              ))}
              {!concluido && (
                <p className="dr-cursor" aria-hidden="true">
                  &gt;
                </p>
              )}
            </div>
          </div>
        </Janela>
      </main>

      {concluido && (
        <footer className="dr-final">
          <button
            type="button"
            className="dr-botao"
            onClick={() => navigate(ROTA_INICIAL)}
          >
            TENTAR DE NOVO
          </button>
          <p className="dr-nota">
            O painel continua conectado. Você só precisa refazer o teste inicial.
          </p>
        </footer>
      )}
    </div>
  );
}
