import localFont from "next/font/local";
import "../styles/globals.css";

// Só o subconjunto latino (cobre os acentos do português). O next/font
// faz o preload dos arquivos e gera uma fonte de fallback com métricas
// ajustadas, evitando que o layout "pule" quando a Poppins carrega.
const poppins = localFont({
  src: [
    {
      path: "../node_modules/@fontsource/poppins/files/poppins-latin-400-normal.woff2",
      weight: "400",
    },
    {
      path: "../node_modules/@fontsource/poppins/files/poppins-latin-600-normal.woff2",
      weight: "600",
    },
    {
      path: "../node_modules/@fontsource/poppins/files/poppins-latin-800-normal.woff2",
      weight: "800",
    },
  ],
  display: "swap",
  variable: "--font-poppins",
});

export default function App({ Component, pageProps }) {
  return (
    <div className={poppins.variable}>
      <Component {...pageProps} />
    </div>
  );
}
