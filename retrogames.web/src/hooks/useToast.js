import { useContext } from 'react';
import { ToastContext } from '../contexts/toastContext';

// Uso: const toast = useToast(); toast.sucesso('Jogo salvo!');
export function useToast() {
  return useContext(ToastContext);
}
