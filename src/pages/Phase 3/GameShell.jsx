import { Link, useNavigate } from "react-router-dom";

import CaixaSenha from "../../components/CaixaSenha";
import { CORES, SENHA_FASE_3 } from "../../data/fase3";

import "./BoardGame.css";

// Depois da fase 3, o jogador vai para a tela final.
const PROXIMA_FASE = "/final";

// Use sempre <Link> (e não <a href>) para navegar entre páginas do jogo:
// o <a href> recarrega a página inteira e derruba a conexão com o ESP32.
const PAGINAS = [
  { id: "home", to: "/Phase3", rotulo: "Início" },
  { id: "regras", to: "/Phase3-rules", rotulo: "Regras" },
  { id: "galeria", to: "/Phase3-gallery", rotulo: "Galeria" },
];

// Peça redonda de uma cor do jogo
export function Peca({ cor, tamanho = 28 }) {
  const { nome, hex } = CORES[cor];
  return (
    <span
      className="bg-peca"
      style={{ backgroundColor: hex, width: tamanho, height: tamanho }}
      role="img"
      aria-label={`Peça ${nome.toLowerCase()}`}
    />
  );
}

export default function GameShell({ atual, children }) {
  const navigate = useNavigate();

  return (
    <div className="bg">
      <header className="bg-topo">
        <span className="bg-marca">Mesa Quatro</span>
        <nav className="bg-menu" aria-label="Principal">
          {PAGINAS.map((pagina) => (
            <Link
              key={pagina.id}
              to={pagina.to}
              aria-current={atual === pagina.id ? "page" : undefined}
            >
              {pagina.rotulo}
            </Link>
          ))}
        </nav>
      </header>

      <main className="bg-conteudo">{children}</main>

      <footer className="bg-rodape">
        <p>Mesa Quatro · Jogos de tabuleiro feitos para jogar em casa</p>
      </footer>

      {/* Fica aqui porque o GameShell é usado pelas 3 páginas da fase 3:
          abre com o botão cinza em qualquer uma delas. */}
      <CaixaSenha
        senha={SENHA_FASE_3}
        fase="fase3"
        aoAcertar={() => navigate(PROXIMA_FASE)}
      />
    </div>
  );
}
