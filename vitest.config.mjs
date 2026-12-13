import { transformWithOxc } from "vite";
import { defineConfig } from "vitest/config";

// Os componentes do Next ficam em arquivos .js com JSX; este plugin
// os compila como JSX antes das demais etapas do Vite.
const jsxInJsFiles = {
  name: "jsx-in-js-files",
  enforce: "pre",
  async transform(code, id) {
    if (!/\/(pages|components)\/.*\.js$/.test(id)) return null;
    return transformWithOxc(code, id, {
      lang: "jsx",
      jsx: { runtime: "automatic" },
    });
  },
};

export default defineConfig({
  plugins: [jsxInJsFiles],
  test: {
    environment: "jsdom",
    setupFiles: ["./tests/setup.js"],
    include: ["tests/**/*.test.{js,jsx}"],
    restoreMocks: true,
  },
});
