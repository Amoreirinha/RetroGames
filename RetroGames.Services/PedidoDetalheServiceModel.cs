using RetroGames.Model.Model;

namespace RetroGames.Services;

// Pedido montado com LINQ a partir de tb_pedido, tb_item_pedido, tb_jogo e tb_situacao_pedido
public class PedidoDetalheServiceModel
{
    public Pedido Pedido { get; set; } = null!;
    public string DescricaoSituacao { get; set; } = string.Empty;
    public IEnumerable<ItemPedidoDetalhe> Itens { get; set; } = new List<ItemPedidoDetalhe>();
}

public class ItemPedidoDetalhe
{
    public int IdJogo { get; set; }
    public string NomeJogo { get; set; } = string.Empty;
    public int Quantidade { get; set; }
    public decimal ValorUnitario { get; set; }
}
