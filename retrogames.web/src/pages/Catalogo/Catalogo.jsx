import { useEffect, useState } from 'react';
import { useSearchParams } from 'react-router-dom';
import { jogoApi, plataformaApi, generoApi } from '../../api/servicos';
import { obterMensagemErro } from '../../api/erros';
import CardJogo from '../../components/CardJogo';
import Paginacao from '../../components/Paginacao';
import Icone from '../../components/Icone';
import { Carregando, MensagemErro, EstadoVazio } from '../../components/MensagensEstado';

const TAMANHO_PAGINA = 12;

export default function Catalogo() {
  const [searchParams, setSearchParams] = useSearchParams();

  // Os filtros ficam na URL: dá para voltar, recarregar e compartilhar a busca
  const busca = searchParams.get('busca') || '';
  const idPlataforma = searchParams.get('idPlataforma') || '';
  const idGenero = searchParams.get('idGenero') || '';
  const pagina = parseInt(searchParams.get('pagina')) || 1;

  const [textoBusca, setTextoBusca] = useState(busca);
  const [resultado, setResultado] = useState(null);
  const [plataformas, setPlataformas] = useState([]);
  const [generos, setGeneros] = useState([]);
  const [carregando, setCarregando] = useState(true);
  const [erro, setErro] = useState('');
  const [tentativa, setTentativa] = useState(0);

  // Listas de apoio (plataformas e gêneros), uma vez só
  useEffect(() => {
    Promise.all([plataformaApi.listar(), generoApi.listar()])
      .then(([dadosPlataformas, dadosGeneros]) => {
        setPlataformas(dadosPlataformas);
        setGeneros(dadosGeneros);
      })
      .catch(() => { /* os filtros ficam vazios; a lista de jogos mostra o erro, se houver */ });
  }, []);

  const atualizarFiltros = (alteracoes) => {
    const novosParams = new URLSearchParams(searchParams);
    Object.entries(alteracoes).forEach(([chave, valor]) => {
      if (valor) novosParams.set(chave, valor);
      else novosParams.delete(chave);
    });
    // Mudou um filtro: volta para a página 1
    if (!('pagina' in alteracoes)) novosParams.set('pagina', '1');
    setSearchParams(novosParams);
  };

  // Se a busca da URL mudar por fora (botão voltar do navegador), o campo acompanha
  useEffect(() => {
    setTextoBusca(busca);
  }, [busca]);

  // Busca por nome com espera de 400 ms: não chama a API a cada letra digitada
  useEffect(() => {
    if (textoBusca === busca) return undefined;
    const temporizador = setTimeout(() => atualizarFiltros({ busca: textoBusca.trim() }), 400);
    return () => clearTimeout(temporizador);
    // eslint-disable-next-line react-hooks/exhaustive-deps
  }, [textoBusca]);

  // Carrega os jogos sempre que um filtro ou a página mudar
  useEffect(() => {
    setCarregando(true);
    setErro('');

    jogoApi.listar({ busca, idPlataforma, idGenero, pagina, tamanhoPagina: TAMANHO_PAGINA })
      .then(setResultado)
      .catch((falha) => setErro(obterMensagemErro(falha)))
      .finally(() => setCarregando(false));
  }, [busca, idPlataforma, idGenero, pagina, tentativa]);

  const temFiltro = Boolean(busca || idPlataforma || idGenero);

  const limparFiltros = () => {
    setTextoBusca('');
    setSearchParams(new URLSearchParams());
  };

  return (
    <div className="container">
      <section className="hero-retro">
        <h1>Os clássicos estão de volta.</h1>
        <p>Cartuchos, discos e consoles que marcaram gerações, revisados e prontos para a próxima partida.</p>
        <svg className="hero-pixels" viewBox="0 0 16 12" shapeRendering="crispEdges" aria-hidden="true">
          <path fill="#ff3d8b" d="M2 2h12v1h1v7h-1v1H9v-1H7v1H2v-1H1V3h1z" />
          <path fill="#0f0b1e" d="M3 5h1V4h1v1h1v1H5v1H4V6H3zM11 5h1v1h-1zM13 6h1v1h-1zM7 8h2v1H7z" />
          <path fill="#29e0ff" d="M11 5h1v1h-1z" />
          <path fill="#ffd23f" d="M13 6h1v1h-1z" />
        </svg>
      </section>

      <form className="painel mb-4" role="search" onSubmit={(e) => { e.preventDefault(); atualizarFiltros({ busca: textoBusca.trim() }); }}>
        <div className="row g-2 align-items-end">
          <div className="col-12 col-md-5">
            <label htmlFor="filtro-busca" className="form-label small">Buscar</label>
            <div className="position-relative">
              <input
                id="filtro-busca"
                type="search"
                className="form-control ps-5"
                placeholder="Nome do jogo..."
                value={textoBusca}
                onChange={(e) => setTextoBusca(e.target.value)}
              />
              <span className="position-absolute top-50 translate-middle-y texto-suave" style={{ left: '0.9rem' }}>
                <Icone nome="busca" />
              </span>
            </div>
          </div>
          <div className="col-6 col-md-3">
            <label htmlFor="filtro-plataforma" className="form-label small">Plataforma</label>
            <select id="filtro-plataforma" className="form-select" value={idPlataforma} onChange={(e) => atualizarFiltros({ idPlataforma: e.target.value })}>
              <option value="">Todas</option>
              {plataformas.map((p) => <option key={p.id} value={p.id}>{p.nome}</option>)}
            </select>
          </div>
          <div className="col-6 col-md-3">
            <label htmlFor="filtro-genero" className="form-label small">Gênero</label>
            <select id="filtro-genero" className="form-select" value={idGenero} onChange={(e) => atualizarFiltros({ idGenero: e.target.value })}>
              <option value="">Todos</option>
              {generos.map((g) => <option key={g.id} value={g.id}>{g.nome}</option>)}
            </select>
          </div>
          <div className="col-12 col-md-1 d-grid">
            <button type="button" className="btn btn-outline-secondary" onClick={limparFiltros} disabled={!temFiltro} title="Limpar filtros">
              Limpar
            </button>
          </div>
        </div>
      </form>

      {carregando && <Carregando mensagem="Carregando jogos..." />}
      {erro && <MensagemErro mensagem={erro} onTentarNovamente={() => setTentativa((t) => t + 1)} />}

      {!carregando && !erro && resultado && (
        resultado.itens.length === 0 ? (
          <EstadoVazio
            titulo="Nenhum jogo encontrado"
            mensagem={temFiltro ? 'Tente outro nome ou remova algum filtro.' : 'O catálogo ainda está vazio.'}
            icone="busca"
            acao={temFiltro ? { texto: 'Limpar filtros', aoClicar: limparFiltros } : undefined}
          />
        ) : (
          <>
            <p className="small texto-suave mb-3" aria-live="polite">
              {resultado.totalItens} {resultado.totalItens === 1 ? 'jogo encontrado' : 'jogos encontrados'}
            </p>
            <div className="row row-cols-1 row-cols-sm-2 row-cols-lg-3 row-cols-xl-4 g-3 g-md-4">
              {resultado.itens.map((jogo) => (
                <div className="col" key={jogo.id}>
                  <CardJogo jogo={jogo} />
                </div>
              ))}
            </div>

            <Paginacao
              pagina={resultado.pagina}
              totalPaginas={resultado.totalPaginas}
              aoMudar={(novaPagina) => {
                atualizarFiltros({ pagina: String(novaPagina) });
                window.scrollTo({ top: 0, behavior: 'smooth' });
              }}
            />
          </>
        )
      )}
    </div>
  );
}
