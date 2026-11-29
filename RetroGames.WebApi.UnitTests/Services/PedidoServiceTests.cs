using Moq;
using RetroGames.Model.Constantes;
using RetroGames.Model.Model;
using RetroGames.Repository.Interfaces;
using RetroGames.Services;
using Xunit;

namespace RetroGames.WebApi.UnitTests.Services;

public class PedidoServiceTests
{
    private const int IdCliente = 7;

    private readonly Mock<IJogoRepository> _mockJogoRepo;
    private readonly Mock<IPedidoRepository> _mockPedidoRepo;
    private readonly Mock<IItemPedidoRepository> _mockItemPedidoRepo;
    private readonly Mock<ISituacaoPedidoRepository> _mockSituacaoRepo;
    private readonly Mock<IRepositorySet> _mockRepositorySet;
    private readonly PedidoService _pedidoService;

    public PedidoServiceTests()
    {
        _mockJogoRepo = new Mock<IJogoRepository>();
        _mockPedidoRepo = new Mock<IPedidoRepository>();
        _mockItemPedidoRepo = new Mock<IItemPedidoRepository>();
        _mockSituacaoRepo = new Mock<ISituacaoPedidoRepository>();
        _mockRepositorySet = new Mock<IRepositorySet>();

        _mockRepositorySet.Setup(r => r.Jogo).Returns(_mockJogoRepo.Object);
        _mockRepositorySet.Setup(r => r.Pedido).Returns(_mockPedidoRepo.Object);
        _mockRepositorySet.Setup(r => r.ItemPedido).Returns(_mockItemPedidoRepo.Object);
        _mockRepositorySet.Setup(r => r.SituacaoPedido).Returns(_mockSituacaoRepo.Object);

        _pedidoService = new PedidoService(_mockRepositorySet.Object);
    }

    private static PedidoRequest CriarRequest(params (int IdJogo, int Quantidade)[] itens)
    {
        return new PedidoRequest
        {
            Itens = itens.Select(i => new ItemPedidoRequest { IdJogo = i.IdJogo, Quantidade = i.Quantidade }).ToList()
        };
    }

    private void VerificarQueNadaFoiGravado()
    {
        _mockPedidoRepo.Verify(r => r.InserirAsync(It.IsAny<Pedido>()), Times.Never);
        _mockItemPedidoRepo.Verify(r => r.InserirAsync(It.IsAny<ItemPedido>()), Times.Never);
        _mockJogoRepo.Verify(r => r.BaixarEstoqueAsync(It.IsAny<int>(), It.IsAny<int>()), Times.Never);
    }

    // ========== FINALIZAR COMPRA: ERROS ==========

    [Fact]
    public async Task FinalizarCompra_SemItens_LancaPedidoSemItensENaoGrava()
    {
        // Arrange
        var request = CriarRequest();

        // Act
        var excecao = await Assert.ThrowsAsync<BusinessRuleException>(
            () => _pedidoService.FinalizarCompraAsync(IdCliente, request));

        // Assert
        Assert.Equal(BusinessErrors.PEDIDO_SEM_ITENS.Code, excecao.Erro.Code);
        VerificarQueNadaFoiGravado();
    }

    [Theory]
    [InlineData(0)]
    [InlineData(11)]
    public async Task FinalizarCompra_QuantidadeForaDaFaixa_LancaQuantidadeInvalidaENaoGrava(int quantidade)
    {
        // Arrange
        var request = CriarRequest((1, quantidade));

        // Act
        var excecao = await Assert.ThrowsAsync<BusinessRuleException>(
            () => _pedidoService.FinalizarCompraAsync(IdCliente, request));

        // Assert
        Assert.Equal(BusinessErrors.QUANTIDADE_PEDIDO_INVALIDA.Code, excecao.Erro.Code);
        VerificarQueNadaFoiGravado();
    }

    [Fact]
    public async Task FinalizarCompra_JogoInexistente_LancaJogoIndisponivelENaoGrava()
    {
        // Arrange
        _mockJogoRepo.Setup(r => r.BuscarPorIdAsync(99)).ReturnsAsync((Jogo?)null);
        var request = CriarRequest((99, 1));

        // Act
        var excecao = await Assert.ThrowsAsync<BusinessRuleException>(
            () => _pedidoService.FinalizarCompraAsync(IdCliente, request));

        // Assert
        Assert.Equal(BusinessErrors.JOGO_INDISPONIVEL.Code, excecao.Erro.Code);
        VerificarQueNadaFoiGravado();
    }

    [Fact]
    public async Task FinalizarCompra_JogoInativo_LancaJogoIndisponivelENaoGrava()
    {
        // Arrange
        _mockJogoRepo.Setup(r => r.BuscarPorIdAsync(1))
            .ReturnsAsync(new Jogo { Id = 1, Ativo = false, Estoque = 5, Preco = 100m });
        var request = CriarRequest((1, 1));

        // Act
        var excecao = await Assert.ThrowsAsync<BusinessRuleException>(
            () => _pedidoService.FinalizarCompraAsync(IdCliente, request));

        // Assert
        Assert.Equal(BusinessErrors.JOGO_INDISPONIVEL.Code, excecao.Erro.Code);
        VerificarQueNadaFoiGravado();
    }

