import { useEffect, useState } from 'react';
import { useParams, Link, useNavigate } from 'react-router-dom';
import { jogoApi } from '../../api/servicos';
import { obterMensagemErro } from '../../api/erros';
import { formatarPreco } from '../../lib/formato';
import { adicionarAoCarrinho, limiteDoItem } from '../../lib/carrinho';
import { useAutenticacao } from '../../hooks/useAutenticacao';
import { useCarrinho } from '../../hooks/useCarrinho';
import { useToast } from '../../hooks/useToast';
import { Carregando, MensagemErro } from '../../components/MensagensEstado';
import CapaJogo from '../../components/CapaJogo';
import { SeloEstoque } from '../../components/CardJogo';
import SeletorQuantidade from '../../components/SeletorQuantidade';
import Icone from '../../components/Icone';

export default function DetalheJogo() {
  const { id } = useParams();
  const navigate = useNavigate();
  const { estaAutenticado } = useAutenticacao();
  const { itens } = useCarrinho();
  const toast = useToast();

  const [jogo, setJogo] = useState(null);
  const [carregando, setCarregando] = useState(true);
  const [erro, setErro] = useState('');
  const [quantidade, setQuantidade] = useState(1);

  const carregarJogo = () => {
    setCarregando(true);
    setErro('');
    jogoApi.buscarPorId(id)
      .then((dados) => { setJogo(dados); setQuantidade(1); })
      .catch((falha) => setErro(obterMensagemErro(falha)))
      .finally(() => setCarregando(false));
  };

  useEffect(() => {
    carregarJogo();
    // eslint-disable-next-line react-hooks/exhaustive-deps
  }, [id]);

  if (carregando) return <Carregando />;
  if (erro) {
    return (
      <div className="container">
        <MensagemErro mensagem={erro} onTentarNovamente={carregarJogo} />
        <div className="text-center"><Link to="/">Voltar ao catálogo</Link></div>
      </div>
    );
  }
  if (!jogo) return null;

  // Quanto ainda dá para pôr no carrinho (limite de 10 e estoque, menos o que já está lá)
  const noCarrinho = itens.find((item) => item.id === jogo.id)?.quantidade ?? 0;
  const disponivelParaAdicionar = Math.max(0, limiteDoItem({ estoque: jogo.estoque }) - noCarrinho);
  const podeComprar = jogo.ativo && jogo.estoque > 0 && disponivelParaAdicionar > 0;

  const handleAdicionar = () => {
    if (!estaAutenticado) {
      toast.info('Entre na sua conta para montar o carrinho.');
      navigate(`/login?voltarPara=${encodeURIComponent(`/jogos/${id}`)}`);
      return;
    }

    const resultado = adicionarAoCarrinho(jogo, quantidade);
    if (resultado.ok) {
      toast.sucesso(resultado.mensagem, { acao: { texto: 'Ver carrinho', aoClicar: () => navigate('/carrinho') } });
      setQuantidade(1);
    } else {
      toast.erro(resultado.mensagem);
    }
  };

  let textoBotao = 'Adicionar ao carrinho';
  if (!jogo.ativo) textoBotao = 'Indisponível';
  else if (jogo.estoque === 0) textoBotao = 'Esgotado';
  else if (disponivelParaAdicionar === 0) textoBotao = 'Limite no carrinho';

  return (
    <div className="container">
      <nav aria-label="Trilha" className="mb-3">
        <Link to="/" className="btn btn-outline-secondary btn-sm btn-icone">
          <Icone nome="voltar" /> Voltar ao catálogo
        </Link>
      </nav>

      <div className="row g-4">
        <div className="col-12 col-md-5">
          <CapaJogo nome={jogo.nome} nomePlataforma={jogo.nomePlataforma} grande />
        </div>

        <div className="col-12 col-md-7">
          <div className="d-flex flex-wrap gap-2 mb-2">
            <span className="badge badge-plataforma">{jogo.nomePlataforma}</span>
            <SeloEstoque estoque={jogo.estoque} ativo={jogo.ativo} />
          </div>
          <h1 className="h2 fw-bold mb-1">{jogo.nome}</h1>
          <p className="texto-suave mb-3">{jogo.anoDeLancamento} · Condição: {jogo.descricaoCondicao}</p>

          <div className="d-flex flex-wrap gap-1 mb-4">
            {jogo.generos.map((genero) => (
              <span key={genero.id} className="badge badge-genero">{genero.nome}</span>
            ))}
          </div>

          <div className="painel mb-4">
            <div className="d-flex flex-wrap justify-content-between align-items-center gap-3">
              <div>
                <div className="small texto-suave">Preço</div>
                <div className="preco fs-2">{formatarPreco(jogo.preco)}</div>
              </div>
              <div className="small texto-suave text-end">
                {jogo.estoque} {jogo.estoque === 1 ? 'unidade' : 'unidades'} em estoque
                {noCarrinho > 0 && <div className="text-info">{noCarrinho} no seu carrinho</div>}
              </div>
            </div>

            <hr className="my-3" />

            <div className="d-flex flex-column flex-sm-row gap-3 align-items-sm-center">
              {podeComprar && (
                <SeletorQuantidade
                  valor={quantidade}
                  maximo={disponivelParaAdicionar}
                  aoMudar={(q) => setQuantidade(Math.min(Math.max(1, q), disponivelParaAdicionar))}
                />
              )}
              <button className="btn btn-success btn-lg btn-icone flex-grow-1" onClick={handleAdicionar} disabled={!podeComprar}>
                <Icone nome="carrinho" /> {textoBotao}
              </button>
            </div>
            {!estaAutenticado && podeComprar && (
              <p className="small texto-suave mt-2 mb-0">Você vai precisar entrar na sua conta para comprar.</p>
            )}
          </div>

          <h2 className="h6 text-uppercase texto-suave fw-bold">Descrição</h2>
          <p className="mb-0" style={{ whiteSpace: 'pre-line' }}>
            {jogo.descricao || 'Este jogo ainda não tem descrição.'}
          </p>
        </div>
      </div>
    </div>
  );
}
