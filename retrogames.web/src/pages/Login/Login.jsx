import { useState } from 'react';
import { useNavigate, useSearchParams, Link } from 'react-router-dom';
import { useAutenticacao } from '../../hooks/useAutenticacao';
import { useToast } from '../../hooks/useToast';
import { obterMensagemErro } from '../../api/erros';
import CampoSenha from '../../components/CampoSenha';
import Icone from '../../components/Icone';

// Só aceita caminhos internos no ?voltarPara= (evita redirecionar para outro site)
function destinoSeguro(valor) {
  return valor && valor.startsWith('/') && !valor.startsWith('//') ? valor : '/';
}

export default function Login() {
  const { entrar } = useAutenticacao();
  const toast = useToast();
  const navigate = useNavigate();
  const [searchParams] = useSearchParams();
  const voltarPara = destinoSeguro(searchParams.get('voltarPara'));

  const [email, setEmail] = useState('');
  const [senha, setSenha] = useState('');
  const [erro, setErro] = useState('');
  const [enviando, setEnviando] = useState(false);

  const handleSubmit = async (e) => {
    e.preventDefault();
    setErro('');

    if (!email.trim() || !senha) {
      setErro('Informe o e-mail e a senha.');
      return;
    }

    setEnviando(true);
    try {
      const usuario = await entrar(email.trim(), senha);
      toast.sucesso(`Bem-vindo de volta, ${usuario?.nome ?? 'jogador'}!`);
      navigate(voltarPara, { replace: true });
    } catch (falha) {
      setErro(obterMensagemErro(falha));
    } finally {
      setEnviando(false);
    }
  };

  return (
    <div className="container">
      <div className="painel painel-auth p-4 p-md-5">
        <div className="text-center mb-4">
          <Icone nome="controle" tamanho={44} className="text-primary mb-3" />
          <h1 className="titulo-pagina">PLAYER 1</h1>
          <p className="subtitulo-pagina">Entre na sua conta</p>
        </div>

        {erro && <div className="alert alert-danger py-2" role="alert">{erro}</div>}

        <form onSubmit={handleSubmit} noValidate>
          <div className="mb-3">
            <label htmlFor="login-email" className="form-label">E-mail</label>
            <input
              id="login-email"
              type="email"
              className="form-control"
              value={email}
              onChange={(e) => setEmail(e.target.value)}
              autoComplete="email"
              autoFocus
            />
          </div>
          <div className="mb-4">
            <label htmlFor="login-senha" className="form-label">Senha</label>
            <CampoSenha id="login-senha" valor={senha} aoMudar={setSenha} />
          </div>
          <button type="submit" className="btn btn-primary w-100 btn-lg" disabled={enviando}>
            {enviando ? 'Entrando...' : 'Entrar'}
          </button>
        </form>

        <p className="mt-4 mb-0 text-center small texto-suave">
          Ainda não tem conta? <Link to={`/cadastro${voltarPara !== '/' ? `?voltarPara=${encodeURIComponent(voltarPara)}` : ''}`}>Cadastre-se</Link>
        </p>
      </div>
    </div>
  );
}
