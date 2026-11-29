import { useEffect, useState } from 'react';
import { useLocation } from 'react-router-dom';
import { pedidoApi } from '../../api/servicos';
import { obterMensagemErro } from '../../api/erros';
import { formatarData, formatarPreco } from '../../lib/formato';
import { Carregando, MensagemErro, EstadoVazio } from '../../components/MensagensEstado';
import Icone from '../../components/Icone';

// Cor do selo por situação (ids fixos de tb_situacao_pedido)
const CLASSE_SITUACAO = { 1: 'alerta', 2: 'ok', 3: 'info', 4: 'erro' };

// C05 - Meus pedidos
export default function MeusPedidos() {
  const location = useLocation();
  const idPedidoNovo = location.state?.idPedidoNovo;

  const [pedidos, setPedidos] = useState([]);
  const [carregando, setCarregando] = useState(true);
  const [erro, setErro] = useState('');

  const carregarPedidos = () => {
    setCarregando(true);
    setErro('');
    pedidoApi.meusPedidos()
      .then(setPedidos)
      .catch((falha) => setErro(obterMensagemErro(falha)))
      .finally(() => setCarregando(false));
  };

  useEffect(() => {
    carregarPedidos();
  }, []);

  if (carregando) return <Carregando mensagem="Carregando pedidos..." />;

  return (
    <div className="container">
      <header className="cabecalho-pagina">
        <div>
          <h1 className="titulo-pagina">Meus pedidos</h1>
          {!erro && pedidos.length > 0 && (
            <p className="subtitulo-pagina">{pedidos.length} {pedidos.length === 1 ? 'pedido' : 'pedidos'}, do mais recente ao mais antigo</p>
          )}
        </div>
      </header>

      {erro && <MensagemErro mensagem={erro} onTentarNovamente={carregarPedidos} />}

      {!erro && pedidos.length === 0 && (
        <EstadoVazio
          titulo="Nenhum pedido ainda"
          mensagem="Quando você finalizar uma compra, ela aparece aqui."
          icone="sacola"
          acao={{ texto: 'Ir às compras', para: '/' }}
        />
      )}

      {!erro && pedidos.map((pedido) => {
        const ehNovo = pedido.id === idPedidoNovo;
        const quantidadeItens = pedido.itens.reduce((soma, item) => soma + item.quantidade, 0);

        return (
          <details key={pedido.id} className={`painel pedido-card mb-3 ${ehNovo ? 'novo' : ''}`} open={ehNovo || undefined}>
            <summary>
              <div className="d-flex flex-wrap align-items-center gap-2 gap-md-3">
                <Icone nome="voltar" className="seta texto-suave" tamanho={14} />
                <span className="fonte-pixel small">#{pedido.id}</span>
                <span className={`badge badge-estado ${CLASSE_SITUACAO[pedido.idSituacaoPedido] ?? 'neutro'}`}>
                  {pedido.descricaoSituacao || 'Situação desconhecida'}
                </span>
                {ehNovo && <span className="badge badge-estado ok">Novo</span>}
                <span className="small texto-suave">{formatarData(pedido.dataPedido)}</span>
                <span className="ms-auto text-end">
                  <span className="small texto-suave d-block">{quantidadeItens} {quantidadeItens === 1 ? 'item' : 'itens'}</span>
                  <strong className="preco">{formatarPreco(pedido.total)}</strong>
                </span>
              </div>
            </summary>

            <ul className="list-unstyled mt-3 mb-0 border-top pt-3">
              {pedido.itens.map((item) => (
                <li key={item.idJogo} className="d-flex justify-content-between gap-3 py-2">
                  <div className="min-w-0">
                    <div className="fw-semibold text-truncate">{item.nomeJogo || 'Jogo não encontrado'}</div>
                    <div className="small texto-suave">{item.quantidade} × {formatarPreco(item.valorUnitario)}</div>
                  </div>
                  <span className="fw-bold text-nowrap">{formatarPreco(item.subtotal)}</span>
                </li>
              ))}
            </ul>
          </details>
        );
      })}
    </div>
  );
}
