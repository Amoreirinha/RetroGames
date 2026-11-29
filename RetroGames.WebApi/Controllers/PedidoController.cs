using Microsoft.AspNetCore.Mvc;
using RetroGames.Services;
using RetroGames.WebApi.ApiModels;
using RetroGames.WebApi.Mappers;

namespace RetroGames.WebApi.Controllers;

// Sem [AllowAnonymous]: vale a política padrão (usuário logado)
[ApiController]
[Route("api/[controller]")]
public class PedidoController : ControllerBase
{
    private readonly IPedidoService _pedidoService;
    private readonly IUsuarioAtualService _usuarioAtual;

    public PedidoController(IPedidoService pedidoService, IUsuarioAtualService usuarioAtual)
    {
        _pedidoService = pedidoService;
        _usuarioAtual = usuarioAtual;
    }

    // C04 - Finalizar a compra
    [HttpPost]
    public async Task<ActionResult<RetroGamesResponseApiModel<FinalizarPedidoResponseApiModel>>> Finalizar(FinalizarPedidoRequestApiModel request)
    {
        var pedido = await _pedidoService.FinalizarCompraAsync(_usuarioAtual.ObterId(), request.ParaRequest());

        return CreatedAtAction(
            nameof(BuscarPorId),
            new { id = pedido.Id },
            new RetroGamesResponseApiModel<FinalizarPedidoResponseApiModel>(pedido.ParaFinalizarResponse()));
    }

    // C05 - Meus pedidos
    [HttpGet("meus")]
    public async Task<ActionResult<RetroGamesResponseApiModel<List<ListarPedidoResponseApiModel>>>> MeusPedidos()
    {
        var pedidos = await _pedidoService.ListarMeusPedidosAsync(_usuarioAtual.ObterId());
        var response = pedidos.Select(p => p.ParaListarResponse()).ToList();

        return Ok(new RetroGamesResponseApiModel<List<ListarPedidoResponseApiModel>>(response));
    }

    // Detalhe de um pedido: só o dono ou o administrador
    [HttpGet("{id:int}")]
    public async Task<ActionResult<RetroGamesResponseApiModel<ListarPedidoResponseApiModel>>> BuscarPorId(int id)
    {
        var pedido = await _pedidoService.BuscarPorIdAsync(id, _usuarioAtual.ObterId(), _usuarioAtual.EhAdministrador());

        return Ok(new RetroGamesResponseApiModel<ListarPedidoResponseApiModel>(pedido.ParaListarResponse()));
    }
}
