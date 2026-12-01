# Allocash

Aplicativo web para dividir um valor em reservas percentuais. Você informa um capital, define reservas com nome e percentual, e o app calcula o valor de cada uma. Conjuntos de reservas podem ser salvos e reaplicados sobre qualquer capital.

Interface mobile-first, em dark mode, empacotável como app Android via Capacitor.

## Funcionalidades

- **Capital e reservas** — informe um valor em reais e distribua-o em reservas percentuais; o valor de cada reserva é calculado automaticamente.
- **Conjuntos reutilizáveis** — salve uma configuração de reservas com nome e reaplique-a depois sobre outro capital.
- **Reordenação por arraste** — os conjuntos salvos são reordenáveis por drag and drop.
- **Seções colapsáveis** — conjuntos e reservas podem ser recolhidos para liberar espaço em tela.
- **Persistência local** — os conjuntos ficam no `localStorage` do navegador, sob a chave `budget.reserveSets`.

## Stack

| Camada | Tecnologias |
|---|---|
| UI | React 18, TypeScript, Vite, Tailwind CSS, shadcn/ui (Radix) |
| Estado e dados | React Hook Form, Zod, TanStack Query |
| Roteamento | React Router 6 |
| Mobile | Capacitor 7 (Android) |
| Testes | Vitest, Testing Library, Playwright |

## Como rodar

Requisitos: Node 18+ e npm.

```bash
npm install
npm run dev
```

A aplicação sobe em `http://localhost:8080`.

### Variáveis de ambiente

Copie `.env.example` para `.env`:

```bash
cp .env.example .env
```

As chaves `VITE_SUPABASE_URL` e `VITE_SUPABASE_ANON_KEY` estão previstas para a integração com Supabase, ainda não implementada — o app funciona sem elas, usando `localStorage`.

## Scripts

| Comando | Ação |
|---|---|
| `npm run dev` | Servidor de desenvolvimento |
| `npm run build` | Build de produção em `dist/` |
| `npm run preview` | Pré-visualiza o build |
| `npm run lint` | ESLint |
| `npm run test` | Testes unitários (Vitest) |
| `npx playwright test` | Testes E2E (pasta `e2e/`) |

## Android

O projeto é empacotado com Capacitor (`appId: com.Allocash.app`):

```bash
npm run build
npx cap sync android
npx cap open android
```

## Estrutura

```
src/
├── pages/
│   ├── Index.tsx       # tela principal: capital, reservas e conjuntos
│   ├── Signup.tsx
│   └── NotFound.tsx
├── components/
│   ├── ReserveCard.tsx   # card de uma reserva
│   ├── ReserveModal.tsx  # criação e edição de reserva
│   ├── SetNameModal.tsx  # nomear um conjunto
│   ├── NavLink.tsx
│   └── ui/               # componentes shadcn/ui
└── hooks/
```

### Modelo de dados

```ts
interface Reserve {
  id: string;
  name: string;
  percentage: number;
}

interface ReserveSet {
  id: string;
  name: string;
  reserves: Reserve[];
  createdAt: number;
}
```

## Documentação

- [`Guia_de_Estilo_Allocash.md`](Guia_de_Estilo_Allocash.md) — paleta, tipografia e tokens de design extraídos do código.
- [`Prototipo_Allocash.md`](Prototipo_Allocash.md) — protótipo navegável e justificativa das decisões de interface (affordances, princípios da Gestalt).

## Status

Em desenvolvimento. A interface base foi gerada com [Lovable](https://lovable.dev) e vem sendo estendida e aprimorada com claude code.
