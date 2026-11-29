// Mostra no máximo 5 números de página em volta da atual, para caber no celular
function paginasVisiveis(pagina, totalPaginas) {
  const inicio = Math.max(1, Math.min(pagina - 2, totalPaginas - 4));
  const fim = Math.min(totalPaginas, inicio + 4);
  return Array.from({ length: fim - inicio + 1 }, (_, i) => inicio + i);
}

export default function Paginacao({ pagina, totalPaginas, aoMudar }) {
  if (totalPaginas <= 1) return null;

  const paginas = paginasVisiveis(pagina, totalPaginas);

  return (
    <nav className="mt-4" aria-label="Paginação do catálogo">
      <ul className="pagination justify-content-center">
        <li className={`page-item ${pagina === 1 ? 'disabled' : ''}`}>
          <button className="page-link" onClick={() => aoMudar(pagina - 1)} disabled={pagina === 1} aria-label="Página anterior">
            ‹
          </button>
        </li>

        {paginas.map((p) => (
          <li key={p} className={`page-item ${p === pagina ? 'active' : ''}`}>
            <button className="page-link" onClick={() => aoMudar(p)} aria-current={p === pagina ? 'page' : undefined}>
              {p}
            </button>
          </li>
        ))}

        <li className={`page-item ${pagina === totalPaginas ? 'disabled' : ''}`}>
          <button className="page-link" onClick={() => aoMudar(pagina + 1)} disabled={pagina === totalPaginas} aria-label="Próxima página">
            ›
          </button>
        </li>
      </ul>
      <p className="text-center small texto-suave mb-0">Página {pagina} de {totalPaginas}</p>
    </nav>
  );
}
