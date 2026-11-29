using Microsoft.AspNetCore.Identity;
using Moq;
using RetroGames.Model.Constantes;
using RetroGames.Model.Model;
using RetroGames.Repository.Interfaces;
using RetroGames.Services;
using Xunit;

namespace RetroGames.WebApi.UnitTests.Services;

public class AutenticacaoServiceTests
{
    private readonly Mock<IUsuarioRepository> _mockUsuarioRepo;
    private readonly Mock<IRepositorySet> _mockRepositorySet;
    private readonly Mock<IPasswordHasher<Usuario>> _mockPasswordHasher;
    private readonly AutenticacaoService _autenticacaoService;

    public AutenticacaoServiceTests()
    {
        _mockUsuarioRepo = new Mock<IUsuarioRepository>();
        _mockRepositorySet = new Mock<IRepositorySet>();
        _mockPasswordHasher = new Mock<IPasswordHasher<Usuario>>();

        _mockRepositorySet.Setup(r => r.Usuario).Returns(_mockUsuarioRepo.Object);

        _autenticacaoService = new AutenticacaoService(_mockRepositorySet.Object, _mockPasswordHasher.Object);
    }

    // ========== C01 - CADASTRO DE CLIENTE ==========

    [Fact]
    public async Task CadastrarCliente_EmailJaCadastrado_LancaEmailJaCadastradoENaoGrava()
    {
        // Arrange
        _mockUsuarioRepo.Setup(r => r.BuscarPorEmailAsync("ana@email.com"))
            .ReturnsAsync(new Usuario { Id = 1, Email = "ana@email.com" });

        // Act
        var excecao = await Assert.ThrowsAsync<BusinessRuleException>(
            () => _autenticacaoService.CadastrarClienteAsync("Ana", "ana@email.com", "segredo123"));

        // Assert
        Assert.Equal(BusinessErrors.EMAIL_JA_CADASTRADO.Code, excecao.Erro.Code);
        _mockUsuarioRepo.Verify(r => r.InserirAsync(It.IsAny<Usuario>()), Times.Never);
    }

    [Fact]
    public async Task CadastrarCliente_EmailLivre_GravaComPerfilClienteESoOHashDaSenha()
    {
        // Arrange
        _mockUsuarioRepo.Setup(r => r.BuscarPorEmailAsync("ana@email.com")).ReturnsAsync((Usuario?)null);
        _mockPasswordHasher.Setup(h => h.HashPassword(It.IsAny<Usuario>(), "segredo123")).Returns("HASH-GERADO");
        _mockUsuarioRepo.Setup(r => r.InserirAsync(It.IsAny<Usuario>())).ReturnsAsync(15);

        // Act
        var usuario = await _autenticacaoService.CadastrarClienteAsync("Ana", "ana@email.com", "segredo123");

        // Assert
        Assert.Equal(15, usuario.Id);
        Assert.Equal(PerfilIds.Cliente, usuario.IdPerfil);
        _mockUsuarioRepo.Verify(r => r.InserirAsync(It.Is<Usuario>(u =>
            u.SenhaHash == "HASH-GERADO" && u.IdPerfil == PerfilIds.Cliente)), Times.Once);
    }

    // ========== LOGIN ==========

    [Fact]
    public async Task Autenticar_EmailInexistente_DevolveNulo()
    {
        // Arrange
        _mockUsuarioRepo.Setup(r => r.BuscarPorEmailAsync(It.IsAny<string>())).ReturnsAsync((Usuario?)null);

        // Act
        var usuario = await _autenticacaoService.AutenticarAsync("ninguem@email.com", "qualquer");

        // Assert
        Assert.Null(usuario);
    }

    [Fact]
    public async Task Autenticar_SenhaErrada_DevolveNulo()
    {
        // Arrange
        var cadastrado = new Usuario { Id = 1, Email = "ana@email.com", SenhaHash = "HASH" };
        _mockUsuarioRepo.Setup(r => r.BuscarPorEmailAsync("ana@email.com")).ReturnsAsync(cadastrado);
        _mockPasswordHasher.Setup(h => h.VerifyHashedPassword(cadastrado, "HASH", "errada"))
            .Returns(PasswordVerificationResult.Failed);

        // Act
        var usuario = await _autenticacaoService.AutenticarAsync("ana@email.com", "errada");

        // Assert
        Assert.Null(usuario);
    }

    [Fact]
    public async Task Autenticar_SenhaCorreta_DevolveUsuario()
    {
        // Arrange
        var cadastrado = new Usuario { Id = 1, Email = "ana@email.com", SenhaHash = "HASH" };
        _mockUsuarioRepo.Setup(r => r.BuscarPorEmailAsync("ana@email.com")).ReturnsAsync(cadastrado);
        _mockPasswordHasher.Setup(h => h.VerifyHashedPassword(cadastrado, "HASH", "certa"))
            .Returns(PasswordVerificationResult.Success);

        // Act
        var usuario = await _autenticacaoService.AutenticarAsync("ana@email.com", "certa");

        // Assert
        Assert.NotNull(usuario);
        Assert.Equal(1, usuario.Id);
    }
}
