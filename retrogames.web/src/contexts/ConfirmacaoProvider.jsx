import { useCallback, useEffect, useRef, useState } from 'react';
import { ConfirmacaoContext } from './confirmacaoContext';

// Heurística de Nielsen "prevenção de erros": ações destrutivas pedem confirmação
// em um modal claro, com o botão perigoso destacado e "Cancelar" como saída fácil.
export function ConfirmacaoProvider({ children }) {
  const [pedido, setPedido] = useState(null);
  const resolverRef = useRef(null);
  const botaoCancelarRef = useRef(null);

  const confirmar = useCallback((opcoes) => {
    return new Promise((resolve) => {
      resolverRef.current = resolve;
      setPedido({
        titulo: opcoes.titulo ?? 'Tem certeza?',
        mensagem: opcoes.mensagem ?? '',
        textoConfirmar: opcoes.textoConfirmar ?? 'Confirmar',
        textoCancelar: opcoes.textoCancelar ?? 'Cancelar',
        perigo: opcoes.perigo ?? false,
      });
    });
  }, []);

  const responder = useCallback((resposta) => {
    resolverRef.current?.(resposta);
    resolverRef.current = null;
    setPedido(null);
  }, []);

  // Esc cancela; o foco começa em "Cancelar" (a opção segura)
  useEffect(() => {
    if (!pedido) return undefined;
    botaoCancelarRef.current?.focus();
    const aoTeclar = (e) => { if (e.key === 'Escape') responder(false); };
    window.addEventListener('keydown', aoTeclar);
    return () => window.removeEventListener('keydown', aoTeclar);
  }, [pedido, responder]);

  return (
    <ConfirmacaoContext.Provider value={confirmar}>
      {children}
      {pedido && (
        <div className="fundo-modal" onClick={() => responder(false)}>
          <div
            className={`caixa-modal ${pedido.perigo ? 'perigo' : ''}`}
            role="alertdialog"
            aria-modal="true"
            aria-labelledby="titulo-confirmacao"
            aria-describedby="mensagem-confirmacao"
            onClick={(e) => e.stopPropagation()}
          >
            <h2 id="titulo-confirmacao">{pedido.titulo}</h2>
            <p id="mensagem-confirmacao">{pedido.mensagem}</p>
            <div className="d-flex flex-column-reverse flex-sm-row justify-content-end gap-2">
              <button ref={botaoCancelarRef} type="button" className="btn btn-outline-secondary" onClick={() => responder(false)}>
                {pedido.textoCancelar}
              </button>
              <button type="button" className={`btn ${pedido.perigo ? 'btn-danger' : 'btn-primary'}`} onClick={() => responder(true)}>
                {pedido.textoConfirmar}
              </button>
            </div>
          </div>
        </div>
      )}
    </ConfirmacaoContext.Provider>
  );
}
