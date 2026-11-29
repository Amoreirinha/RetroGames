import { useCallback, useMemo, useRef, useState } from 'react';
import { ToastContext } from './toastContext';
import Icone from '../components/Icone';

const TITULOS = { sucesso: 'Tudo certo!', erro: 'Ops!', info: 'Atenção' };
const ICONES = { sucesso: 'check', erro: 'alerta', info: 'info' };
const DURACAO_MS = { sucesso: 3500, erro: 6000, info: 4500 };

// Heurística de Nielsen "visibilidade do status do sistema":
// toda ação importante responde com uma mensagem curta, sem travar a tela como o alert().
export function ToastProvider({ children }) {
  const [toasts, setToasts] = useState([]);
  const proximoId = useRef(1);

  const fechar = useCallback((id) => {
    setToasts((atuais) => atuais.filter((t) => t.id !== id));
  }, []);

  const mostrar = useCallback((tipo, mensagem, opcoes = {}) => {
    const id = proximoId.current++;
    const toast = { id, tipo, mensagem, titulo: opcoes.titulo ?? TITULOS[tipo], acao: opcoes.acao };
    setToasts((atuais) => [...atuais.slice(-3), toast]); // no máximo 4 na tela
    setTimeout(() => fechar(id), opcoes.duracao ?? DURACAO_MS[tipo]);
  }, [fechar]);

  const valor = useMemo(() => ({
    sucesso: (mensagem, opcoes) => mostrar('sucesso', mensagem, opcoes),
    erro: (mensagem, opcoes) => mostrar('erro', mensagem, opcoes),
    info: (mensagem, opcoes) => mostrar('info', mensagem, opcoes),
  }), [mostrar]);

  return (
    <ToastContext.Provider value={valor}>
      {children}
      <div className="area-toasts" aria-live="polite" aria-atomic="false">
        {toasts.map((t) => (
          <div key={t.id} className={`toast-retro ${t.tipo}`} role={t.tipo === 'erro' ? 'alert' : 'status'}>
            <span className="toast-icone"><Icone nome={ICONES[t.tipo]} tamanho={20} /></span>
            <div className="toast-corpo">
              <div className="toast-titulo">{t.titulo}</div>
              <div className="toast-mensagem">{t.mensagem}</div>
              {t.acao && (
                <button
                  type="button"
                  className="btn btn-sm btn-outline-primary mt-2"
                  onClick={() => { t.acao.aoClicar(); fechar(t.id); }}
                >
                  {t.acao.texto}
                </button>
              )}
            </div>
            <button type="button" className="toast-fechar" onClick={() => fechar(t.id)} aria-label="Fechar mensagem">
              ×
            </button>
          </div>
        ))}
      </div>
    </ToastContext.Provider>
  );
}