    [Fact]
    public async Task FinalizarCompra_EstoqueInsuficiente_LancaEstoqueInsuficienteENaoGrava()
    {
        // Arrange
        _mockJogoRepo.Setup(r => r.BuscarPorIdAsync(1))
            .ReturnsAsync(new Jogo { Id = 1, Ativo = true, Estoque = 2, Preco = 100m });
        var request = CriarRequest((1, 3));

        // Act
        var excecao = await Assert.ThrowsAsync<BusinessRuleException>(
            () => _pedidoService.FinalizarCompraAsync(IdCliente, request));

        // Assert
        Assert.Equal(BusinessErrors.ESTOQUE_INSUFICIENTE.Code, excecao.Erro.Code);
        VerificarQueNadaFoiGravado();
    }

    [Fact]
    public async Task FinalizarCompra_EstoqueAcabaNaGravacao_LancaEstoqueInsuficienteENaoGravaItem()
    {
        // Arrange: na leitura havia estoque, mas outra compra levou antes da baixa
        _mockJogoRepo.Setup(r => r.BuscarPorIdAsync(1))
            .ReturnsAsync(new Jogo { Id = 1, Ativo = true, Estoque = 1, Preco = 100m });
        _mockPedidoRepo.Setup(r => r.InserirAsync(It.IsAny<Pedido>())).ReturnsAsync(50);
        _mockJogoRepo.Setup(r => r.BaixarEstoqueAsync(1, 1)).ReturnsAsync(false);
        var request = CriarRequest((1, 1));

        // Act
        var excecao = await Assert.ThrowsAsync<BusinessRuleException>(
            () => _pedidoService.FinalizarCompraAsync(IdCliente, request));

        // Assert
        Assert.Equal(BusinessErrors.ESTOQUE_INSUFICIENTE.Code, excecao.Erro.Code);
        _mockItemPedidoRepo.Verify(r => r.InserirAsync(It.IsAny<ItemPedido>()), Times.Never);
    }

    // ========== FINALIZAR COMPRA: CAMINHO QUE DÁ CERTO ==========

    [Fact]
    public async Task FinalizarCompra_ItensValidos_GravaPedidoComTotalDoPrecoDoBanco()
    {
        // Arrange
        _mockJogoRepo.Setup(r => r.BuscarPorIdAsync(1))
            .ReturnsAsync(new Jogo { Id = 1, Ativo = true, Estoque = 10, Preco = 150m });
        _mockJogoRepo.Setup(r => r.BuscarPorIdAsync(2))
            .ReturnsAsync(new Jogo { Id = 2, Ativo = true, Estoque = 10, Preco = 80.50m });
        _mockJogoRepo.Setup(r => r.BaixarEstoqueAsync(It.IsAny<int>(), It.IsAny<int>())).ReturnsAsync(true);
        _mockPedidoRepo.Setup(r => r.InserirAsync(It.IsAny<Pedido>())).ReturnsAsync(42);
        var request = CriarRequest((1, 2), (2, 1));

        // Act
        var pedido = await _pedidoService.FinalizarCompraAsync(IdCliente, request);

        // Assert: 2 x 150,00 + 1 x 80,50
        Assert.Equal(42, pedido.Id);
        Assert.Equal(380.50m, pedido.Total);
        Assert.Equal(IdCliente, pedido.IdUsuario);
        Assert.Equal(SituacaoPedidoIds.Pendente, pedido.IdSituacaoPedido);
        _mockItemPedidoRepo.Verify(r => r.InserirAsync(It.Is<ItemPedido>(i =>
            i.IdPedido == 42 && i.IdJogo == 1 && i.Quantidade == 2 && i.ValorUnitario == 150m)), Times.Once);
        _mockJogoRepo.Verify(r => r.BaixarEstoqueAsync(1, 2), Times.Once);
        _mockJogoRepo.Verify(r => r.BaixarEstoqueAsync(2, 1), Times.Once);
    }

    [Fact]
    public async Task FinalizarCompra_MesmoJogoRepetido_GravaUmItemComQuantidadeSomada()
    {
        // Arrange
        _mockJogoRepo.Setup(r => r.BuscarPorIdAsync(1))
            .ReturnsAsync(new Jogo { Id = 1, Ativo = true, Estoque = 10, Preco = 100m });
        _mockJogoRepo.Setup(r => r.BaixarEstoqueAsync(It.IsAny<int>(), It.IsAny<int>())).ReturnsAsync(true);
        _mockPedidoRepo.Setup(r => r.InserirAsync(It.IsAny<Pedido>())).ReturnsAsync(1);
        var request = CriarRequest((1, 2), (1, 3));

        // Act
        var pedido = await _pedidoService.FinalizarCompraAsync(IdCliente, request);

        // Assert
        Assert.Equal(500m, pedido.Total);
        _mockItemPedidoRepo.Verify(r => r.InserirAsync(It.IsAny<ItemPedido>()), Times.Once);
        _mockItemPedidoRepo.Verify(r => r.InserirAsync(It.Is<ItemPedido>(i => i.Quantidade == 5)), Times.Once);
    }

