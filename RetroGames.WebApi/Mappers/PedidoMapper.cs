using RetroGames.Model.Model;
using RetroGames.Services;
using RetroGames.WebApi.ApiModels;

namespace RetroGames.WebApi.Mappers;

public static class PedidoMapper
{
    public static PedidoRequest ParaRequest(this FinalizarPedidoRequestApiModel request)
    {
        return new PedidoRequest
        {
            Itens = request.Itens
                .Select(item => new ItemPedidoRequest { IdJogo = item.IdJogo, Quantidade = item.Quantidade })
                .ToList()
        };
    }

    public static FinalizarPedidoResponseApiModel ParaFinalizarResponse(this Pedido pedido)
    {
        return new FinalizarPedidoResponseApiModel
        {
            Id = pedido.Id,
            Total = pedido.Total
        };
    }

    public static ListarPedidoResponseApiModel ParaListarResponse(this PedidoDetalheServiceModel detalhe)
    {
        return new ListarPedidoResponseApiModel
        {
            Id = detalhe.Pedido.Id,
            DataPedido = detalhe.Pedido.DataPedido,
            Total = detalhe.Pedido.Total,
            IdSituacaoPedido = detalhe.Pedido.IdSituacaoPedido,
            DescricaoSituacao = detalhe.DescricaoSituacao,
            Itens = detalhe.Itens.Select(item => new ListarItemPedidoResponseApiModel
            {
                IdJogo = item.IdJogo,
                NomeJogo = item.NomeJogo,
                Quantidade = item.Quantidade,
                ValorUnitario = item.ValorUnitario,
                Subtotal = item.ValorUnitario * item.Quantidade
            }).ToList()
        };
    }
}
