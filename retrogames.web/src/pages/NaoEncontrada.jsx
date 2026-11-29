import { Link } from 'react-router-dom';

export default function NaoEncontrada() {
  return (
    <div className="container text-center py-5">
      <p className="game-over mb-3">GAME OVER</p>
      <p className="fonte-pixel small texto-suave mb-2">ERRO 404</p>
      <p className="texto-suave mb-4">A página que você procura não existe ou mudou de fase.</p>
      <Link to="/" className="btn btn-primary">
        CONTINUE? Voltar ao catálogo
      </Link>
    </div>
  );
}