    // ========== MEUS PEDIDOS E DETALHE ==========

    [Fact]
    public async Task ListarMeusPedidos_ComItens_MontaNomeDoJogoESituacao()
    {
        // Arrange
        _mockPedidoRepo.Setup(r => r.ListarPorUsuarioAsync(IdCliente)).ReturnsAsync(new List<Pedido>
        {
            new Pedido { Id = 10, IdUsuario = IdCliente, IdSituacaoPedido = SituacaoPedidoIds.Pendente, Total = 200m }
        });
        _mockItemPedidoRepo.Setup(r => r.ListarPorPedidoAsync(10)).ReturnsAsync(new List<ItemPedido>
        {
            new ItemPedido { IdPedido = 10, IdJogo = 3, Quantidade = 2, ValorUnitario = 100m }
        });
        _mockJogoRepo.Setup(r => r.BuscarPorIdAsync(3)).ReturnsAsync(new Jogo { Id = 3, Nome = "Chrono Trigger" });
        _mockSituacaoRepo.Setup(r => r.ListarAsync()).ReturnsAsync(new List<SituacaoPedido>
        {
            new SituacaoPedido { Id = SituacaoPedidoIds.Pendente, Descricao = "Pendente" }
        });

        // Act
        var pedidos = (await _pedidoService.ListarMeusPedidosAsync(IdCliente)).ToList();

        // Assert
        Assert.Single(pedidos);
        Assert.Equal("Pendente", pedidos[0].DescricaoSituacao);
        var item = Assert.Single(pedidos[0].Itens);
        Assert.Equal("Chrono Trigger", item.NomeJogo);
        Assert.Equal(2, item.Quantidade);
    }

    [Fact]
    public async Task ListarMeusPedidos_SemPedidos_DevolveListaVaziaSemConsultarItens()
    {
        // Arrange
        _mockPedidoRepo.Setup(r => r.ListarPorUsuarioAsync(IdCliente)).ReturnsAsync(new List<Pedido>());

        // Act
        var pedidos = await _pedidoService.ListarMeusPedidosAsync(IdCliente);

        // Assert
        Assert.Empty(pedidos);
        _mockItemPedidoRepo.Verify(r => r.ListarPorPedidoAsync(It.IsAny<int>()), Times.Never);
    }

    [Fact]
    public async Task BuscarPorId_IdInexistente_LancaPedidoNaoEncontrado()
    {
        // Arrange
        _mockPedidoRepo.Setup(r => r.BuscarPorIdAsync(99)).ReturnsAsync((Pedido?)null);

        // Act
        var excecao = await Assert.ThrowsAsync<BusinessRuleException>(
            () => _pedidoService.BuscarPorIdAsync(99, IdCliente, ehAdministrador: false));

        // Assert
        Assert.Equal(BusinessErrors.PEDIDO_NAO_ENCONTRADO.Code, excecao.Erro.Code);
    }

    [Fact]
    public async Task BuscarPorId_PedidoDeOutroCliente_LancaPedidoNaoEncontrado()
    {
        // Arrange
        _mockPedidoRepo.Setup(r => r.BuscarPorIdAsync(10))
            .ReturnsAsync(new Pedido { Id = 10, IdUsuario = 999 });

        // Act
        var excecao = await Assert.ThrowsAsync<BusinessRuleException>(
            () => _pedidoService.BuscarPorIdAsync(10, IdCliente, ehAdministrador: false));

        // Assert
        Assert.Equal(BusinessErrors.PEDIDO_NAO_ENCONTRADO.Code, excecao.Erro.Code);
    }

    [Fact]
    public async Task BuscarPorId_AdministradorVePedidoDeOutroCliente_DevolvePedido()
    {
        // Arrange
        _mockPedidoRepo.Setup(r => r.BuscarPorIdAsync(10))
            .ReturnsAsync(new Pedido { Id = 10, IdUsuario = 999, IdSituacaoPedido = SituacaoPedidoIds.Pendente });
        _mockItemPedidoRepo.Setup(r => r.ListarPorPedidoAsync(10)).ReturnsAsync(new List<ItemPedido>());
        _mockSituacaoRepo.Setup(r => r.ListarAsync()).ReturnsAsync(new List<SituacaoPedido>());

        // Act
        var detalhe = await _pedidoService.BuscarPorIdAsync(10, IdCliente, ehAdministrador: true);

        // Assert
        Assert.Equal(10, detalhe.Pedido.Id);
    }
}
