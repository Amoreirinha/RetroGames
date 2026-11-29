using RetroGames.Model.Model;

namespace RetroGames.Repository.Interfaces;

public interface IJogoRepository
{
    Task<(List<Jogo> Jogos, int Total)> ListarAsync(FiltroJogo filtro);
    Task<Jogo?> BuscarPorIdAsync(int id);
    Task<int> InserirAsync(Jogo jogo);
    Task AlterarAsync(Jogo jogo);
    Task DesativarAsync(int id);
    Task<bool> BaixarEstoqueAsync(int id, int quantidade);
}