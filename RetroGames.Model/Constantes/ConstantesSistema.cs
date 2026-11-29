namespace RetroGames.Model.Constantes;

public static class CondicaoJogoIds
{
    public const int Novo = 1;
    public const int Usado = 2;
    public const int Recondicionado = 3;
}

public static class PerfilIds
{
    public const int Administrador = 1;
    public const int Cliente = 2;
}
// Ids fixos de tb_situacao_pedido (database/script_pedidos.sql)
public static class SituacaoPedidoIds
{
    public const int Pendente = 1;
    public const int Pago = 2;
    public const int Enviado = 3;
    public const int Cancelado = 4;
}
