import { useEffect, useState } from 'react';
import { plataformaApi } from '../../api/servicos';
import { obterMensagemErro, obterErrosDosCampos } from '../../api/erros';
import { Carregando, MensagemErro, EstadoVazio } from '../../components/MensagensEstado';
import { useToast } from '../../hooks/useToast';
import { useConfirmacao } from '../../hooks/useConfirmacao';
import Icone from '../../components/Icone';

export default function Plataforma() {
  const [plataformas, setPlataformas] = useState([]);
  const [carregando, setCarregando] = useState(true);
  const [erroLista, setErroLista] = useState('');

  // Estados do formulário
  const [emEdicao, setEmEdicao] = useState(null); // Guarda o objeto inteiro da plataforma sendo editada
  const [nome, setNome] = useState('');
  const [fabricante, setFabricante] = useState('');
  const [anoDeLancamento, setAnoDeLancamento] = useState('');
  
  // Estados de erro do formulário
  const [erroGeral, setErroGeral] = useState('');
  const [errosCampos, setErrosCampos] = useState({});
  const [enviando, setEnviando] = useState(false);
  const [excluindoId, setExcluindoId] = useState(null);
  const toast = useToast();
  const confirmar = useConfirmacao();

  const carregarPlataformas = () => {
    setCarregando(true);
    setErroLista('');
    plataformaApi.listar()
      .then(setPlataformas)
      .catch((falha) => setErroLista(obterMensagemErro(falha)))
      .finally(() => setCarregando(false));
  };

  useEffect(() => {
    carregarPlataformas();
  }, []);

  const limparFormulario = () => {
    setEmEdicao(null);
    setNome('');
    setFabricante('');
    setAnoDeLancamento('');
    setErrosCampos({});
    setErroGeral('');
  };

  const prepararEdicao = (plataforma) => {
    setEmEdicao(plataforma);
    setNome(plataforma.nome);
    setFabricante(plataforma.fabricante);
    setAnoDeLancamento(plataforma.anoDeLancamento.toString());
    setErrosCampos({});
    setErroGeral('');
    document.getElementById('plataforma-nome')?.focus();
  };

  const handleSalvar = async (e) => {
    e.preventDefault();
    setEnviando(true);
    setErrosCampos({});
    setErroGeral('');

    const dados = {
      nome,
      fabricante,
      anoDeLancamento: Number(anoDeLancamento) // Converte texto para número
    };

    try {
      if (emEdicao) {
        await plataformaApi.alterar(emEdicao.id, dados);
        toast.sucesso(`Plataforma "${nome.trim()}" atualizada.`);
      } else {
        await plataformaApi.inserir(dados);
        toast.sucesso(`Plataforma "${nome.trim()}" cadastrada.`);
      }
      limparFormulario();
      carregarPlataformas(); // Recarrega a lista
    } catch (falha) {
      setErrosCampos(obterErrosDosCampos(falha));
      setErroGeral(obterMensagemErro(falha));
    } finally {
      setEnviando(false);
    }
  };

  const handleExcluir = async (plataforma) => {
    const ok = await confirmar({
      titulo: 'Excluir plataforma?',
      mensagem: `"${plataforma.nome}" será excluída definitivamente. Plataformas com jogos não podem ser excluídas.`,
      textoConfirmar: 'Excluir',
      perigo: true,
    });
    if (!ok) return;

    setExcluindoId(plataforma.id);
    try {
      await plataformaApi.excluir(plataforma.id);
      toast.sucesso(`Plataforma "${plataforma.nome}" excluída.`);
      if (emEdicao?.id === plataforma.id) limparFormulario();
      carregarPlataformas();
    } catch (falha) {
      toast.erro(obterMensagemErro(falha)); // ex.: erro 102, plataforma com jogos
    } finally {
      setExcluindoId(null);
    }
  };

  if (carregando && plataformas.length === 0) return <Carregando />;
  if (erroLista) return <div className="container mt-4"><MensagemErro mensagem={erroLista} onTentarNovamente={carregarPlataformas} /></div>;

  const classeCampo = (campo) => `form-control ${errosCampos[campo] ? 'is-invalid' : ''}`;

  return (
    <div className="container">
      <header className="cabecalho-pagina">
        <div>
          <h1 className="titulo-pagina">Plataformas</h1>
          <p className="subtitulo-pagina">{plataformas.length} cadastradas</p>
        </div>
      </header>

      <div className="row g-4">
        {/* Formulário */}
        <div className="col-12 col-lg-4">
          <section className={`painel ${emEdicao ? 'border-info' : ''}`} aria-labelledby="titulo-form-plataforma">
            <h2 id="titulo-form-plataforma" className="fonte-pixel fs-6 mb-3">
              {emEdicao ? 'Editar' : 'Nova plataforma'}
            </h2>
            {emEdicao && <p className="small texto-suave">Editando: <strong className="text-body">{emEdicao.nome}</strong></p>}
            {erroGeral && <div className="alert alert-danger small py-2" role="alert">{erroGeral}</div>}

            <form onSubmit={handleSalvar} noValidate>
              <div className="mb-3">
                <label htmlFor="plataforma-nome" className="form-label">Nome *</label>
                <input id="plataforma-nome" type="text" className={classeCampo('nome')} value={nome} onChange={e => setNome(e.target.value)} />
                {errosCampos.nome && <div className="invalid-feedback">{errosCampos.nome[0]}</div>}
              </div>

              <div className="mb-3">
                <label htmlFor="plataforma-fabricante" className="form-label">Fabricante *</label>
                <input id="plataforma-fabricante" type="text" className={classeCampo('fabricante')} value={fabricante} onChange={e => setFabricante(e.target.value)} />
                {errosCampos.fabricante && <div className="invalid-feedback">{errosCampos.fabricante[0]}</div>}
              </div>

              <div className="mb-4">
                <label htmlFor="plataforma-ano" className="form-label">Ano de lançamento *</label>
                <input id="plataforma-ano" type="number" inputMode="numeric" className={classeCampo('anoDeLancamento')} value={anoDeLancamento} onChange={e => setAnoDeLancamento(e.target.value)} />
                {errosCampos.anoDeLancamento && <div className="invalid-feedback">{errosCampos.anoDeLancamento[0]}</div>}
              </div>

              <div className="d-flex gap-2">
                <button type="submit" className="btn btn-primary flex-grow-1" disabled={enviando}>
                  {enviando ? 'Salvando...' : emEdicao ? 'Salvar alterações' : 'Cadastrar'}
                </button>
                {emEdicao && (
                  <button type="button" className="btn btn-outline-secondary" onClick={limparFormulario} disabled={enviando}>
                    Cancelar
                  </button>
                )}
              </div>
            </form>
          </section>
        </div>

        {/* Lista */}
        <div className="col-12 col-lg-8">
          {plataformas.length === 0 ? (
            <EstadoVazio titulo="Nenhuma plataforma" mensagem="Use o formulário para cadastrar a primeira." />
          ) : (
            <>
              <div className="tabela-moldura d-none d-md-block">
                <table className="table table-retro table-hover">
                  <thead>
                    <tr>
                      <th scope="col">Nome</th>
                      <th scope="col">Fabricante</th>
                      <th scope="col">Ano</th>
                      <th scope="col" className="text-end">Ações</th>
                    </tr>
                  </thead>
                  <tbody>
                    {plataformas.map(p => (
                      <tr key={p.id} className={emEdicao?.id === p.id ? 'table-active' : ''}>
                        <td className="fw-semibold">{p.nome}</td>
                        <td>{p.fabricante}</td>
                        <td>{p.anoDeLancamento}</td>
                        <td className="text-end text-nowrap">
                          <button className="btn btn-sm btn-outline-primary btn-icone me-2" onClick={() => prepararEdicao(p)}>
                            <Icone nome="lapis" tamanho={14} /> Editar
                          </button>
                          <button className="btn btn-sm btn-outline-danger btn-icone" onClick={() => handleExcluir(p)} disabled={excluindoId === p.id}>
                            <Icone nome="lixeira" tamanho={14} /> {excluindoId === p.id ? 'Excluindo...' : 'Excluir'}
                          </button>
                        </td>
                      </tr>
                    ))}
                  </tbody>
                </table>
              </div>

              <div className="d-md-none">
                {plataformas.map(p => (
                  <div key={p.id} className={`item-lista ${emEdicao?.id === p.id ? 'border-info' : ''}`}>
                    <strong>{p.nome}</strong>
                    <div className="small texto-suave mb-3">{p.fabricante} · {p.anoDeLancamento}</div>
                    <div className="d-flex gap-2">
                      <button className="btn btn-sm btn-outline-primary flex-grow-1" onClick={() => { prepararEdicao(p); window.scrollTo({ top: 0, behavior: 'smooth' }); }}>
                        Editar
                      </button>
                      <button className="btn btn-sm btn-outline-danger flex-grow-1" onClick={() => handleExcluir(p)} disabled={excluindoId === p.id}>
                        {excluindoId === p.id ? 'Excluindo...' : 'Excluir'}
                      </button>
                    </div>
                  </div>
                ))}
              </div>
            </>
          )}
        </div>
      </div>
    </div>
  );
}
