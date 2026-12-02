import { useEffect, useState } from "react";
import { useNavigate } from "react-router-dom";

import "./Final.css";

const NOME_DO_JOGO = "A Sequência";
const ROTA_INICIAL = "/";

// Linhas do "terminal" que aparecem uma a uma
const LINHAS = [
  "verificando a sequência da fase 1... ok",
  "verificando a sequência da fase 2... ok",
  "verificando a sequência da fase 3... ok",
  "destrancando a porta...",
  "porta destrancada.",
];
const INTERVALO_MS = 900;

// Texto da janela de créditos: edite à vontade
const CREDITOS = [
  "Obrigado por jogar.",
  "Um projeto feito com ESP32 e React.",
];

function Janela({ id, titulo, children }) {
  return (
    <section className="fn-janela" aria-labelledby={id}>
      <div className="fn-janela-barra">
        <h2 id={id}>{titulo}</h2>
        <span className="fn-janela-controles" aria-hidden="true">
          <i />
          <i />
        </span>
      </div>
      <div className="fn-janela-corpo">{children}</div>
    </section>
  );
}

export default function Final() {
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
    <div className={`fn${concluido ? " fn--aberta" : ""}`}>
      <header className="fn-topo">
        <p className="fn-sala">SALA 01 // ACESSO LIBERADO</p>
        <h1 className="fn-titulo">Você escapou</h1>
        <p className="fn-intro">
          As três sequências estavam certas. {NOME_DO_JOGO} chegou ao fim.
        </p>
      </header>

      <main className="fn-janelas">
        <Janela id="fn-porta" titulo="porta.exe">
          <div className="fn-porta-area">
            {/* A porta se abre quando o último comando termina */}
            <div className="fn-porta" aria-hidden="true">
              <span className="fn-porta-luz" />
              <span className="fn-porta-folha" />
            </div>

            <div
              className="fn-console"
              aria-label="Registro do sistema"
              aria-live="polite"
            >
              {LINHAS.slice(0, visiveis).map((linha) => (
                <p key={linha}>&gt; {linha}</p>
              ))}
              {!concluido && (
                <p className="fn-cursor" aria-hidden="true">
                  &gt;
                </p>
              )}
            </div>
          </div>
        </Janela>

        {concluido && (
          <Janela id="fn-creditos" titulo="creditos.txt">
            <div className="fn-creditos">
              {CREDITOS.map((linha) => (
                <p key={linha}>{linha}</p>
              ))}
            </div>
          </Janela>
        )}
      </main>

      {concluido && (
        <footer className="fn-final">
          <button
            type="button"
            className="fn-botao"
            onClick={() => navigate(ROTA_INICIAL)}
          >
            JOGAR DE NOVO
          </button>
          <p className="fn-nota">
            O painel continua conectado. Você só precisa refazer o teste inicial.
          </p>
        </footer>
      )}
    </div>
  );
}
