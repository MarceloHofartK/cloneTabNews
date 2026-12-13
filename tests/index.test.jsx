import { render, screen, waitFor } from "@testing-library/react";
import userEvent from "@testing-library/user-event";
import { beforeEach, describe, expect, test, vi } from "vitest";

// O confete real usa <canvas>; aqui basta saber se foi montado.
vi.mock("next/dynamic", () => ({
  default: () =>
    function ConfettiStub({ onComplete }) {
      return (
        <button type="button" onClick={onComplete}>
          confete
        </button>
      );
    },
}));

// O next/head depende do contexto do Next; aqui só repassa os filhos.
vi.mock("next/head", () => ({
  default: ({ children }) => <>{children}</>,
}));

function mockMatchMedia(reducedMotion) {
  vi.stubGlobal(
    "matchMedia",
    vi.fn().mockReturnValue({
      matches: reducedMotion,
      addEventListener: vi.fn(),
      removeEventListener: vi.fn(),
    }),
  );
}

// Módulo novo a cada teste: o cache do getServerSideProps é estado do módulo.
async function loadPage() {
  vi.resetModules();
  return import("../pages/index.js");
}

function apiResponse(totalRows, { ok = true } = {}) {
  const headers = new Headers();
  if (totalRows !== undefined) {
    headers.set("x-pagination-total-rows", totalRows);
  }
  return new Response("[]", { status: ok ? 200 : 500, headers });
}

describe("Página inicial", () => {
  beforeEach(() => {
    mockMatchMedia(true);
  });

  test("mostra o título, o texto e o rodapé corretos", async () => {
    const { default: Home } = await loadPage();
    render(<Home totalPosts={null} />);

    // O React 19 move <title> e <meta> para o <head> do documento.
    expect(document.title).toBe("TabNews | Em construção");
    expect(
      document.head.querySelector('meta[name="description"]'),
    ).toHaveAttribute(
      "content",
      "Clone do TabNews em construção, reconstruído com apoio de IA.",
    );
    expect(screen.getByRole("heading", { level: 1 })).toHaveTextContent(
      "Estamos reconstruindo o projeto utilizando IA.",
    );
    expect(screen.getByText("Em construção")).toBeInTheDocument();
    expect(screen.getByText("v0 · em obras")).toBeInTheDocument();
    expect(
      screen.getByText(
        "Projeto de estudo inspirado no TabNews, sem vínculo oficial.",
      ),
    ).toBeInTheDocument();
  });

  test("o link para o TabNews oficial é seguro", async () => {
    const { default: Home } = await loadPage();
    render(<Home totalPosts={null} />);

    const link = screen.getByRole("link", {
      name: /Ir para o TabNews oficial/,
    });
    expect(link).toHaveAttribute("href", "https://www.tabnews.com.br");
    expect(link).toHaveAttribute("target", "_blank");
    expect(link).toHaveAttribute("rel", "noopener noreferrer");
  });

  test("formata o total de publicações no padrão pt-BR", async () => {
    const { default: Home } = await loadPage();
    render(<Home totalPosts={1234567} />);

    expect(screen.getByText("1.234.567")).toBeInTheDocument();
    expect(
      screen.getByText("publicações já feitas no TabNews oficial"),
    ).toBeInTheDocument();
  });

  test("mostra o zero quando não há publicações", async () => {
    const { default: Home } = await loadPage();
    render(<Home totalPosts={0} />);

    expect(screen.getByText("0")).toBeInTheDocument();
  });

  test("mostra mensagem genérica quando o total não está disponível", async () => {
    const { default: Home } = await loadPage();
    render(<Home totalPosts={null} />);

    expect(
      screen.getByText(
        "Não foi possível carregar o número de publicações agora.",
      ),
    ).toBeInTheDocument();
    expect(
      screen.queryByText("publicações já feitas no TabNews oficial"),
    ).not.toBeInTheDocument();
  });

  test("exibe a fonte dos dados", async () => {
    const { default: Home } = await loadPage();
    render(<Home totalPosts={10} />);

    expect(
      screen.getByText("fonte: API pública do TabNews"),
    ).toBeInTheDocument();
  });

  test("mostra o confete e o remove ao terminar", async () => {
    mockMatchMedia(false);
    const { default: Home } = await loadPage();
    render(<Home totalPosts={null} />);

    const confetti = await screen.findByText("confete");
    await userEvent.click(confetti);

    await waitFor(() =>
      expect(screen.queryByText("confete")).not.toBeInTheDocument(),
    );
  });

  test("não mostra o confete com prefers-reduced-motion", async () => {
    mockMatchMedia(true);
    const { default: Home } = await loadPage();
    render(<Home totalPosts={null} />);

    expect(screen.queryByText("confete")).not.toBeInTheDocument();
  });
});

describe("getServerSideProps", () => {
  test("lê o total do cabeçalho da API do TabNews", async () => {
    const fetchMock = vi
      .spyOn(globalThis, "fetch")
      .mockResolvedValue(apiResponse("4321"));
    const { getServerSideProps } = await loadPage();

    expect(await getServerSideProps()).toEqual({ props: { totalPosts: 4321 } });
    expect(fetchMock).toHaveBeenCalledTimes(1);
    expect(fetchMock.mock.calls[0][0]).toBe(
      "https://www.tabnews.com.br/api/v1/contents?page=1&per_page=1&strategy=new",
    );
  });

  test("reaproveita o cache em chamadas seguidas", async () => {
    const fetchMock = vi
      .spyOn(globalThis, "fetch")
      .mockResolvedValue(apiResponse("10"));
    const { getServerSideProps } = await loadPage();

    await getServerSideProps();
    const second = await getServerSideProps();

    expect(second.props.totalPosts).toBe(10);
    expect(fetchMock).toHaveBeenCalledTimes(1);
  });

  test.each([
    ["resposta com erro HTTP", () => apiResponse("5", { ok: false })],
    ["cabeçalho ausente", () => apiResponse(undefined)],
    ["cabeçalho não numérico", () => apiResponse("abc")],
    ["cabeçalho negativo", () => apiResponse("-3")],
  ])("devolve null com %s", async (_nome, makeResponse) => {
    vi.spyOn(globalThis, "fetch").mockResolvedValue(makeResponse());
    const { getServerSideProps } = await loadPage();

    expect(await getServerSideProps()).toEqual({ props: { totalPosts: null } });
  });

  test("devolve null quando a API falha, sem propagar o erro", async () => {
    vi.spyOn(globalThis, "fetch").mockRejectedValue(new Error("rede caiu"));
    const { getServerSideProps } = await loadPage();

    expect(await getServerSideProps()).toEqual({ props: { totalPosts: null } });
  });
});
