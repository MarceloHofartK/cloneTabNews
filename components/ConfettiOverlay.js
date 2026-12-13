import { useEffect, useState } from "react";
import Confetti from "react-confetti";

const CONFETTI_DURATION_MS = 6000;
// Tons da paleta "Branco + cobalto"; sem branco, que sumiria no fundo.
const CONFETTI_COLORS = ["#0b5cad", "#094a8c", "#4f8fd6", "#9cc3ec", "#102a43"];

// Componente isolado: o estado do tamanho da janela e o listener de resize
// só existem enquanto o confete está na tela, sem re-renderizar a página.
export default function ConfettiOverlay({ onComplete }) {
  const [size, setSize] = useState(null);
  const [raining, setRaining] = useState(true);

  useEffect(() => {
    let frame = 0;
    const update = () => {
      cancelAnimationFrame(frame);
      frame = requestAnimationFrame(() =>
        setSize({ width: window.innerWidth, height: window.innerHeight }),
      );
    };
    update();
    window.addEventListener("resize", update, { passive: true });
    const timer = setTimeout(() => setRaining(false), CONFETTI_DURATION_MS);

    return () => {
      cancelAnimationFrame(frame);
      clearTimeout(timer);
      window.removeEventListener("resize", update);
    };
  }, []);

  if (!size) return null;

  return (
    <Confetti
      width={size.width}
      height={size.height}
      recycle={raining}
      numberOfPieces={250}
      colors={CONFETTI_COLORS}
      style={{ position: "fixed", zIndex: 10, pointerEvents: "none" }}
      onConfettiComplete={onComplete}
    />
  );
}
