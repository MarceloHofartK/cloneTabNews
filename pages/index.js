import Head from "next/head";
import { useEffect, useRef, useState } from "react";
import Jogador from "../components/Jogador";

const TITULOS = [
  { numero: 3, rotulo: "Libertadores", detalhe: "1983 · 1995 · 2017" },
  { numero: 1, rotulo: "Mundial de Clubes", detalhe: "1983, gols de Renato" },
  { numero: 5, rotulo: "Copas do Brasil", detalhe: "1989 · 1994 · 1997 · 2001 · 2016" },
  { numero: 2, rotulo: "Brasileirões", detalhe: "1981 · 1996" },
];

const LINHA_DO_TEMPO = [
  { ano: "1903", texto: "Fundação do Grêmio Foot-Ball Porto Alegrense, em 15 de setembro." },
  { ano: "1983", texto: "Renato Gaúcho marca os dois gols contra o Hamburgo e o Grêmio vira campeão do mundo." },
  { ano: "1995", texto: "Bicampeonato da Libertadores sob o comando de Felipão." },
  { ano: "2012", texto: "Inauguração da Arena do Grêmio, a nova casa tricolor." },
  { ano: "2017", texto: "Agora como técnico, Renato leva o Grêmio ao tri da América." },
];

// Revela o elemento quando ele entra na tela.
function useRevelar() {
  const ref = useRef(null);
  const [visivel, setVisivel] = useState(false);
  useEffect(() => {
    const el = ref.current;
    if (!el) return;
    const obs = new IntersectionObserver(
      ([entrada]) => {
        if (entrada.isIntersecting) {
          setVisivel(true);
          obs.disconnect();
        }
      },
      { threshold: 0.25 }
    );
    obs.observe(el);
    return () => obs.disconnect();
  }, []);
  return [ref, visivel];
}

function Contador({ alvo, ativo }) {
  const [valor, setValor] = useState(0);
  useEffect(() => {
    if (!ativo) return;
    let frame;
    const inicio = performance.now();
    const passo = (agora) => {
      const t = Math.min((agora - inicio) / 1200, 1);
      setValor(Math.round(alvo * t));
      if (t < 1) frame = requestAnimationFrame(passo);
    };
    frame = requestAnimationFrame(passo);
    return () => cancelAnimationFrame(frame);
  }, [alvo, ativo]);
  return <span className="contador">{valor}</span>;
}

function Revelar({ children, className = "", atraso = 0 }) {
  const [ref, visivel] = useRevelar();
  return (
    <div
      ref={ref}
      className={`revelar ${visivel ? "visivel" : ""} ${className}`}
      style={{ transitionDelay: `${atraso}ms` }}
    >
      {children}
    </div>
  );
}

export default function Home() {
  const [scroll, setScroll] = useState(0); // 0..1 do progresso total da página
  const [scrollY, setScrollY] = useState(0);
  const [fotoOk, setFotoOk] = useState(true);
  const refFoto = useRef(null);
  const [refTitulos, titulosVisiveis] = useRevelar();

  // Se a foto falhou antes do React carregar, o onError não dispara: checa aqui.
  useEffect(() => {
    const img = refFoto.current;
    if (img && img.complete && img.naturalWidth === 0) setFotoOk(false);
  }, []);

  useEffect(() => {
    let ticking = false;
    const atualizar = () => {
      const max = document.documentElement.scrollHeight - window.innerHeight;
      setScrollY(window.scrollY);
      setScroll(max > 0 ? window.scrollY / max : 0);
      ticking = false;
    };
    const onScroll = () => {
      if (!ticking) {
        ticking = true;
        requestAnimationFrame(atualizar);
      }
    };
    atualizar();
    window.addEventListener("scroll", onScroll, { passive: true });
    window.addEventListener("resize", onScroll);
    return () => {
      window.removeEventListener("scroll", onScroll);
      window.removeEventListener("resize", onScroll);
    };
  }, []);

  // Efeitos do herói: a foto sobe, gira e encolhe; o texto some aos poucos.
  const progressoHeroi = Math.min(scrollY / 600, 1);
  const estiloFoto = {
    transform: `translateY(${scrollY * -0.25}px) scale(${1 - progressoHeroi * 0.25}) rotate(${progressoHeroi * -6}deg)`,
    opacity: 1 - progressoHeroi * 0.6,
  };
  const estiloTexto = {
    transform: `translateY(${scrollY * 0.15}px)`,
    opacity: 1 - progressoHeroi,
  };

  return (
    <>
      <Head>
        <title>Grêmio · Imortal Tricolor</title>
        <meta name="description" content="Uma homenagem ao Grêmio e a Renato Gaúcho." />
        <meta name="viewport" content="width=device-width, initial-scale=1" />
      </Head>

      <div className="barra-progresso" style={{ transform: `scaleX(${scroll})` }} />
      <div className="listras-fundo" style={{ backgroundPositionX: `${scrollY * 0.5}px` }} />

      <main>
        <section className="heroi">
          <div className="foto" style={estiloFoto}>
            {fotoOk ? (
              // eslint-disable-next-line @next/next/no-img-element
              <img
                ref={refFoto}
                src="/renato.jpg"
                alt="Renato Gaúcho vestindo a camisa do Grêmio"
                onError={() => setFotoOk(false)}
              />
            ) : (
              <Jogador />
            )}
          </div>
          <div className="heroi-texto" style={estiloTexto}>
            <h1>Grêmio</h1>
            <p className="subtitulo">Imortal Tricolor</p>
            <p className="dica">role para baixo ↓</p>
          </div>
        </section>

        <section className="texto-central">
          <Revelar>
            <h2>Raça, garra e tradição</h2>
          </Revelar>
          <Revelar atraso={150}>
            <p>
              Fundado em 15 de setembro de 1903, em Porto Alegre, o Grêmio Foot-Ball Porto Alegrense é
              um dos clubes mais vitoriosos do Brasil. Com o azul, o preto e o branco no peito, o
              Tricolor Gaúcho conquistou a América três vezes e o mundo em 1983 — numa noite em
              Tóquio em que Renato Gaúcho, camisa 7, marcou os dois gols da vitória sobre o Hamburgo.
            </p>
          </Revelar>
          <Revelar atraso={300}>
            <p>
              Décadas depois, Renato voltou como técnico e levou o clube ao tricampeonato da
              Libertadores em 2017, tornando-se o primeiro brasileiro a vencer a competição como
              jogador e como treinador. Ídolo dentro e fora de campo, ele virou estátua na Arena e
              símbolo da raça gremista.
            </p>
          </Revelar>
        </section>

        <section className="titulos" ref={refTitulos}>
          {TITULOS.map((t, i) => (
            <div
              key={t.rotulo}
              className={`cartao ${titulosVisiveis ? "visivel" : ""}`}
              style={{ transitionDelay: `${i * 120}ms` }}
            >
              <Contador alvo={t.numero} ativo={titulosVisiveis} />
              <h3>{t.rotulo}</h3>
              <small>{t.detalhe}</small>
            </div>
          ))}
        </section>

        <section className="linha-do-tempo">
          <h2>Linha do tempo</h2>
          {LINHA_DO_TEMPO.map((item, i) => (
            <Revelar key={item.ano} className={i % 2 === 0 ? "esq" : "dir"}>
              <span className="ano">{item.ano}</span>
              <p>{item.texto}</p>
            </Revelar>
          ))}
        </section>

        <footer>
          <Revelar>
            <p className="grito">⚽ Eu sou tricolor! ⚽</p>
          </Revelar>
        </footer>
      </main>
    </>
  );
}
