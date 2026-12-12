import { useEffect, useState } from "react";
import Head from "next/head";
import dynamic from "next/dynamic";

// O confete usa <canvas> e o tamanho da janela, então só roda no navegador.
const Confetti = dynamic(() => import("react-confetti"), { ssr: false });

const TABNEWS_URL = "https://www.tabnews.com.br";
const CONFETTI_DURATION_MS = 6000;
const CONFETTI_COLORS = ["#6bff50", "#4ee640", "#5310c7", "#8a5cf6", "#f8f7ff"];

const CACHE_TTL_MS = 60_000;
let cachedCount = { value: null, expiresAt: 0 };

// Busca no servidor, para o navegador não falar direto com a API externa
// (o CSP mantém connect-src restrito a 'self').
async function fetchTotalPosts() {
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

  return totalPosts;
}

// Renderizada a cada requisição: o nonce do CSP (proxy.js) muda a cada vez.
// A contagem fica em cache por 1 minuto para não sobrecarregar a API.
export async function getServerSideProps() {
  if (Date.now() >= cachedCount.expiresAt) {
    const value = await fetchTotalPosts();
    // Em caso de falha, mantém o último valor bom e tenta de novo na
    // próxima requisição.
    cachedCount =
      value === null
        ? { value: cachedCount.value, expiresAt: 0 }
        : { value, expiresAt: Date.now() + CACHE_TTL_MS };
  }

  return { props: { totalPosts: cachedCount.value } };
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
          colors={CONFETTI_COLORS}
          style={{ position: "fixed", zIndex: 10 }}
          onConfettiComplete={() => setShowConfetti(false)}
        />
      )}

      <div className="page">
        <header className="topbar">
          <span className="brand">
            TabNews<span className="brand__dot">.</span>
            <small>clone</small>
          </span>
          <span className="topbar__status">v0 · em obras</span>
        </header>

        <main className="hero">
          <div className="hero__text">
            <p className="eyebrow">Em construção</p>

            <h1 className="hero__title">
              Estamos reconstruindo o projeto utilizando{" "}
              <mark>IA</mark>.
            </h1>

            <p className="hero__lead">
              Este clone do TabNews está sendo escrito do zero, peça por
              peça, com apoio de Inteligência Artificial. Enquanto a obra
              não termina, a conversa continua no site oficial.
            </p>

            <a
              className="button"
              href={TABNEWS_URL}
              target="_blank"
              rel="noopener noreferrer"
            >
              Ir para o TabNews oficial
              <span aria-hidden="true">↗</span>
            </a>
          </div>

          <aside className="stat" aria-live="polite">
            {totalPosts !== null ? (
              <>
                <span className="stat__value">
                  {totalPosts.toLocaleString("pt-BR")}
                </span>
                <span className="stat__label">
                  publicações já feitas no TabNews oficial
                </span>
              </>
            ) : (
              <span className="stat__label">
                Não foi possível carregar o número de publicações agora.
              </span>
            )}
            <span className="stat__source">
              fonte: API pública do TabNews
            </span>
          </aside>
        </main>

        <div className="tape" aria-hidden="true" />

        <footer className="footer">
          Projeto de estudo inspirado no TabNews, sem vínculo oficial.
        </footer>
      </div>
    </>
  );
}
