// Ícones em pixel art (grade 16x16), desenhados para o RetroGames.
// Uso: <Icone nome="carrinho" tamanho={20} />  — herdam a cor do texto (currentColor).
const desenhos = {
  controle: 'M3 5h10v1h1v5h-1v1H9v-1H7v1H3v-1H2V6h1zm1 2v1h1v1h1V8h1V7H6V6H5v1zm6 0v1h1V7zm2 1v1h1V8z',
  carrinho: 'M1 2h3v1h1v1h10v1h-1v3h-1v1H6v1h8v1H5v-1H4V5H3V3H1zm4 11h2v2H5zm6 0h2v2h-2z',
  sacola: 'M5 3h1V2h4v1h1v2h3v10H2V5h3zm1 2h4V3H6zM4 7v6h8V7z',
  usuario: 'M6 2h4v1h1v4h-1v1H6V7H5V3h1zm-2 8h8v1h1v3H3v-3h1z',
  sair: 'M2 2h7v3H8V3H3v10h5v-2h1v3H2zm8 3h1v1h1v1h2v2h-2v1h-1v1h-1V9H6V7h4z',
  entrar: 'M7 2h7v12H7v-3h1v2h5V3H8v2H7zM5 5h1v1h1v1h2v2H7v1H6v1H5V9H2V7h3z',
  lixeira: 'M6 1h4v1h4v2H2V2h4zM3 5h10v9h-1v1H4v-1H3zm2 2v6h1V7zm2.5 0v6h1V7zM10 7v6h1V7z',
  lapis: 'M11 1h2v1h1v1h1v2h-1v1h-1V5h-1V4h-1V3h-1V2h1zM9 4h1v1h1v1h1v1h-1v1h-1v1H9v1H8v1H7v1H6v1H5v1H2v-3h1v-1h1V9h1V8h1V7h1V6h1V5h1z',
  mais: 'M7 2h2v5h5v2H9v5H7V9H2V7h5z',
  menos: 'M2 7h12v2H2z',
  voltar: 'M6 3h2v1H7v1H6v1H5v1h9v2H5v1h1v1h1v1h1v1H6v-1H5v-1H4v-1H3V9H2V7h1V6h1V5h1V4h1z',
  check: 'M12 3h2v2h-1v1h-1v1h-1v1h-1v1H9v1H8v1H7v1H6v-1H5v-1H4V9H3V8H2V7h2v1h1v1h1v1h1V9h1V8h1V7h1V6h1V5h1z',
  alerta: 'M7 1h2v2h1v2h1v2h1v2h1v2h1v3H1v-3h1V9h1V7h1V5h1V3h1zm0 4v5h2V5zm0 6v2h2v-2z',
  info: 'M5 1h6v1h2v2h1v8h-1v2h-2v1H5v-1H3v-2H2V4h1V2h2zm2 3v2h2V4zm0 3v5h2V7z',
  fechar: 'M3 2h2v1h1v1h1v1h2V4h1V3h1V2h2v2h-1v1h-1v1h-1v1H9v2h1v1h1v1h1v1h1v2h-2v-1h-1v-1H9v-1H7v1H6v1H5v1H3v-2h1v-1h1v-1h1V9h1V7H6V6H5V5H4V4H3z',
  pacote: 'M4 1h8v1h1v1h1v12H2V3h1V2h1zm0 3v2h8V4zm-1 3v7h10V7zm3 1h4v2H6z',
  olho: 'M5 4h6v1h2v1h1v1h1v2h-1v1h-1v1h-2v1H5v-1H3v-1H2V9H1V7h1V6h1V5h2zm2 2v1H6v2h1v1h2V9h1V7H9V6z',
  olhoFechado: 'M1 3h1v1h1v1h2V4h6v1h2v1h1v1h1v2h-1v1h-1v1h1v1h1v1h-1v1h-1v-1h-1v-1h-1v-1h-1v1H5v-1H3v-1H2V9H1V7h1V6h1V5H2V4H1zm5 4v2h1v1h2V9H8V8H7V7z',
  busca: 'M5 1h4v1h1v1h1v1h1v4h-1v1h-1v1h1v1h1v1h1v1h1v1h1v1h-2v-1h-1v-1h-1v-1h-1v-1H9v1H5V9H4V8H3V4h1V3h1V2h0zm0 2v1H4v4h1v1h4V8h1V4H9V3z',
  estrela: 'M7 1h2v1h-2zM7 2h2v1h-2zM6 3h4v1h-4zM6 4h4v1h-4zM1 5h14v1h-14zM2 6h12v1h-12zM3 7h10v1h-10zM4 8h8v1h-8zM4 9h8v1h-8zM3 10h10v1h-10zM3 11h4v1h-4zM9 11h4v1h-4zM2 12h4v1h-4zM10 12h4v1h-4zM2 13h3v1h-3zM11 13h3v1h-3z',
  moeda: 'M5 1h6v1h2v2h1v8h-1v2h-2v1H5v-1H3v-2H2V4h1V2h2zm1 3v8h1V4zm3 0v8h1V4z',
  engrenagem: 'M7 1h2v2h2V2h1v1h1v1h-1v2h2v2h-2v2h1v1h-1v1h-1v-1H9v2H7v-2H5v1H4v-1H3v-1h1V9H2V7h2V5H3V4h1V3h1v1h2zm0 5v1H6v2h1v1h2V9h1V7H9V6z',
  menu: 'M2 3h12v2H2zm0 4h12v2H2zm0 4h12v2H2z',
};

export default function Icone({ nome, tamanho = 18, className = '', titulo }) {
  const caminho = desenhos[nome];
  if (!caminho) return null;

  return (
    <svg
      width={tamanho}
      height={tamanho}
      viewBox="0 0 16 16"
      fill="currentColor"
      shapeRendering="crispEdges"
      className={className}
      aria-hidden={titulo ? undefined : true}
      role={titulo ? 'img' : undefined}
      focusable="false"
    >
      {titulo && <title>{titulo}</title>}
      <path d={caminho} fillRule="evenodd" />
    </svg>
  );
}
