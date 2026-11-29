import { useState } from 'react';
import { Link, useNavigate, useSearchParams } from 'react-router-dom';
import { useAutenticacao } from '../../hooks/useAutenticacao';
import { useToast } from '../../hooks/useToast';
import { obterMensagemErro, obterErrosDosCampos } from '../../api/erros';
import CampoSenha from '../../components/CampoSenha';
import Icone from '../../components/Icone';

const SENHA_MINIMA = 6;

function destinoSeguro(valor) {
  return valor && valor.startsWith('/') && !valor.startsWith('//') ? valor : '/';
}

// C01 - Cadastro de cliente
export default function Cadastro() {
  const { cadastrar } = useAutenticacao();
  const toast = useToast();
  const navigate = useNavigate();
  const [searchParams] = useSearchParams();
  const voltarPara = destinoSeguro(searchParams.get('voltarPara'));

  const [nome, setNome] = useState('');
  const [email, setEmail] = useState('');
  const [senha, setSenha] = useState('');
  const [confirmacaoSenha, setConfirmacaoSenha] = useState('');

  const [erroGeral, setErroGeral] = useState('');
  const [errosCampos, setErrosCampos] = useState({});
  const [enviando, setEnviando] = useState(false);

  // Validação no navegador só para dar retorno rápido; a API valida de novo
  const validar = () => {
    const erros = {};
    if (!nome.trim()) erros.nome = ['Informe o seu nome.'];
    if (!email.trim()) erros.email = ['Informe o e-mail.'];
    else if (!/^\S+@\S+\.\S+$/.test(email.trim())) erros.email = ['E-mail em formato inválido.'];
    if (senha.length < SENHA_MINIMA) erros.senha = [`A senha deve ter no mínimo ${SENHA_MINIMA} caracteres.`];
    if (confirmacaoSenha !== senha) erros.confirmacaoSenha = ['As senhas não conferem.'];
    return erros;
  };

  const handleSubmit = async (e) => {
    e.preventDefault();
    setErroGeral('');

    const errosLocais = validar();
    setErrosCampos(errosLocais);
    if (Object.keys(errosLocais).length > 0) return;

    setEnviando(true);
    try {
      await cadastrar(nome.trim(), email.trim(), senha);
      toast.sucesso(`Conta criada! Bem-vindo, ${nome.trim()}.`);
      navigate(voltarPara, { replace: true });
    } catch (falha) {
      setErrosCampos(obterErrosDosCampos(falha));
      setErroGeral(obterMensagemErro(falha));
    } finally {
      setEnviando(false);
    }
  };

  return (
    <div className="container">
      <div className="painel painel-auth p-4 p-md-5">
        <div className="text-center mb-4">
          <Icone nome="estrela" tamanho={44} className="text-warning mb-3" />
          <h1 className="titulo-pagina">NEW PLAYER</h1>
          <p className="subtitulo-pagina">Crie sua conta para comprar</p>
        </div>

        {erroGeral && <div className="alert alert-danger py-2" role="alert">{erroGeral}</div>}

        <form onSubmit={handleSubmit} noValidate>
          <div className="mb-3">
            <label htmlFor="cadastro-nome" className="form-label">Nome</label>
            <input
              id="cadastro-nome"
              type="text"
              className={`form-control ${errosCampos.nome ? 'is-invalid' : ''}`}
              value={nome}
              onChange={(e) => setNome(e.target.value)}
              autoComplete="name"
              maxLength={100}
              autoFocus
            />
            {errosCampos.nome && <div className="invalid-feedback">{errosCampos.nome[0]}</div>}
          </div>

          <div className="mb-3">
            <label htmlFor="cadastro-email" className="form-label">E-mail</label>
            <input
              id="cadastro-email"
              type="email"
              className={`form-control ${errosCampos.email ? 'is-invalid' : ''}`}
              value={email}
              onChange={(e) => setEmail(e.target.value)}
              autoComplete="email"
            />
            {errosCampos.email && <div className="invalid-feedback">{errosCampos.email[0]}</div>}
          </div>

          <div className="mb-3">
            <label htmlFor="cadastro-senha" className="form-label">Senha</label>
            <CampoSenha
              id="cadastro-senha"
              valor={senha}
              aoMudar={setSenha}
              invalido={!!errosCampos.senha}
              autoComplete="new-password"
              descricaoId="dica-senha"
            />
            {errosCampos.senha
              ? <div className="invalid-feedback d-block">{errosCampos.senha[0]}</div>
              : <div id="dica-senha" className="form-text">Mínimo de {SENHA_MINIMA} caracteres.</div>}
          </div>

          <div className="mb-4">
            <label htmlFor="cadastro-confirmacao" className="form-label">Confirme a senha</label>
            <CampoSenha
              id="cadastro-confirmacao"
              valor={confirmacaoSenha}
              aoMudar={setConfirmacaoSenha}
              invalido={!!errosCampos.confirmacaoSenha}
              autoComplete="new-password"
            />
            {errosCampos.confirmacaoSenha && <div className="invalid-feedback d-block">{errosCampos.confirmacaoSenha[0]}</div>}
          </div>

          <button type="submit" className="btn btn-primary w-100 btn-lg" disabled={enviando}>
            {enviando ? 'Criando conta...' : 'Criar conta'}
          </button>
        </form>

        <p className="mt-4 mb-0 text-center small texto-suave">
          Já tem uma conta? <Link to="/login">Entrar</Link>
        </p>
      </div>
    </div>
  );
}
