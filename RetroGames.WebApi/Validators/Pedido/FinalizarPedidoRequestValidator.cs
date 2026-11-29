using FluentValidation;
using RetroGames.WebApi.ApiModels;

namespace RetroGames.WebApi.Validators.Pedido;

// Valida só o formato. Jogo ativo, estoque e preço são regras do PedidoService.
public class FinalizarPedidoRequestValidator : AbstractValidator<FinalizarPedidoRequestApiModel>
{
    public FinalizarPedidoRequestValidator()
    {
        RuleFor(x => x.Itens)
            .NotEmpty().WithMessage("O pedido deve conter ao menos um item.");

        RuleForEach(x => x.Itens).ChildRules(item =>
        {
            item.RuleFor(i => i.IdJogo)
                .GreaterThan(0).WithMessage("Informe o jogo.");

            item.RuleFor(i => i.Quantidade)
                .InclusiveBetween(1, 10).WithMessage("A quantidade de cada item deve estar entre 1 e 10.");
        });
    }
}
