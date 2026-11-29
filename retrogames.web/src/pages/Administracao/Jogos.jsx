import { useEffect, useMemo, useState } from 'react';
import { Link, useNavigate } from 'react-router-dom';
import { jogoApi } from '../../api/servicos';
import { obterMensagemErro } from '../../api/erros';
import { formatarPreco } from '../../lib/formato';
import { useToast } from '../../hooks/useToast';
import { useConfirmacao } from '../../hooks/useConfirmacao';
import { Carregando, MensagemErro, EstadoVazio } from '../../components/MensagensEstado';
import { SeloEstoque } from '../../components/CardJogo';
import Icone from '../../components/Icone';

export default function Jogos() {
  const [jogos, setJogos] = useState([]);
  const [carregando, setCarregando] = useState(true);
  const [erro, setErro] = useState('');
  const [filtro, setFiltro] = useState('');
  const [desativandoId, setDesativandoId] = useState(null);
  const navigate = useNavigate();
  const toast = useToast();
  const confirmar = useConfirmacao();

  const carregarJogos = () => {
    setCarregando(true);
    setErro('');
    // incluirInativos: true é obrigatório para o admin ver os desativados (RN04)
    jogoApi.listar({ incluirInativos: true, tamanhoPagina: 50 })
      .then((resultado) => setJogos(resultado.itens))
      .catch((falha) => setErro(obterMensagemErro(falha)))
      .finally(() => setCarregando(false));
  };

  useEffect(() => {
    carregarJogos();
  }, []);

  const jogosFiltrados = useMemo(() => {
    const termo = filtro.trim().toLowerCase();
    if (!termo) return jogos;
    return jogos.filter((j) => j.nome.toLowerCase().includes(termo) || j.nomePlataforma.toLowerCase().includes(termo));
  }, [jogos, filtro]);

  const handleDesativar = async (jogo) => {
    const ok = await confirmar({
      titulo: 'Desativar jogo?',
      mensagem: `"${jogo.nome}" deixará de aparecer no catálogo. Você pode reativá-lo depois, editando o jogo.`,
      textoConfirmar: 'Desativar',
      perigo: true,
    });
    if (!ok) return;

    setDesativandoId(jogo.id);
    try {
      await jogoApi.desativar(jogo.id);
      toast.sucesso(`"${jogo.nome}" foi desativado.`);
      carregarJogos();
    } catch (falha) {
      toast.erro(obterMensagemErro(falha));
    } finally {
      setDesativandoId(null);
    }
  };

  if (carregando && jogos.length === 0) return <Carregando mensagem="Carregando jogos..." />;

  return (
    <div className="container">
      <header className="cabecalho-pagina">
        <div>
          <h1 className="titulo-pagina">Jogos</h1>
          <p className="subtitulo-pagina">Administração do catálogo · {jogos.length} cadastrados</p>
        </div>
        <Link to="/admin/jogos/novo" className="btn btn-primary btn-icone">
          <Icone nome="mais" /> Novo jogo
        </Link>
      </header>

      {erro && <MensagemErro mensagem={erro} onTentarNovamente={carregarJogos} />}

      {!erro && jogos.length === 0 && (
        <EstadoVazio titulo="Nenhum jogo cadastrado" mensagem="Cadastre o primeiro jogo do catálogo." acao={{ texto: 'Novo jogo', para: '/admin/jogos/novo' }} />
      )}

      {!erro && jogos.length > 0 && (
        <>
          <div className="mb-3" style={{ maxWidth: '380px' }}>
            <label htmlFor="filtro-admin-jogos" className="visually-hidden">Filtrar jogos</label>
            <input
              id="filtro-admin-jogos"
              type="search"
              className="form-control"
              placeholder="Filtrar por nome ou plataforma..."
              value={filtro}
              onChange={(e) => setFiltro(e.target.value)}
            />
          </div>

          {jogosFiltrados.length === 0 && <EstadoVazio titulo="Sem resultados" mensagem="Nenhum jogo corresponde ao filtro." icone="busca" />}

          {jogosFiltrados.length > 0 && (
            <>
              {/* Desktop */}
              <div className="tabela-moldura d-none d-md-block">
                <table className="table table-retro table-hover">
                  <thead>
                    <tr>
                      <th scope="col">Nome</th>
                      <th scope="col">Plataforma</th>
                      <th scope="col" className="text-end">Preço</th>
                      <th scope="col" className="text-end">Estoque</th>
                      <th scope="col">Situação</th>
                      <th scope="col" className="text-end">Ações</th>
                    </tr>
                  </thead>
                  <tbody>
                    {jogosFiltrados.map((jogo) => (
                      <tr key={jogo.id} className={jogo.ativo ? '' : 'opacity-75'}>
                        <td className="fw-semibold">{jogo.nome}</td>
                        <td>{jogo.nomePlataforma}</td>
                        <td className="text-end">{formatarPreco(jogo.preco)}</td>
                        <td className="text-end">{jogo.estoque}</td>
                        <td><SeloEstoque estoque={jogo.estoque} ativo={jogo.ativo} /></td>
                        <td className="text-end text-nowrap">
                          <button className="btn btn-sm btn-outline-primary btn-icone me-2" onClick={() => navigate(`/admin/jogos/${jogo.id}/editar`)}>
                            <Icone nome="lapis" tamanho={14} /> Editar
                          </button>
                          {jogo.ativo && (
                            <button className="btn btn-sm btn-outline-danger" onClick={() => handleDesativar(jogo)} disabled={desativandoId === jogo.id}>
                              {desativandoId === jogo.id ? 'Desativando...' : 'Desativar'}
                            </button>
                          )}
                        </td>
                      </tr>
                    ))}
                  </tbody>
                </table>
              </div>

              {/* Celular */}
              <div className="d-md-none">
                {jogosFiltrados.map((jogo) => (
                  <div key={jogo.id} className={`item-lista ${jogo.ativo ? '' : 'opacity-75'}`}>
                    <div className="d-flex justify-content-between gap-2 mb-1">
                      <strong className="text-truncate">{jogo.nome}</strong>
                      <SeloEstoque estoque={jogo.estoque} ativo={jogo.ativo} />
                    </div>
                    <div className="small texto-suave mb-3">
                      {jogo.nomePlataforma} · {formatarPreco(jogo.preco)} · Estoque: {jogo.estoque}
                    </div>
                    <div className="d-flex gap-2">
                      <button className="btn btn-sm btn-outline-primary flex-grow-1" onClick={() => navigate(`/admin/jogos/${jogo.id}/editar`)}>
                        Editar
                      </button>
                      {jogo.ativo && (
                        <button className="btn btn-sm btn-outline-danger flex-grow-1" onClick={() => handleDesativar(jogo)} disabled={desativandoId === jogo.id}>
                          {desativandoId === jogo.id ? 'Desativando...' : 'Desativar'}
                        </button>
                      )}
                    </div>
                  </div>
                ))}
              </div>
            </>
          )}
        </>
      )}
    </div>
  );
}
