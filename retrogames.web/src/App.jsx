import { Routes, Route } from 'react-router-dom';
import Layout from './components/Layout';
import RotaProtegida from './components/RotaProtegida';
import Catalogo from './pages/Catalogo/Catalogo';
import DetalheJogo from './pages/Catalogo/DetalheJogo';
import NaoEncontrada from './pages/NaoEncontrada';
import Login from './pages/Login/Login';
import Jogos from './pages/Administracao/Jogos';
import Plataforma from './pages/Auxiliares/Plataforma';
import FormularioJogo from './pages/Administracao/FormularioJogo';
import Cadastro from './pages/Cadastro/Cadastro';
import Carrinho from './pages/Carrinho/Carrinho';
import MeusPedidos from './pages/Pedidos/MeusPedidos';

function App() {
  return (
    <Routes>
      <Route path="/" element={<Layout />}>
        {/* Público */}
        <Route index element={<Catalogo />} />
        <Route path="jogos/:id" element={<DetalheJogo />} />
        <Route path="login" element={<Login />} />
        <Route path="cadastro" element={<Cadastro />} />

        {/* Cliente logado (Módulo de Compras) */}
        <Route element={<RotaProtegida />}>
          <Route path="carrinho" element={<Carrinho />} />
          <Route path="meus-pedidos" element={<MeusPedidos />} />
        </Route>

        {/* Somente Administrador */}
        <Route element={<RotaProtegida somenteAdministrador={true} />}>
          <Route path="admin/jogos" element={<Jogos />} />
          <Route path="admin/jogos/novo" element={<FormularioJogo />} />
          <Route path="admin/jogos/:id/editar" element={<FormularioJogo />} />
          <Route path="admin/plataformas" element={<Plataforma />} />
        </Route>

        <Route path="*" element={<NaoEncontrada />} />
      </Route>
    </Routes>
  );
}

export default App;
