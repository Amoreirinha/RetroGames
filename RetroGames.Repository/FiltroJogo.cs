namespace RetroGames.Repository;

// Filtro que o JogoService envia ao JogoRepository.
// O filtro por gênero já chega resolvido em IdsJogos (o Service consulta tb_jogo_genero com LINQ),
// assim a consulta de jogos lê só a tabela tb_jogo.
public class FiltroJogo
{
    public string? Nome { get; set; }
    public int? IdPlataforma { get; set; }

    // null = não restringe; lista preenchida = só esses jogos
    public List<int>? IdsJogos { get; set; }
    public bool IncluirInativos { get; set; }
    public int Pagina { get; set; } = 1;
    public int TamanhoPagina { get; set; } = 12;
}
