// Ilustração genérica de um jogador com a camisa tricolor (azul, preto e branco).
// Usada como fallback enquanto a foto real não é adicionada em /public/renato.jpg.
export default function Jogador() {
  return (
    <svg viewBox="0 0 300 380" role="img" aria-label="Ilustração de jogador com a camisa tricolor do Grêmio">
      <defs>
        <pattern id="listras" width="60" height="10" patternUnits="userSpaceOnUse">
          <rect width="20" height="10" fill="#0d80bf" />
          <rect x="20" width="20" height="10" fill="#111" />
          <rect x="40" width="20" height="10" fill="#0d80bf" />
          <rect x="38" width="4" height="10" fill="#fff" />
          <rect x="18" width="4" height="10" fill="#fff" />
        </pattern>
      </defs>
      {/* cabeça */}
      <circle cx="150" cy="80" r="48" fill="#e0a77c" />
      <path d="M102 72 q8 -50 48 -50 q40 0 48 50 q-20 -22 -48 -22 q-28 0 -48 22z" fill="#2b1a10" />
      <circle cx="133" cy="82" r="4" fill="#222" />
      <circle cx="167" cy="82" r="4" fill="#222" />
      <path d="M135 103 q15 10 30 0" stroke="#222" strokeWidth="3" fill="none" strokeLinecap="round" />
      {/* pescoço */}
      <rect x="135" y="120" width="30" height="22" fill="#d39467" />
      {/* camisa */}
      <path
        d="M60 160 l55 -22 q35 18 70 0 l55 22 l25 85 l-45 12 l-10 -45 l0 168 l-120 0 l0 -168 l-10 45 l-45 -12z"
        fill="url(#listras)"
        stroke="#111"
        strokeWidth="3"
      />
      <path d="M115 138 q35 24 70 0" stroke="#fff" strokeWidth="6" fill="none" />
      <text x="150" y="250" textAnchor="middle" fontSize="64" fontWeight="900" fill="#fff" stroke="#111" strokeWidth="3">
        7
      </text>
    </svg>
  );
}
