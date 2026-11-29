// "Capa" gerada a partir do nome: a API não tem imagens de jogos,
// então cada jogo ganha um cartucho colorido com as iniciais.
function matizDoTexto(texto = '') {
  let soma = 0;
  for (const letra of texto) soma = (soma * 31 + letra.charCodeAt(0)) % 360;
  return soma;
}

function iniciais(nome = '') {
  const palavras = nome.replace(/[^\p{L}\p{N}\s]/gu, '').split(/\s+/).filter(Boolean);
  return (palavras.slice(0, 2).map((p) => p[0]).join('') || '?').toUpperCase();
}

export default function CapaJogo({ nome, nomePlataforma, grande = false, children }) {
  const matiz = matizDoTexto(nomePlataforma || nome);
  const estilo = {
    backgroundImage: [
      `linear-gradient(135deg, hsl(${matiz} 70% 38%), hsl(${(matiz + 40) % 360} 75% 22%))`,
      'linear-gradient(rgba(255,255,255,0.05) 1px, transparent 1px)',
      'linear-gradient(90deg, rgba(255,255,255,0.05) 1px, transparent 1px)',
    ].join(', '),
  };

  return (
    <div className={`capa-jogo ${grande ? 'capa-grande' : ''}`} style={estilo} aria-hidden="true">
      <span className="capa-iniciais">{iniciais(nome)}</span>
      <span>{nomePlataforma}</span>
      {children}
    </div>
  );
}
