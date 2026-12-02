import { useNavigate } from "react-router-dom";

import CaixaSenha from "../../components/CaixaSenha";
import { PALETA, SECOES, SENHA_FASE_1 } from "../../data/fase1";

import "./Blogger.css";

const NOME_DO_SITE = "Blogue";
const PROXIMA_FASE = "/Phase2";

const COLUNAS_RODAPE = [
  { titulo: "Ajuda", itens: ["Central de ajuda", "Baixo", "Cima"] },
  { titulo: "Comunidade", itens: ["Novidades do site"] },
  { titulo: "Desenvolvedores", itens: ["API", "Reverse Man"] },
];

// Ilustração feita só com CSS
function Arte({ tipo }) {
  return (
    <div className={`bl-arte bl-arte--${tipo}`} aria-hidden="true">
      <span />
      <span />
      <span />
      <span />
    </div>
  );
}

export default function BloggerStart({ aoEntrar, aoCriarBlog }) {
  const navigate = useNavigate();

  return (
    <div className="bl">
      <a className="bl-pular" href="#conteudo">
        Pular para o conteúdo
      </a>

      <header className="bl-topo">
        <a className="bl-logo" href="#inicio" aria-label={`${NOME_DO_SITE}, início`}>
          <span className="bl-logo-marca" aria-hidden="true">
            b
          </span>
          <span className="bl-logo-nome">{NOME_DO_SITE}</span>
        </a>

        <div className="bl-acoes">
          <button type="button" className="bl-link" onClick={aoEntrar}>
            Entrar
          </button>
          <button type="button" className="bl-botao" onClick={aoCriarBlog}>
            Criar seu blog
          </button>
        </div>
      </header>

      <main id="conteudo">
        {SECOES.map((secao, i) => {
          const Titulo = i === 0 ? "h1" : "h2";
          return (
            <section
              key={secao.id}
              id={secao.id}
              data-cor={secao.cor}
              className={`bl-secao bl-secao--${secao.texto}${
                i % 2 === 1 ? " bl-secao--inverso" : ""
              }`}
              style={{ backgroundColor: PALETA[secao.cor] }}
            >
              <div className="bl-secao-texto">
                <Titulo>{secao.titulo}</Titulo>
                <p>{secao.corpo}</p>
                {secao.botao && (
                  <button
                    type="button"
                    className="bl-botao bl-botao--grande"
                    onClick={aoCriarBlog}
                  >
                    Criar seu blog
                  </button>
                )}
              </div>
              <Arte tipo={secao.arte} />
            </section>
          );
        })}

        <section className="bl-final" id="junte-se">
          <h2>Junte-se a milhões de pessoas</h2>
          <p>
            Para compartilhar o que sabe, dar notícias de última hora ou dizer
            o que vem à cabeça, você está em boa companhia. Cadastre-se e
            descubra por que tanta gente publica suas paixões por aqui.
          </p>
          <button
            type="button"
            className="bl-botao bl-botao--grande"
            onClick={aoCriarBlog}
          >
            Criar seu blog
          </button>
        </section>
      </main>

      <footer className="bl-rodape">
        <div className="bl-rodape-colunas">
          {COLUNAS_RODAPE.map((coluna) => (
            <div key={coluna.titulo}>
              <h3>{coluna.titulo}</h3>
              <ul>
                {coluna.itens.map((item) => (
                  <li key={item}>
                    <a href="#inicio">{item}</a>
                  </li>
                ))}
              </ul>
            </div>
          ))}
        </div>
        <ul className="bl-rodape-legal">
          <li>
            <a href="#inicio">Termos de serviço</a>
          </li>
          <li>
            <a href="#inicio">Privacidade</a>
          </li>
          <li>
            <a href="#inicio">Política de conteúdo</a>
          </li>
        </ul>
      </footer>

      {/* Abre com o botão cinza do painel e confere a senha da fase 1.
          Para uma penalidade em sequência errada, use a prop aoErrar. */}
      <CaixaSenha
        senha={SENHA_FASE_1}
        fase="fase1"
        aoAcertar={() => navigate(PROXIMA_FASE)}
      />
    </div>
  );
}
