# Apolo

Aplicativo web para **compartilhar localização em tempo real** entre dois aparelhos, direto no navegador. Sem cadastro e sem instalar nada.

## Como funciona

Cada aparelho escolhe um papel:

- **Ser acompanhado**: o aparelho lê o GPS e mostra um código de 6 caracteres.
- **Acompanhar**: o outro aparelho digita o código e vê no mapa onde o primeiro está.

A posição viaja **de aparelho para aparelho** (WebRTC, peer-to-peer). O servidor só ajuda os dois a se encontrarem no começo da conexão. Por isso, os dois aparelhos precisam estar com o Apolo aberto durante o acompanhamento.

### Botão de pânico

Qualquer aparelho pode enviar um pedido de ajuda com a posição atual para os **últimos 3 aparelhos** que o acompanharam. O ponto fica guardado no banco por até **12 horas** (ou até ser recebido) e depois é apagado. Os aparelhos que acompanham precisam estar com o Apolo aberto para receber o aviso.

## Tecnologias

| Área | O que é usado |
| --- | --- |
| Framework | [TanStack Start](https://tanstack.com/start) + React 19 + TypeScript |
| Estilo | Tailwind CSS v4, ícones [lucide](https://lucide.dev) |
| Mapa | [Leaflet](https://leafletjs.com) com tiles do OpenStreetMap/CARTO |
| Tempo real | WebRTC (malha peer-to-peer) com sinalização em `/api/rtc` |
| Banco de dados | Postgres: [Neon](https://neon.tech) em produção (`DATABASE_URL`) e [PGlite](https://pglite.dev) local |
| Validação | Zod |
| Deploy | Vercel (Nitro) |

## Rodando localmente

Requisitos: Node 22.

```bash
npm install
npm run dev
```

O app sobe em `http://localhost:8080`. Sem `DATABASE_URL`, o banco roda em memória com PGlite e aplica as migrations sozinho.

> O GPS do navegador só funciona em `https` ou em `localhost`. Para testar os dois papéis, abra o app em duas abas ou em dois aparelhos.

### Scripts

| Comando | O que faz |
| --- | --- |
| `npm run dev` | Servidor de desenvolvimento na porta 8080 |
| `npm run build` | Build de produção e aplicação das migrations (se houver `DATABASE_URL`) |
| `npm run preview` | Serve o build gerado |
| `npm run typecheck` | Checagem de tipos com `tsc` |
| `npm run lint` | ESLint |
| `npm run format` | Prettier |
| `npm test` | Testes dos scripts e das bibliotecas internas |

## Estrutura

```
src/
  components/     Telas do app (apolo-app, panic, track-map)
  lib/
    apolo.ts      Códigos de sala, tipos e formato das posições
    multiplayer/  Conexão WebRTC e sinalização
    panic*.ts     Cliente e servidor do botão de pânico
    db.ts         Conexão com Neon ou PGlite
  routes/         Páginas e rotas de API (/api/rtc, /api/panic)
migrations/       Schema do banco (tabela panic_alerts)
scripts/          Build, migrations, preview e testes de infraestrutura
server/           Middleware da plataforma
public/           Ícones e imagem de compartilhamento
```

## Deploy

O deploy é feito na Vercel. Defina a variável `DATABASE_URL` (Postgres/Neon) nas configurações do projeto. O comando `npm run build` aplica as migrations pendentes a cada deploy.

### TURN (recomendado)

Sem TURN, a ligação entre aparelhos falha em muitas redes (4G, Wi‑Fi com isolamento de clientes). Cadastre um provedor TURN (Metered, Xirsys, Twilio etc.) e, na Vercel, adicione:

| Variável | Exemplo |
| --- | --- |
| `VITE_TURN_URL` | `turn:seu.host:80,turns:seu.host:443` |
| `VITE_TURN_USERNAME` | usuário do provedor |
| `VITE_TURN_CREDENTIAL` | senha do provedor |

Opcional: `VITE_STUN_URLS` (lista separada por vírgula). Depois do cadastro, faça **Redeploy**.

Login e contas de usuário **estão desligados** (`VITE_AUTH_ENABLED=false` em `.grok/app-env.json`). O schema de autenticação existe em `migrations/auth/`, mas não é aplicado.

## Privacidade

- Não há contas nem rastreamento: a pessoa só compartilha a posição com quem tem o código.
- A posição em tempo real não passa pelo servidor depois que a conexão é estabelecida.
- Apenas os pedidos de pânico são guardados no banco, por até 12 horas. Esses dados não têm proteção por conta, então quem souber o identificador de um aparelho de destino pode consultá-los.
