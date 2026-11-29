import { useSyncExternalStore } from 'react';
import { assinarCarrinho, obterCarrinho } from '../lib/carrinho';

// Devolve os itens do carrinho e re-renderiza quando ele muda (inclusive o contador do menu)
export function useCarrinho() {
  const itens = useSyncExternalStore(assinarCarrinho, obterCarrinho);
  const quantidadeTotal = itens.reduce((soma, item) => soma + item.quantidade, 0);
  const valorTotal = itens.reduce((soma, item) => soma + item.preco * item.quantidade, 0);
  return { itens, quantidadeTotal, valorTotal };
}
