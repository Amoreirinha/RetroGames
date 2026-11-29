import { Link } from 'react-router-dom';
import Icone from './Icone';

export function Carregando({ mensagem = 'Carregando...' }) {
  return (
    <div className="text-center my-5" role="status" aria-live="polite">
      <div className="carregando-pixel" aria-hidden="true"><span></span><span></span><span></span></div>
      <p className="fonte-pixel small texto-suave mb-0">{mensagem}</p>
    </div>
  );
}

export function MensagemErro({ mensagem, onTentarNovamente }) {
  return (
    <div className="estado-tela estado-erro my-4" role="alert">
      <div className="estado-icone"><Icone nome="alerta" tamanho={44} /></div>
      <h2>Algo deu errado</h2>
      <p className="mb-3">{mensagem}</p>
      {onTentarNovamente && (
        <button className="btn btn-outline-danger" onClick={onTentarNovamente}>
          Tentar novamente
        </button>
      )}
    </div>
  );
}

// Estado vazio com caminho de saída (heurística: "controle e liberdade do usuário")
export function EstadoVazio({ titulo = 'Nada por aqui', mensagem = 'Nenhum item encontrado.', icone = 'pacote', acao }) {
  return (
    <div className="estado-tela my-4">
      <div className="estado-icone"><Icone nome={icone} tamanho={44} /></div>
      <h2>{titulo}</h2>
      <p className={acao ? 'mb-3' : 'mb-0'}>{mensagem}</p>
      {acao && (acao.para ? (
        <Link to={acao.para} className="btn btn-primary">{acao.texto}</Link>
      ) : (
        <button type="button" className="btn btn-primary" onClick={acao.aoClicar}>{acao.texto}</button>
      ))}
    </div>
  );
}
