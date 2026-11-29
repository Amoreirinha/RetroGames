import { useState } from 'react';
import { Link, useNavigate } from 'react-router-dom';
import { removerDoCarrinho, alterarQuantidade, limparCarrinho, limiteDoItem } from '../../lib/carrinho';
import { formatarPreco } from '../../lib/formato';
import { pedidoApi } from '../../api/servicos';
import { obterMensagemErro } from '../../api/erros';
import { useCarrinho } from '../../hooks/useCarrinho';
import { useToast } from '../../hooks/useToast';
import { useConfirmacao } from '../../hooks/useConfirmacao';
import { EstadoVazio } from '../../components/MensagensEstado';
import SeletorQuantidade from '../../components/SeletorQuantidade';
import Icone from '../../components/Icone';

// C02/C03 - Carrinho e C04 - Finalização da compra
export default function Carrinho() {
  const { itens, quantidadeTotal, valorTotal } = useCarrinho();
  const toast = useToast();
  const confirmar = useConfirmacao();
  const navigate = useNavigate();
  const [finalizando, setFinalizando] = useState(false);

  const handleRemover = async (item) => {
    const ok = await confirmar({
      titulo: 'Remover do carrinho?',
      mensagem: `${item.nome} sairá do seu carrinho.`,
      textoConfirmar: 'Remover',
      perigo: true,
    });
    if (!ok) return;
    removerDoCarrinho(item.id);
    toast.info(`${item.nome} foi removido do carrinho.`);
  };

  const handleEsvaziar = async () => {
    const ok = await confirmar({
      titulo: 'Esvaziar o carrinho?',
      mensagem: 'Todos os itens serão removidos. Esta ação não pode ser desfeita.',
      textoConfirmar: 'Esvaziar',
      perigo: true,
    });
    if (!ok) return;
    limparCarrinho();
    toast.info('Carrinho esvaziado.');
  };

  const handleFinalizar = async () => {
    const ok = await confirmar({
      titulo: 'Finalizar a compra?',
      mensagem: `${quantidadeTotal} ${quantidadeTotal === 1 ? 'item' : 'itens'} no total de ${formatarPreco(valorTotal)}. O valor final é conferido com os preços atuais da loja.`,
      textoConfirmar: 'Confirmar compra',
    });
    if (!ok) return;

    setFinalizando(true);
    try {
      // A API recebe só id e quantidade: preço e estoque vêm do banco
      const pedido = await pedidoApi.finalizar(itens.map((i) => ({ idJogo: i.id, quantidade: i.quantidade })));
      limparCarrinho();
      toast.sucesso(`Pedido #${pedido.id} realizado! Total: ${formatarPreco(pedido.total)}.`);
      navigate('/meus-pedidos', { state: { idPedidoNovo: pedido.id } });
    } catch (falha) {
      // Ex.: estoque insuficiente ou jogo desativado — o carrinho fica como está para o cliente ajustar
      toast.erro(obterMensagemErro(falha), { titulo: 'Não foi possível finalizar' });
    } finally {
      setFinalizando(false);
    }
  };

  if (itens.length === 0) {
    return (
      <div className="container">
        <h1 className="titulo-pagina mb-4">Carrinho</h1>
        <EstadoVazio
          titulo="Seu carrinho está vazio"
          mensagem="Escolha seus clássicos no catálogo e eles aparecem aqui."
          icone="carrinho"
          acao={{ texto: 'Ir ao catálogo', para: '/' }}
        />
      </div>
    );
  }

  return (
    <div className="container">
      <header className="cabecalho-pagina">
        <div>
          <h1 className="titulo-pagina">Carrinho</h1>
          <p className="subtitulo-pagina">{quantidadeTotal} {quantidadeTotal === 1 ? 'item' : 'itens'}</p>
        </div>
        <button className="btn btn-outline-danger btn-sm btn-icone" onClick={handleEsvaziar} disabled={finalizando}>
          <Icone nome="lixeira" /> Esvaziar
        </button>
      </header>

      <div className="row g-4">
        <div className="col-12 col-lg-8">
          {/* Desktop: tabela */}
          <div className="tabela-moldura d-none d-md-block">
            <table className="table table-retro table-hover">
              <thead>
                <tr>
                  <th scope="col">Jogo</th>
                  <th scope="col">Preço</th>
                  <th scope="col">Quantidade</th>
                  <th scope="col" className="text-end">Subtotal</th>
                  <th scope="col"><span className="visually-hidden">Ações</span></th>
                </tr>
              </thead>
              <tbody>
                {itens.map((item) => (
                  <tr key={item.id}>
                    <td>
                      <Link to={`/jogos/${item.id}`} className="fw-bold text-decoration-none text-body">{item.nome}</Link>
                      <div className="small texto-suave">{item.nomePlataforma}</div>
                    </td>
                    <td>{formatarPreco(item.preco)}</td>
                    <td>
                      <SeletorQuantidade
                        valor={item.quantidade}
                        maximo={limiteDoItem(item)}
                        aoMudar={(q) => alterarQuantidade(item.id, q)}
                        rotulo={`Quantidade de ${item.nome}`}
                      />
                    </td>
                    <td className="text-end preco">{formatarPreco(item.preco * item.quantidade)}</td>
                    <td className="text-end">
                      <button className="btn btn-sm btn-outline-danger" onClick={() => handleRemover(item)} aria-label={`Remover ${item.nome}`}>
                        <Icone nome="lixeira" />
                      </button>
                    </td>
                  </tr>
                ))}
              </tbody>
            </table>
          </div>

          {/* Celular: cards */}
          <div className="d-md-none">
            {itens.map((item) => (
              <div key={item.id} className="item-lista">
                <div className="d-flex justify-content-between gap-2">
                  <div className="min-w-0">
                    <Link to={`/jogos/${item.id}`} className="fw-bold text-decoration-none text-body d-block text-truncate">{item.nome}</Link>
                    <div className="small texto-suave">{item.nomePlataforma} · {formatarPreco(item.preco)} cada</div>
                  </div>
                  <button className="btn btn-sm btn-outline-danger align-self-start" onClick={() => handleRemover(item)} aria-label={`Remover ${item.nome}`}>
                    <Icone nome="lixeira" />
                  </button>
                </div>
                <div className="d-flex justify-content-between align-items-center mt-3">
                  <SeletorQuantidade
                    valor={item.quantidade}
                    maximo={limiteDoItem(item)}
                    aoMudar={(q) => alterarQuantidade(item.id, q)}
                    rotulo={`Quantidade de ${item.nome}`}
                  />
                  <strong className="preco">{formatarPreco(item.preco * item.quantidade)}</strong>
                </div>
              </div>
            ))}
          </div>

          <p className="small texto-suave mt-3 mb-0">Máximo de 10 unidades por jogo, respeitando o estoque.</p>
        </div>

        <div className="col-12 col-lg-4">
          <aside className="painel resumo-pedido" aria-label="Resumo do pedido">
            <h2 className="fonte-pixel fs-6 mb-3">Resumo</h2>
            <div className="d-flex justify-content-between mb-2 texto-suave">
              <span>Itens</span><span>{quantidadeTotal}</span>
            </div>
            <div className="linha-total mb-4">
              <span className="fw-bold">Total</span>
              <strong className="preco fs-3">{formatarPreco(valorTotal)}</strong>
            </div>
            <button className="btn btn-success btn-lg w-100 btn-icone" onClick={handleFinalizar} disabled={finalizando}>
              {finalizando ? (
                <><span className="spinner-border spinner-border-sm" aria-hidden="true"></span> Finalizando...</>
              ) : (
                <><Icone nome="check" /> Finalizar compra</>
              )}
            </button>
            <Link to="/" className="btn btn-outline-secondary w-100 mt-2">Continuar comprando</Link>
          </aside>
        </div>
      </div>
    </div>
  );
}
