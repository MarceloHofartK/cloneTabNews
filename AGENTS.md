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

Este repositório é um **clone do TabNews** (https://www.tabnews.com.br), criado por Filipe Deschamps, desenvolvido com apoio de IA.

## O que é o TabNews

Fontes: FAQ oficial (https://www.tabnews.com.br/faq) e README do repositório oficial (https://github.com/filipedeschamps/tabnews.com.br).

- Um site focado na comunidade de tecnologia, onde os usuários publicam conteúdos e comentários para debater e compartilhar conhecimento.
- Proposta: **conteúdos de valor concreto para quem trabalha com tecnologia**. Valem notícias, artigos, tutoriais, recomendações, sugestões de softwares e ferramentas e perguntas bem formuladas, sempre sobre tecnologia.
- Publicações com foco exclusivamente comercial são proibidas. Republicar um conteúdo mal avaliado para ganhar atenção é tratado como manipulação das avaliações e pode levar a banimento.
- O código original é aberto. Use-o como referência, mas escreva o código deste clone do zero, sem copiar trechos.

## Conceitos do domínio

- **Tudo é conteúdo**: publicações e comentários são tratados como conteúdo.
- **TabCoins e TabCash**: os usuários avaliam conteúdos de outros usuários de forma positiva ou negativa.
  - TabCoins medem a reputação.
  - TabCash é ganho ao avaliar e é usado em publicações patrocinadas.

  As regras exatas (custos e recompensas) mudam com o tempo. Consulte o FAQ oficial em vez de supor valores.
- **Feeds**:
  - **Relevantes** (página inicial): ordena levando em conta quão recente é a publicação, as avaliações positivas e o engajamento nos comentários.
  - **Recentes**: lista cronológica, com feed RSS.
  - Publicações patrocinadas aparecem no topo dos dois feeds.

## Arquitetura do projeto original (apenas referência)

Isto descreve o TabNews original. Não é uma decisão já tomada para este clone.

- Node.js. Docker Compose sobe os serviços locais: banco de dados e um servidor de e-mail de desenvolvimento.
- Banco PostgreSQL, com migrations feitas com `node-pg-migrate` em `infra/migrations` (dependências `pg` e `node-pg-migrate` no `package.json` original).
- API com endpoint de status em `/api/v1/status`.
- Pastas principais: `errors`, `infra`, `interface`, `models`, `pages`, `queries`, `tests`.

## Regras de segurança para este clone

- **Segredos**: credenciais e chaves ficam só em variáveis de ambiente. Nunca coloque segredos fixos no código e nunca faça commit de `.env` com valores reais. Contas de exemplo do ambiente de desenvolvimento não podem existir em produção.
- **Banco de dados**: use sempre queries parametrizadas e nunca concatene entrada do usuário em consultas.
- **XSS**: todo conteúdo enviado por usuários precisa ser sanitizado antes de ser renderizado.
- **Senhas**: guardadas com um hash forte e lento (por exemplo bcrypt ou argon2), nunca em texto puro.
- **Sessões**: usam um token aleatório em um cookie `HttpOnly`, `Secure` e `SameSite`, com expiração.
- **Autorização**: verificada no servidor em toda rota, incluindo a posse do recurso, para impedir que alguém acesse ou altere o recurso de outro usuário trocando o ID (IDOR).
- **Erros**: o usuário recebe mensagens genéricas, sem stack trace nem detalhes da infraestrutura.
- **Cabeçalhos de segurança**: mantenha os de `next.config.js` (CSP, HSTS, X-Frame-Options etc.).
