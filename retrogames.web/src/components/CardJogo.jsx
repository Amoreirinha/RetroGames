import { Link } from 'react-router-dom';
import { formatarPreco } from '../lib/formato';
import CapaJogo from './CapaJogo';

export function SeloEstoque({ estoque, ativo = true }) {
  if (!ativo) return <span className="badge badge-estado neutro">Inativo</span>;
  if (estoque === 0) return <span className="badge badge-estado erro">Esgotado</span>;
  if (estoque <= 3) return <span className="badge badge-estado alerta">Últimas {estoque}</span>;
  return <span className="badge badge-estado ok">Em estoque</span>;
}

export default function CardJogo({ jogo }) {
  return (
    <article className="card card-jogo h-100">
      <CapaJogo nome={jogo.nome} nomePlataforma={jogo.nomePlataforma}>
        <span className="selo-capa"><SeloEstoque estoque={jogo.estoque} ativo={jogo.ativo} /></span>
      </CapaJogo>

      <div className="card-body d-flex flex-column">
        <div className="d-flex justify-content-between align-items-center gap-2 mb-2">
          <span className="badge badge-plataforma text-truncate">{jogo.nomePlataforma}</span>
          <small className="texto-suave">{jogo.anoDeLancamento}</small>
        </div>

        <h2 className="titulo-card-jogo text-truncate" title={jogo.nome}>{jogo.nome}</h2>
        <p className="small texto-suave mb-2">Condição: {jogo.descricaoCondicao}</p>

        <div className="mb-3 d-flex flex-wrap gap-1">
          {jogo.nomesGeneros.map((genero) => (
            <span key={genero} className="badge badge-genero">{genero}</span>
          ))}
        </div>

        <div className="mt-auto">
          <strong className="preco fs-5">{formatarPreco(jogo.preco)}</strong>
        </div>
      </div>

      <div className="card-footer pt-0 pb-3">
        <Link to={`/jogos/${jogo.id}`} className="btn btn-outline-primary w-100 stretched-link">
          Ver detalhes
        </Link>
      </div>
    </article>
  );
}
