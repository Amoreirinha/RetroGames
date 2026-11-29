import { useState, useEffect } from 'react';
import { AutenticacaoContext } from './autenticacaoContext';
import { autenticacaoApi } from '../api/servicos';
import { limparCarrinho } from '../lib/carrinho';

export function AutenticacaoProvider({ children }) {
  const [usuario, setUsuario] = useState(null);
  const [carregando, setCarregando] = useState(true);

  // Função que busca o usuário na API (a sessão está no cookie HttpOnly)
  const buscarUsuario = async () => {
    try {
      const dados = await autenticacaoApi.usuarioAtual();
      setUsuario(dados);
    } catch {
      setUsuario(null); // 401 significa visitante
    } finally {
      setCarregando(false);
    }
  };

  // Roda ao abrir o site e escuta o evento de sessão expirada
  useEffect(() => {
    buscarUsuario();

    const aoExpirarSessao = () => setUsuario(null);
    window.addEventListener('sessao:expirada', aoExpirarSessao);

    return () => {
      window.removeEventListener('sessao:expirada', aoExpirarSessao);
    };
  }, []);

  const entrar = async (email, senha) => {
    const dados = await autenticacaoApi.entrar(email, senha);
    setUsuario(dados);
    return dados;
  };

  // C01: o back-end já devolve o cookie de sessão no cadastro, então o cliente entra logado
  const cadastrar = async (nome, email, senha) => {
    const dados = await autenticacaoApi.cadastrar(nome, email, senha);
    setUsuario(dados);
    return dados;
  };

  const sair = async () => {
    await autenticacaoApi.sair();
    limparCarrinho(); // o próximo usuário deste navegador não herda o carrinho
    setUsuario(null);
  };

  return (
    <AutenticacaoContext.Provider value={{
      usuario,
      carregando,
      estaAutenticado: !!usuario,
      ehAdministrador: usuario?.idPerfil === 1, // 1 = Administrador (PerfilIds.Administrador)
      entrar,
      cadastrar,
      sair
    }}>
      {children}
    </AutenticacaoContext.Provider>
  );
}
