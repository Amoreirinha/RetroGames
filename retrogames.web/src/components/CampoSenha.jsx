import { useState } from 'react';
import Icone from './Icone';

export default function CampoSenha({ id, valor, aoMudar, invalido, autoComplete = 'current-password', descricaoId }) {
  const [visivel, setVisivel] = useState(false);

  return (
    <div className="campo-senha">
      <input
        id={id}
        type={visivel ? 'text' : 'password'}
        className={`form-control ${invalido ? 'is-invalid' : ''}`}
        value={valor}
        onChange={(e) => aoMudar(e.target.value)}
        autoComplete={autoComplete}
        aria-invalid={invalido || undefined}
        aria-describedby={descricaoId}
      />
      <button
        type="button"
        className="btn-ver-senha"
        onClick={() => setVisivel((v) => !v)}
        aria-label={visivel ? 'Ocultar senha' : 'Mostrar senha'}
        aria-pressed={visivel}
      >
        <Icone nome={visivel ? 'olhoFechado' : 'olho'} />
      </button>
    </div>
  );
}
