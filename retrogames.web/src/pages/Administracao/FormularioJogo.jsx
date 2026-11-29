import { useState, useEffect } from 'react';
import { Link, useNavigate, useParams } from 'react-router-dom';
import { jogoApi, plataformaApi, generoApi, condicaoJogoApi } from '../../api/servicos';
import { obterMensagemErro, obterErrosDosCampos } from '../../api/erros';
import { Carregando } from '../../components/MensagensEstado';
import { useToast } from '../../hooks/useToast';
import Icone from '../../components/Icone';

export default function FormularioJogo() {
  const { id } = useParams(); // Se tiver ID na URL, é edição
  const navigate = useNavigate();
  const ehEdicao = !!id;
  const toast = useToast();

  const [carregando, setCarregando] = useState(true);
  const [enviando, setEnviando] = useState(false);
  const [erroGeral, setErroGeral] = useState('');
  const [errosCampos, setErrosCampos] = useState({});

  // Listas de apoio
  const [plataformas, setPlataformas] = useState([]);
  const [generos, setGeneros] = useState([]);
  const [condicoes, setCondicoes] = useState([]);

  // Dados do formulário
  const [jogo, setJogo] = useState({
    nome: '',
    descricao: '',
    anoDeLancamento: '',
    preco: '',
    estoque: '',
    idPlataforma: '',
    idCondicaoJogo: '',
    ativo: true,
    idsGeneros: []
  });

  // Carrega as listas de apoio e, se for edição, os dados do jogo
  useEffect(() => {
    const carregarDados = async () => {
      try {
        const [listaPlataformas, listaGeneros, listaCondicoes] = await Promise.all([
          plataformaApi.listar(),
          generoApi.listar(),
          condicaoJogoApi.listar()
        ]);
        
        setPlataformas(listaPlataformas);
        setGeneros(listaGeneros);
        setCondicoes(listaCondicoes);

        if (ehEdicao) {
          const dadosJogo = await jogoApi.buscarPorId(id);
          setJogo({
            nome: dadosJogo.nome,
            descricao: dadosJogo.descricao || '',
            anoDeLancamento: dadosJogo.anoDeLancamento,
            preco: dadosJogo.preco,
            estoque: dadosJogo.estoque,
            idPlataforma: dadosJogo.idPlataforma,
            idCondicaoJogo: dadosJogo.idCondicaoJogo,
            ativo: dadosJogo.ativo,
            idsGeneros: dadosJogo.generos.map(g => g.id)
          });
        }
      } catch (falha) {
        setErroGeral("Erro ao carregar dados: " + obterMensagemErro(falha));
      } finally {
        setCarregando(false);
      }
    };
    carregarDados();
  }, [id, ehEdicao]);

  const handleChange = (e) => {
    const { name, value, type, checked } = e.target;
    setJogo(prev => ({
      ...prev,
      [name]: type === 'checkbox' ? checked : value
    }));
  };

  const handleGeneroChange = (idGenero) => {
    setJogo(prev => {
      const jaTem = prev.idsGeneros.includes(idGenero);
      return {
        ...prev,
        idsGeneros: jaTem 
          ? prev.idsGeneros.filter(g => g !== idGenero)
          : [...prev.idsGeneros, idGenero]
      };
    });
  };

  const handleSubmit = async (e) => {
    e.preventDefault();
    setEnviando(true);
    setErroGeral('');
    setErrosCampos({});

    // Converte os textos para números
    const dadosParaEnviar = {
      ...jogo,
      anoDeLancamento: Number(jogo.anoDeLancamento),
      preco: Number(jogo.preco),
      estoque: Number(jogo.estoque),
      idPlataforma: Number(jogo.idPlataforma),
      idCondicaoJogo: Number(jogo.idCondicaoJogo),
      descricao: jogo.descricao.trim() || null
    };

    try {
      if (ehEdicao) {
        await jogoApi.alterar(id, dadosParaEnviar);
        toast.sucesso(`"${jogo.nome.trim()}" foi atualizado.`);
      } else {
        await jogoApi.inserir(dadosParaEnviar);
        toast.sucesso(`"${jogo.nome.trim()}" foi cadastrado.`);
      }
      navigate('/admin/jogos');
    } catch (falha) {
      setErrosCampos(obterErrosDosCampos(falha));
      setErroGeral(obterMensagemErro(falha));
    } finally {
      setEnviando(false);
    }
  };

  if (carregando) return <Carregando />;

  const classeCampo = (campo, base = 'form-control') => `${base} ${errosCampos[campo] ? 'is-invalid' : ''}`;
  const erroDoCampo = (campo) => errosCampos[campo] && <div className="invalid-feedback">{errosCampos[campo][0]}</div>;

  return (
    <div className="container" style={{ maxWidth: '860px' }}>
      <nav aria-label="Trilha" className="mb-3">
        <Link to="/admin/jogos" className="btn btn-outline-secondary btn-sm btn-icone">
          <Icone nome="voltar" /> Voltar para jogos
        </Link>
      </nav>

      <header className="cabecalho-pagina">
        <div>
          <h1 className="titulo-pagina">{ehEdicao ? 'Editar jogo' : 'Novo jogo'}</h1>
          <p className="subtitulo-pagina">Campos com * são obrigatórios.</p>
        </div>
      </header>

      <div className="painel p-3 p-md-4">
        {erroGeral && <div className="alert alert-danger" role="alert">{erroGeral}</div>}

        <form onSubmit={handleSubmit} noValidate>
          <div className="row g-3">
            <div className="col-12 col-md-8">
              <label htmlFor="jogo-nome" className="form-label">Nome *</label>
              <input id="jogo-nome" type="text" name="nome" className={classeCampo('nome')} value={jogo.nome} onChange={handleChange} />
              {erroDoCampo('nome')}
            </div>
            <div className="col-12 col-md-4">
              <label htmlFor="jogo-ano" className="form-label">Ano de lançamento *</label>
              <input id="jogo-ano" type="number" inputMode="numeric" name="anoDeLancamento" className={classeCampo('anoDeLancamento')} value={jogo.anoDeLancamento} onChange={handleChange} />
              {erroDoCampo('anoDeLancamento')}
            </div>

            <div className="col-12">
              <label htmlFor="jogo-descricao" className="form-label">Descrição <span className="texto-suave fw-normal">(opcional)</span></label>
              <textarea id="jogo-descricao" name="descricao" className={classeCampo('descricao')} value={jogo.descricao} onChange={handleChange} rows="4"></textarea>
              {erroDoCampo('descricao')}
            </div>

            <div className="col-12 col-md-6">
              <label htmlFor="jogo-plataforma" className="form-label">Plataforma *</label>
              <select id="jogo-plataforma" name="idPlataforma" className={classeCampo('idPlataforma', 'form-select')} value={jogo.idPlataforma} onChange={handleChange}>
                <option value="">Selecione...</option>
                {plataformas.map(p => <option key={p.id} value={p.id}>{p.nome}</option>)}
              </select>
              {erroDoCampo('idPlataforma')}
            </div>
            <div className="col-12 col-md-6">
              <label htmlFor="jogo-condicao" className="form-label">Condição *</label>
              <select id="jogo-condicao" name="idCondicaoJogo" className={classeCampo('idCondicaoJogo', 'form-select')} value={jogo.idCondicaoJogo} onChange={handleChange}>
                <option value="">Selecione...</option>
                {condicoes.map(c => <option key={c.id} value={c.id}>{c.descricao}</option>)}
              </select>
              {erroDoCampo('idCondicaoJogo')}
            </div>

            <div className="col-6 col-md-4">
              <label htmlFor="jogo-preco" className="form-label">Preço (R$) *</label>
              <input id="jogo-preco" type="number" inputMode="decimal" step="0.01" min="0" name="preco" className={classeCampo('preco')} value={jogo.preco} onChange={handleChange} />
              {erroDoCampo('preco')}
            </div>
            <div className="col-6 col-md-4">
              <label htmlFor="jogo-estoque" className="form-label">Estoque *</label>
              <input id="jogo-estoque" type="number" inputMode="numeric" min="0" name="estoque" className={classeCampo('estoque')} value={jogo.estoque} onChange={handleChange} />
              {erroDoCampo('estoque')}
            </div>
            <div className="col-12 col-md-4 d-flex align-items-end">
              <div className="form-check form-switch mb-2">
                <input type="checkbox" role="switch" name="ativo" className="form-check-input" checked={jogo.ativo} onChange={handleChange} id="checkAtivo" />
                <label className="form-check-label" htmlFor="checkAtivo">
                  {jogo.ativo ? 'Ativo (aparece no catálogo)' : 'Inativo (oculto do catálogo)'}
                </label>
              </div>
            </div>

            <fieldset className="col-12">
              <legend className="form-label fs-6">Gêneros *</legend>
              <div className={`d-flex flex-wrap gap-2 p-3 rounded border ${errosCampos.idsGeneros ? 'border-danger' : ''}`}>
                {generos.map(g => (
                  <div key={g.id} className="chip-check">
                    <input type="checkbox" className="form-check-input" id={`genero-${g.id}`} checked={jogo.idsGeneros.includes(g.id)} onChange={() => handleGeneroChange(g.id)} />
                    <label className="form-check-label" htmlFor={`genero-${g.id}`}>{g.nome}</label>
                  </div>
                ))}
              </div>
              {errosCampos.idsGeneros && <div className="invalid-feedback d-block">{errosCampos.idsGeneros[0]}</div>}
            </fieldset>
          </div>

          <div className="d-flex flex-column-reverse flex-sm-row justify-content-end gap-2 mt-4">
            <button type="button" className="btn btn-outline-secondary" onClick={() => navigate('/admin/jogos')} disabled={enviando}>
              Cancelar
            </button>
            <button type="submit" className="btn btn-primary btn-icone" disabled={enviando}>
              <Icone nome="check" /> {enviando ? 'Salvando...' : 'Salvar jogo'}
            </button>
          </div>
        </form>
      </div>
    </div>
  );
}
