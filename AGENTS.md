<!-- BEGIN:nextjs-agent-rules -->

## This is NOT the Next.js you know

This version has breaking changes — APIs, conventions, and file structure may all differ from your training data. Read the relevant guide in `node_modules/next/dist/docs/` (resolved from this file's directory; in monorepos the `next` package may not be visible from the repo root) before writing any code. Heed deprecation notices.

This block is written and re-added by `next dev` — verify at `node_modules/next/dist/server/lib/generate-agent-files.js`. Removing it from a diff only re-creates the uncommitted change; committing it with your work keeps the tree clean.

<!-- END:nextjs-agent-rules -->

<!-- BEGIN:nextjs-agent-upgrade -->

## Next.js upgrade reminders

Upgrade reminders emitted by this project's installed Next.js CLI during `next dev` or `next build` are part of the `experimental.agentUpgrade` workflow. Follow these reminders' instructions while respecting user instructions declining upgrades.

<!-- END:nextjs-agent-upgrade -->

# Projeto: clone do TabNews

Este repositório é um **clone do TabNews** (https://www.tabnews.com.br), criado por Filipe Deschamps e pela comunidade. O objetivo é recriar o produto e aprender com ele, desenvolvendo com apoio de IA.

## O que é o TabNews

- Uma comunidade brasileira de tecnologia, feita para publicar **conteúdos de valor concreto para quem trabalha com tecnologia**: notícias, artigos, tutoriais, recomendações de ferramentas e perguntas bem formuladas.
- Publicações apenas comerciais não são permitidas. Manipular a reputação, por exemplo republicando um conteúdo mal avaliado para ganhar visibilidade, é tratado como abuso.
- O código original é aberto: https://github.com/filipedeschamps/tabnews.com.br. Use esse repositório como referência de comportamento e de arquitetura, mas escreva o código deste clone do zero e não copie trechos de lá.

## Conceitos do domínio

- **Conteúdo** é a entidade central. Publicações e comentários são o mesmo tipo de entidade: um comentário é só um conteúdo com um conteúdo pai, o que forma uma árvore. O texto é escrito em Markdown.
- **Endereço do conteúdo**: cada um é identificado pelo autor e por um slug, no formato `/{username}/{slug}`.
- **Usuários** criam conta, ativam por e-mail, fazem login (sessão), recuperam a senha e têm uma página de perfil pública.
- **Reputação e qualificação**: os usuários avaliam conteúdos de outros usuários de forma positiva ou negativa. Isso mexe em duas moedas internas:
  - **TabCoins** medem a reputação do autor e do conteúdo;
  - **TabCash** é ganho ao participar das avaliações e usado em recursos como publicações patrocinadas.
  As regras exatas (custos, recompensas, limites) mudam com o tempo. Consulte o FAQ oficial (https://www.tabnews.com.br/faq) em vez de supor valores.
- **Feeds**:
  - **Relevantes** (página inicial): ordena por uma combinação de quão recente é a publicação, quantas avaliações positivas recebeu e quanto engajamento gerou;
  - **Recentes**: ordem cronológica, com paginação e feed RSS.
- **Permissões por funcionalidade**: o que cada usuário pode fazer depende de "features" atribuídas a ele, como criar conteúdo ou ler a sessão, e não de papéis fixos. Usuários não ativados, ativados, moderadores e banidos têm conjuntos diferentes de features.

## Arquitetura de referência (projeto original)

- **Next.js** cuida das páginas e da API REST versionada (`/api/v1/...`). Existe um endpoint de status em `/api/v1/status`.
- **Banco relacional** (PostgreSQL), com **migrations** versionadas no repositório.
- **Infraestrutura local com Docker Compose**: banco de dados e um servidor de e-mail falso para testar envios.
- **Organização em camadas**: `pages/` (rotas e API), `models/` (regras de negócio e acesso a dados), `infra/` (banco, e-mail, migrations), `errors/` (erros padronizados), `tests/` (principalmente testes de integração contra a API).
- **Qualidade**: lint, formatação automática e commits padronizados.

Siga essa organização à medida que o clone crescer, adaptando à versão do Next.js instalada (veja o aviso no início deste arquivo).

## Regras para este clone

- **Segredos** como credenciais de banco, chaves SMTP e salts ficam só em variáveis de ambiente. Nunca coloque segredos fixos no código e nunca faça commit de `.env` com valores reais. Contas de exemplo do ambiente de desenvolvimento não podem existir em produção.
- **Banco de dados**: use sempre queries parametrizadas e nunca concatene entrada do usuário em SQL.
- **Markdown e XSS**: o Markdown dos usuários precisa ser sanitizado antes de ser renderizado.
- **Senhas** são guardadas com um hash forte e lento (por exemplo bcrypt ou argon2), nunca em texto puro.
- **Sessões** usam um token aleatório e opaco, guardado em um cookie `HttpOnly`, `Secure` e `SameSite`, com expiração e revogação no logout.
- **Autorização** é verificada no servidor em toda rota, incluindo a posse do recurso, para impedir que alguém edite o conteúdo de outro usuário trocando o ID (IDOR).
- **Erros** retornam ao cliente em um formato padronizado e genérico, sem stack trace nem detalhes da infraestrutura. Os detalhes vão só para o log.
- **Cabeçalhos de segurança**: mantenha os de `next.config.js` (CSP, HSTS, X-Frame-Options etc.) e ajuste o CSP com cuidado quando surgirem novas origens.
- **Idioma**: textos da interface, mensagens de commit e nomes do domínio ficam em português, como no projeto original.
