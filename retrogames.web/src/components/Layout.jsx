import { useEffect, useState } from 'react';
import { Link, NavLink, Outlet, useLocation, useNavigate } from 'react-router-dom';
import { useAutenticacao } from '../hooks/useAutenticacao';
import { useCarrinho } from '../hooks/useCarrinho';
import { useToast } from '../hooks/useToast';
import Icone from './Icone';

export default function Layout() {
  const { usuario, carregando, estaAutenticado, ehAdministrador, sair } = useAutenticacao();
  const { quantidadeTotal } = useCarrinho();
  const toast = useToast();
  const navigate = useNavigate();
  const location = useLocation();
  const [menuAberto, setMenuAberto] = useState(false);

  // No celular, o menu fecha sozinho ao trocar de página
  useEffect(() => {
    setMenuAberto(false);
  }, [location.pathname]);

  const handleSair = async () => {
    try {
      await sair();
      toast.info('Você saiu da sua conta. Até a próxima partida!');
      navigate('/');
    } catch {
      toast.erro('Não foi possível sair agora. Tente novamente.');
    }
  };

  const classeLink = ({ isActive }) => `nav-link ${isActive ? 'active' : ''}`;

  return (
    <div className="d-flex flex-column min-vh-100">
      <a href="#conteudo" className="pular-conteudo btn btn-primary btn-sm">Pular para o conteúdo</a>

      <nav className="navbar navbar-expand-lg navbar-retro sticky-top" aria-label="Menu principal">
        <div className="container">
          <Link className="navbar-brand" to="/">
            <Icone nome="controle" tamanho={28} className="text-primary" />
            <span>RETRO<span className="marca-destaque">GAMES</span></span>
          </Link>

          <div className="d-flex align-items-center gap-2 d-lg-none">
            {estaAutenticado && (
              <Link to="/carrinho" className="btn btn-outline-secondary btn-sm btn-icone" aria-label={`Carrinho com ${quantidadeTotal} itens`}>
                <Icone nome="carrinho" />
                {quantidadeTotal > 0 && <span className="contador-carrinho">{quantidadeTotal}</span>}
              </Link>
            )}
            <button
              className="navbar-toggler"
              type="button"
              onClick={() => setMenuAberto((aberto) => !aberto)}
              aria-controls="menu-principal"
              aria-expanded={menuAberto}
              aria-label={menuAberto ? 'Fechar menu' : 'Abrir menu'}
            >
              <Icone nome={menuAberto ? 'fechar' : 'menu'} tamanho={22} />
            </button>
          </div>

          <div className={`collapse navbar-collapse ${menuAberto ? 'show' : ''}`} id="menu-principal">
            <ul className="navbar-nav me-auto gap-lg-1">
              <li className="nav-item">
                <NavLink className={classeLink} to="/" end>
                  <Icone nome="estrela" /> Catálogo
                </NavLink>
              </li>

              {estaAutenticado && (
                <>
                  <li className="nav-item d-none d-lg-block">
                    <NavLink className={classeLink} to="/carrinho">
                      <Icone nome="carrinho" /> Carrinho
                      {quantidadeTotal > 0 && <span className="contador-carrinho" aria-label={`${quantidadeTotal} itens`}>{quantidadeTotal}</span>}
                    </NavLink>
                  </li>
                  <li className="nav-item d-lg-none">
                    <NavLink className={classeLink} to="/carrinho">
                      <Icone nome="carrinho" /> Carrinho {quantidadeTotal > 0 && `(${quantidadeTotal})`}
                    </NavLink>
                  </li>
                  <li className="nav-item">
                    <NavLink className={classeLink} to="/meus-pedidos">
                      <Icone nome="sacola" /> Meus pedidos
                    </NavLink>
                  </li>
                </>
              )}

              {ehAdministrador && (
                <>
                  <li className="nav-item">
                    <NavLink className={classeLink} to="/admin/jogos">
                      <Icone nome="engrenagem" /> Jogos
                    </NavLink>
                  </li>
                  <li className="nav-item">
                    <NavLink className={classeLink} to="/admin/plataformas">
                      <Icone nome="engrenagem" /> Plataformas
                    </NavLink>
                  </li>
                </>
              )}
            </ul>

            <div className="d-flex flex-column flex-lg-row align-items-lg-center gap-2 mt-2 mt-lg-0">
              {carregando ? (
                <span className="texto-suave small">Verificando sessão...</span>
              ) : estaAutenticado ? (
                <>
                  <span className="texto-suave small d-inline-flex align-items-center gap-2">
                    <Icone nome="usuario" /> Olá, <strong className="text-body">{usuario.nome}</strong>
                    {ehAdministrador && <span className="badge badge-estado info">Admin</span>}
                  </span>
                  <button className="btn btn-outline-secondary btn-sm btn-icone" onClick={handleSair}>
                    <Icone nome="sair" /> Sair
                  </button>
                </>
              ) : (
                <>
                  <Link to="/cadastro" className="btn btn-outline-secondary btn-sm">Criar conta</Link>
                  <Link to="/login" className="btn btn-primary btn-sm btn-icone">
                    <Icone nome="entrar" /> Entrar
                  </Link>
                </>
              )}
            </div>
          </div>
        </div>
      </nav>

      <main id="conteudo" className="flex-grow-1 py-4 py-md-5" tabIndex={-1}>
        <Outlet />
      </main>

      <footer className="rodape-retro py-4 mt-auto">
        <div className="container d-flex flex-column flex-md-row justify-content-between align-items-center gap-2 text-center">
          <span className="fonte-pixel small">RETRO<span className="text-primary">GAMES</span></span>
          <small>Clássicos de todas as gerações · Projeto Integrador 2026</small>
          <small className="piscar fonte-pixel" aria-hidden="true">INSERT COIN</small>
        </div>
      </footer>
    </div>
  );
}
