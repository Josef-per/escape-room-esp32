import { useNavigate } from "react-router-dom";

import CaixaSenha from "../../components/CaixaSenha";
import {
  CORES,
  MAIS_VENDIDAS,
  SENHA_FASE_2,
  porCodigo,
} from "../../data/fase2";

import "./PaintStore.css";

const PROXIMA_FASE = "/Phase3";

export default function PaintStore() {
  const navigate = useNavigate();
  const ranking = MAIS_VENDIDAS.map(porCodigo);

  return (
    <div className="ps">
      <header className="ps-topo">
        <span className="ps-marca">Casa Pigmento</span>
        <nav className="ps-menu" aria-label="Principal">
          {/* Quando criar a página 2, troque estes <a> por <Link> do react-router */}
          <a href="#catalogo" aria-current="page">
            Catálogo
          </a>
          <a href="#projetos">Projetos realizados</a>
        </nav>
      </header>

      <main>
        <section className="ps-hero">
          <h1>Tintas para cada cômodo da casa</h1>
          <p>
            Escolha entre mais de 1.500 cores. Leve uma amostra grátis e teste
            na parede antes de comprar.
          </p>
        </section>

        <section id="catalogo" className="ps-secao">
          <h2>Catálogo de cores</h2>
          <ul className="ps-grade">
            {CORES.map((cor) => (
              <li key={cor.codigo} className="ps-amostra">
                <div
                  className="ps-cor"
                  style={{ backgroundColor: cor.hex }}
                  role="img"
                  aria-label={`Amostra da cor ${cor.nome}`}
                />
                <div className="ps-legenda">
                  <strong>{cor.nome}</strong>
                  <span>{cor.codigo}</span>
                </div>
              </li>
            ))}
          </ul>
        </section>

        <section className="ps-secao ps-ranking">
          <h2>Mais vendidas do mês</h2>
          <ol>
            {ranking.map((cor, i) => (
              <li key={cor.codigo} data-posicao={i + 1}>
                <span className="ps-ponto" style={{ backgroundColor: cor.hex }} />
                <span className="ps-ranking-nome">{cor.nome}</span>
                <span className="ps-ranking-codigo">{cor.codigo}</span>
              </li>
            ))}
          </ol>
        </section>
      </main>

      <footer className="ps-rodape">
        <p>Casa Pigmento · Atendimento de segunda a sábado, das 8h às 18h</p>
      </footer>

      {/* Abre com o botão cinza do painel e confere a senha da fase 2 */}
      <CaixaSenha
        senha={SENHA_FASE_2}
        fase="fase2"
        aoAcertar={() => navigate(PROXIMA_FASE)}
      />
    </div>
  );
}
