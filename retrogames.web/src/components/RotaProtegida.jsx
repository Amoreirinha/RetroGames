import { Navigate, Outlet, useLocation } from 'react-router-dom';
import { useAutenticacao } from '../hooks/useAutenticacao';
import { Carregando } from './MensagensEstado';

export default function RotaProtegida({ somenteAdministrador = false }) {
  const { carregando, estaAutenticado, ehAdministrador } = useAutenticacao();
  const location = useLocation();

  // Enquanto o React não sabe quem é o usuário, mostra uma mensagem de espera
  if (carregando) {
    return <Carregando mensagem="Verificando sessão..." />;
  }

  // Se não estiver logado, vai para o login, guardando para onde queria ir (?voltarPara=...)
  if (!estaAutenticado) {
    return <Navigate to={`/login?voltarPara=${encodeURIComponent(location.pathname)}`} replace />;
  }

  // Se a rota exige administrador e o usuário não é admin, volta para o catálogo
  if (somenteAdministrador && !ehAdministrador) {
    return <Navigate to="/" replace />;
  }

  return <Outlet />;
}
