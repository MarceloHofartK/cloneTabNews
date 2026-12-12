import { useEffect, useState } from "react";
import Head from "next/head";
import dynamic from "next/dynamic";

// O confete usa <canvas> e o tamanho da janela, então só roda no navegador.
const Confetti = dynamic(() => import("react-confetti"), { ssr: false });

const TABNEWS_URL = "https://www.tabnews.com.br";
const CONFETTI_DURATION_MS = 6000;

// Busca no servidor, para o navegador não falar direto com a API externa
// (o CSP mantém connect-src restrito a 'self').
export async function getStaticProps() {
  let totalPosts = null;

  try {
    const response = await fetch(
      `${TABNEWS_URL}/api/v1/contents?page=1&per_page=1&strategy=new`,
      { signal: AbortSignal.timeout(5000) },
    );

    if (response.ok) {
      const total = Number.parseInt(
        response.headers.get("x-pagination-total-rows"),
        10,
      );
      if (Number.isSafeInteger(total) && total >= 0) totalPosts = total;
    }
  } catch {
    // Falha na API externa: a página mostra uma mensagem genérica.
    totalPosts = null;
  }

  // Regera a página no máximo uma vez por minuto.
  return { props: { totalPosts }, revalidate: 60 };
}

function useWindowSize() {
  const [size, setSize] = useState({ width: 0, height: 0 });

  useEffect(() => {
    const update = () =>
      setSize({ width: window.innerWidth, height: window.innerHeight });
    update();
    window.addEventListener("resize", update);
    return () => window.removeEventListener("resize", update);
  }, []);

  return size;
}

export default function Home({ totalPosts }) {
  const { width, height } = useWindowSize();
  const [raining, setRaining] = useState(true);
  const [showConfetti, setShowConfetti] = useState(false);

  useEffect(() => {
    const reducedMotion = window.matchMedia(
      "(prefers-reduced-motion: reduce)",
    ).matches;
    if (reducedMotion) return;

    setShowConfetti(true);
    const timer = setTimeout(() => setRaining(false), CONFETTI_DURATION_MS);
    return () => clearTimeout(timer);
  }, []);

  return (
    <>
      <Head>
        <title>TabNews | Em construção</title>
        <meta name="viewport" content="width=device-width, initial-scale=1" />
        <meta
          name="description"
          content="Clone do TabNews em construção, reconstruído com apoio de IA."
        />
      </Head>

      {showConfetti && width > 0 && (
        <Confetti
          width={width}
          height={height}
          recycle={raining}
          numberOfPieces={250}
          onConfettiComplete={() => setShowConfetti(false)}
        />
      )}

      <main className="construction">
        <span className="construction__icon" aria-hidden="true">
          🚧
        </span>
        <h1>Em construção</h1>
        <p className="construction__lead">
          Estamos reconstruindo o projeto do zero utilizando Inteligência
          Artificial.
        </p>

        <section className="construction__stats" aria-live="polite">
          {totalPosts !== null ? (
            <>
              <strong>{totalPosts.toLocaleString("pt-BR")}</strong>
              <span>publicações no TabNews oficial</span>
            </>
          ) : (
            <span>
              Não foi possível carregar o número de publicações agora.
            </span>
          )}
        </section>

        <a
          className="construction__link"
          href={TABNEWS_URL}
          target="_blank"
          rel="noopener noreferrer"
        >
          Visitar o TabNews oficial →
        </a>
      </main>
    </>
  );
}
