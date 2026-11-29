export default function SeletorQuantidade({ valor, minimo = 1, maximo, aoMudar, rotulo = 'Quantidade' }) {
  return (
    <div className="seletor-quantidade" role="group" aria-label={rotulo}>
      <button type="button" onClick={() => aoMudar(valor - 1)} disabled={valor <= minimo} aria-label="Diminuir quantidade">
        −
      </button>
      <output aria-live="polite">{valor}</output>
      <button type="button" onClick={() => aoMudar(valor + 1)} disabled={valor >= maximo} aria-label="Aumentar quantidade">
        +
      </button>
    </div>
  );
}
