import { useState, useSyncExternalStore } from "react";
import Head from "next/head";
import dynamic from "next/dynamic";

// O confete usa <canvas> e o tamanho da janela, então só roda no navegador.
// O chunk só é baixado quando o confete for de fato exibido.
const ConfettiOverlay = dynamic(() => import("../components/ConfettiOverlay"), {
  ssr: false,
});

const TABNEWS_URL = "https://www.tabnews.com.br";

const CACHE_TTL_MS = 60_000;
// Depois de uma falha, espera um pouco antes de tentar a API de novo.
const RETRY_AFTER_FAILURE_MS = 15_000;
// A primeira busca (sem nenhum valor em cache) segura a resposta só por
// pouco tempo; depois disso a página sai sem o número.
const FIRST_FETCH_BUDGET_MS = 1500;
const API_TIMEOUT_MS = 5000;

const cache = { value: null, expiresAt: 0, inFlight: null };

// Busca no servidor, para o navegador não falar direto com a API externa
// (o CSP mantém connect-src restrito a 'self').
async function fetchTotalPosts() {
  try {
    const response = await fetch(
      `${TABNEWS_URL}/api/v1/contents?page=1&per_page=1&strategy=new`,
      { signal: AbortSignal.timeout(API_TIMEOUT_MS) },
    );
    if (!response.ok) return null;

    // Só o cabeçalho interessa: descarta o corpo para liberar a conexão.
    await response.body?.cancel();

    const total = Number.parseInt(
      response.headers.get("x-pagination-total-rows"),
      10,
    );
    return Number.isSafeInteger(total) && total >= 0 ? total : null;
  } catch {
    // Falha na API externa: a página mostra uma mensagem genérica.
    return null;
  }
}

// Atualiza o cache, compartilhando uma única busca entre requisições
// simultâneas.
function refreshTotalPosts() {
  if (!cache.inFlight) {
    cache.inFlight = fetchTotalPosts()
      .then((value) => {
        if (value === null) {
          // Mantém o último valor bom e só tenta de novo mais tarde.
          cache.expiresAt = Date.now() + RETRY_AFTER_FAILURE_MS;
        } else {
          cache.value = value;
          cache.expiresAt = Date.now() + CACHE_TTL_MS;
        }
      })
      .finally(() => {
        cache.inFlight = null;
      });
  }
  return cache.inFlight;
}

// Renderizada a cada requisição: o nonce do CSP (proxy.js) muda a cada vez.
// Stale-while-revalidate: com um valor em cache, responde na hora e atualiza
// em segundo plano; a API externa nunca atrasa a página por mais que
// FIRST_FETCH_BUDGET_MS.
export async function getServerSideProps() {
  if (Date.now() >= cache.expiresAt) {
    const refresh = refreshTotalPosts();
    if (cache.value === null) {
      await Promise.race([
        refresh,
        new Promise((resolve) => setTimeout(resolve, FIRST_FETCH_BUDGET_MS)),
      ]);
    }
  }

  return { props: { totalPosts: cache.value } };
}

const REDUCED_MOTION_QUERY = "(prefers-reduced-motion: reduce)";

function subscribeToReducedMotion(onChange) {
  const media = window.matchMedia(REDUCED_MOTION_QUERY);
  media.addEventListener("change", onChange);
  return () => media.removeEventListener("change", onChange);
}

export default function Home({ totalPosts }) {
  const [confettiDone, setConfettiDone] = useState(false);
  // No servidor (e na hidratação) assume "movimento reduzido", então o
  // confete só aparece no navegador, sem divergência de HTML.
  const reducedMotion = useSyncExternalStore(
    subscribeToReducedMotion,
    () => window.matchMedia(REDUCED_MOTION_QUERY).matches,
    () => true,
  );
  const showConfetti = !reducedMotion && !confettiDone;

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

      {showConfetti && (
        <ConfettiOverlay onComplete={() => setConfettiDone(true)} />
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
              Estamos reconstruindo o projeto utilizando <mark>IA</mark>.
            </h1>

            <p className="hero__lead">
              Este clone do TabNews está sendo escrito do zero, peça por peça,
              com apoio de Inteligência Artificial. Enquanto a obra não termina,
              a conversa continua no site oficial.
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
            <span className="stat__source">fonte: API pública do TabNews</span>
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
