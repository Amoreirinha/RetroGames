// src/lib/carrinho.js
// O carrinho fica no navegador (localStorage) só com dados de exibição: id, nome, preço e quantidade.
// Não há token nem dado de sessão aqui. Na finalização a API ignora o preço daqui e usa o do banco.

const CHAVE = 'carrinho';
const EVENTO = 'carrinho:alterado';
export const QUANTIDADE_MAXIMA = 10;

function lerDoArmazenamento() {
  try {
    const carrinho = JSON.parse(localStorage.getItem(CHAVE));
    return Array.isArray(carrinho) ? carrinho : [];
  } catch {
    return [];
  }
}

// Cache para o useSyncExternalStore devolver sempre o mesmo array enquanto nada muda
let cache = lerDoArmazenamento();

function salvarCarrinho(carrinho) {
  cache = carrinho;
  localStorage.setItem(CHAVE, JSON.stringify(carrinho));
  window.dispatchEvent(new Event(EVENTO));
}

export function obterCarrinho() {
  return cache;
}

// Limite por item: o menor entre 10 e o estoque conhecido do jogo
export function limiteDoItem(item) {
  const estoque = Number.isFinite(item.estoque) ? item.estoque : QUANTIDADE_MAXIMA;
  return Math.max(0, Math.min(QUANTIDADE_MAXIMA, estoque));
}

// Devolve { ok, mensagem } em vez de abrir alert(): quem chama decide como avisar
export function adicionarAoCarrinho(jogo, quantidade = 1) {
  const carrinho = obterCarrinho().map((item) => ({ ...item }));
  let item = carrinho.find((i) => i.id === jogo.id);

  if (!item) {
    item = {
      id: jogo.id,
      nome: jogo.nome,
      preco: jogo.preco,
      nomePlataforma: jogo.nomePlataforma,
      estoque: jogo.estoque,
      quantidade: 0,
    };
    carrinho.push(item);
  } else {
    item.estoque = jogo.estoque; // atualiza com o estoque mais recente
    item.preco = jogo.preco;
  }

  const limite = limiteDoItem(item);
  if (item.quantidade >= limite) {
    return {
      ok: false,
      mensagem: limite === QUANTIDADE_MAXIMA
        ? `O limite é de ${QUANTIDADE_MAXIMA} unidades por jogo.`
        : `Só há ${limite} unidade(s) em estoque, e todas já estão no seu carrinho.`,
    };
  }

  const novaQuantidade = Math.min(limite, item.quantidade + quantidade);
  const adicionadas = novaQuantidade - item.quantidade;
  item.quantidade = novaQuantidade;
  salvarCarrinho(carrinho);

  return {
    ok: true,
    mensagem: adicionadas === quantidade
      ? `${jogo.nome} foi adicionado ao carrinho.`
      : `Adicionamos ${adicionadas} unidade(s): é o máximo disponível para ${jogo.nome}.`,
  };
}

export function removerDoCarrinho(id) {
  salvarCarrinho(obterCarrinho().filter((item) => item.id !== id));
}

export function alterarQuantidade(id, novaQuantidade) {
  const carrinho = obterCarrinho().map((item) => ({ ...item }));
  const item = carrinho.find((i) => i.id === id);
  if (!item) return;
  if (novaQuantidade < 1 || novaQuantidade > limiteDoItem(item)) return;
  item.quantidade = novaQuantidade;
  salvarCarrinho(carrinho);
}

export function limparCarrinho() {
  cache = [];
  localStorage.removeItem(CHAVE);
  window.dispatchEvent(new Event(EVENTO));
}

// Para o useSyncExternalStore: avisa quando o carrinho muda nesta aba ou em outra
export function assinarCarrinho(aoMudar) {
  const aoMudarStorage = (e) => {
    if (e.key === CHAVE || e.key === null) {
      cache = lerDoArmazenamento();
      aoMudar();
    }
  };
  window.addEventListener(EVENTO, aoMudar);
  window.addEventListener('storage', aoMudarStorage);
  return () => {
    window.removeEventListener(EVENTO, aoMudar);
    window.removeEventListener('storage', aoMudarStorage);
  };
}
