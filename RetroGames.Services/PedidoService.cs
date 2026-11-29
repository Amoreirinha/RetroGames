using System.Transactions;
using RetroGames.Model.Constantes;
using RetroGames.Model.Model;
using RetroGames.Repository.Interfaces;

namespace RetroGames.Services;

public class PedidoService : IPedidoService
{
    private const int QuantidadeMinimaPorItem = 1;
    private const int QuantidadeMaximaPorItem = 10;

    private readonly IRepositorySet _repository;

    public PedidoService(IRepositorySet repository)
    {
        _repository = repository;
    }

    public async Task<Pedido> FinalizarCompraAsync(int idUsuario, PedidoRequest request)
    {
        if (request.Itens == null || !request.Itens.Any())
            throw new BusinessRuleException(BusinessErrors.PEDIDO_SEM_ITENS);

        // O mesmo jogo enviado duas vezes vira um item só (tb_item_pedido tem UNIQUE(co_pedido, co_jogo))
        var itensAgrupados = request.Itens
            .GroupBy(item => item.IdJogo)
            .Select(grupo => new ItemPedidoRequest { IdJogo = grupo.Key, Quantidade = grupo.Sum(i => i.Quantidade) })
            .ToList();

        var pedido = new Pedido
        {
            DataPedido = DateTime.Now,
            IdUsuario = idUsuario,
            IdSituacaoPedido = SituacaoPedidoIds.Pendente,
            Total = 0
        };

        var itensPedido = new List<ItemPedido>();

        // 1. Valida cada item e calcula o total com o preço que está no banco (nunca o do front-end)
        foreach (var itemRequest in itensAgrupados)
        {
            if (itemRequest.Quantidade < QuantidadeMinimaPorItem || itemRequest.Quantidade > QuantidadeMaximaPorItem)
                throw new BusinessRuleException(BusinessErrors.QUANTIDADE_PEDIDO_INVALIDA);

            var jogo = await _repository.Jogo.BuscarPorIdAsync(itemRequest.IdJogo);
            if (jogo == null || !jogo.Ativo)
                throw new BusinessRuleException(BusinessErrors.JOGO_INDISPONIVEL);

            if (jogo.Estoque < itemRequest.Quantidade)
                throw new BusinessRuleException(BusinessErrors.ESTOQUE_INSUFICIENTE);

            var item = new ItemPedido
            {
                IdJogo = jogo.Id,
                Quantidade = itemRequest.Quantidade,
                ValorUnitario = jogo.Preco
            };

            itensPedido.Add(item);
            pedido.Total += item.ValorUnitario * item.Quantidade;
        }

        // 2. Grava pedido, itens e baixa de estoque na mesma transação
        var transactionOptions = new TransactionOptions
        {
            IsolationLevel = IsolationLevel.ReadCommitted,
            Timeout = TransactionManager.DefaultTimeout,
        };

        using (var transactionScope = new TransactionScope(TransactionScopeOption.Required,
                   transactionOptions, TransactionScopeAsyncFlowOption.Enabled))
        {
            pedido.Id = await _repository.Pedido.InserirAsync(pedido);

            foreach (var item in itensPedido)
            {
                // UPDATE ... WHERE qt_estoque >= @quantidade: se outra compra levou o estoque
                // entre a leitura e a gravação, nenhuma linha muda e o pedido inteiro é desfeito.
                var estoqueBaixado = await _repository.Jogo.BaixarEstoqueAsync(item.IdJogo, item.Quantidade);
                if (!estoqueBaixado)
                    throw new BusinessRuleException(BusinessErrors.ESTOQUE_INSUFICIENTE);

                item.IdPedido = pedido.Id;
                await _repository.ItemPedido.InserirAsync(item);
            }

            transactionScope.Complete();
        }

        return pedido;
    }

    public async Task<IEnumerable<PedidoDetalheServiceModel>> ListarMeusPedidosAsync(int idUsuario)
    {
        var pedidos = await _repository.Pedido.ListarPorUsuarioAsync(idUsuario);
        return await MontarDetalhesAsync(pedidos);
    }

    public async Task<PedidoDetalheServiceModel> BuscarPorIdAsync(int id, int idUsuario, bool ehAdministrador)
    {
        var pedido = await _repository.Pedido.BuscarPorIdAsync(id);

        // Pedido de outro cliente responde como "não encontrado", para não revelar que ele existe
        if (pedido == null || (pedido.IdUsuario != idUsuario && !ehAdministrador))
            throw new BusinessRuleException(BusinessErrors.PEDIDO_NAO_ENCONTRADO);

        var detalhes = await MontarDetalhesAsync(new[] { pedido });
        return detalhes.First();
    }

    // Composição com LINQ: cada repositório lê uma tabela só
    private async Task<List<PedidoDetalheServiceModel>> MontarDetalhesAsync(IEnumerable<Pedido> pedidos)
    {
        var listaPedidos = pedidos.ToList();
        if (!listaPedidos.Any()) return new List<PedidoDetalheServiceModel>();

        var situacoes = await _repository.SituacaoPedido.ListarAsync();

        var itensPorPedido = new Dictionary<int, List<ItemPedido>>();
        foreach (var pedido in listaPedidos)
            itensPorPedido[pedido.Id] = (await _repository.ItemPedido.ListarPorPedidoAsync(pedido.Id)).ToList();

        var nomesJogos = new Dictionary<int, string>();
        var idsJogos = itensPorPedido.Values.SelectMany(itens => itens).Select(item => item.IdJogo).Distinct();
        foreach (var idJogo in idsJogos)
        {
            var jogo = await _repository.Jogo.BuscarPorIdAsync(idJogo);
            if (jogo != null)
                nomesJogos[idJogo] = jogo.Nome;
        }

        return (from pedido in listaPedidos
                join situacao in situacoes on pedido.IdSituacaoPedido equals situacao.Id into situacoesDoPedido
                from situacao in situacoesDoPedido.DefaultIfEmpty()
                select new PedidoDetalheServiceModel
                {
                    Pedido = pedido,
                    DescricaoSituacao = situacao?.Descricao ?? string.Empty,
                    Itens = itensPorPedido[pedido.Id].Select(item => new ItemPedidoDetalhe
                    {
                        IdJogo = item.IdJogo,
                        NomeJogo = nomesJogos.GetValueOrDefault(item.IdJogo, string.Empty),
                        Quantidade = item.Quantidade,
                        ValorUnitario = item.ValorUnitario
                    }).ToList()
                }).ToList();
    }
}
