namespace RetroGames.WebApi.ApiModels;

public class ListarPedidoResponseApiModel
{
    public int Id { get; set; }
    public DateTime DataPedido { get; set; }
    public decimal Total { get; set; }
    public int IdSituacaoPedido { get; set; }
    public string DescricaoSituacao { get; set; } = string.Empty;
    public List<ListarItemPedidoResponseApiModel> Itens { get; set; } = new();
}

public class ListarItemPedidoResponseApiModel
{
    public int IdJogo { get; set; }
    public string NomeJogo { get; set; } = string.Empty;
    public int Quantidade { get; set; }
    public decimal ValorUnitario { get; set; }
    public decimal Subtotal { get; set; }
}
