import { useContext } from 'react';
import { ConfirmacaoContext } from '../contexts/confirmacaoContext';

// Uso:
//   const confirmar = useConfirmacao();
//   if (!(await confirmar({ titulo: 'Excluir?', mensagem: '...', perigo: true }))) return;
export function useConfirmacao() {
  return useContext(ConfirmacaoContext);
}
