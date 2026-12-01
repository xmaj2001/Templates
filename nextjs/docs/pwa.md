# Guia PWA, Funcionamento Offline e Persistência com IndexedDB

Este documento explica como a **Progressive Web App (PWA)** está configurada neste template Next.js, como utilizá-la e personalizá-la, como funcionam as camadas de **cache**, o que é possível fazer **online** e **offline**, e como implementar o fluxo completo **IndexedDB + Outbox + Sincronização**.

---

## 1. Estrutura PWA no template

A configuração base segue o guia oficial de PWA do Next.js App Router e a arquitetura definida em [AGENTS.md](../AGENTS.md):

| Ficheiro | Responsabilidade |
|---|---|
| `src/app/manifest.ts` | Gera `/manifest.webmanifest` com nome, `start_url`, `display: "standalone"`, cores e ícones (`192x192`, `512x512` e `maskable`). |
| `public/icon-192x192.png`, `public/icon-512x512.png`, `public/apple-touch-icon.png` | Ícones prontos para instalação em Android, Desktop e iOS. |
| `public/sw.js` | Service Worker comentado com pré-cache (incluindo página principal `/pt` e `/en`), cache dinâmico de páginas visitadas, fallback `/offline.html` e notificações Web Push. |
| `public/offline.html` | Página estática bilingue (`pt`/`en`) servida quando o utilizador abre offline uma rota ainda não guardada em cache. |
| `next.config.ts` | Ativa `experimental.useOffline: true` e define cabeçalhos de segurança globais e específicos para `/sw.js` (`Cache-Control: no-cache, no-store, must-revalidate` e `Content-Security-Policy`). |
| `src/lib/seo.ts` | Adiciona `manifest`, `icons` e `appleWebApp` na metadata raiz (`createRootMetadata`). |
| `src/proxy.ts` | Exclui `/manifest.webmanifest`, `/sw.js`, `/offline.html` e ficheiros estáticos do redirecionamento automático por idioma. |
| `src/providers/pwa-provider.tsx` | Regista `/sw.js`, deteta modo `standalone` e iOS, captura `beforeinstallprompt` e expõe o hook `usePwa()`. |
| `src/providers/network-provider.tsx` | Combina `navigator.onLine`, eventos `online`/`offline` e `useOffline()` (`next/offline`), sincroniza o `onlineManager` do React Query e mostra avisos via `sonner`. |
| `src/components/pwa-install-button.tsx` | Botão partilhado para acionar o prompt de instalação (Desktop/Android) ou mostrar instruções de instalação no iOS. |
| `src/lib/indexeddb.ts` | Utilitário assíncrono e tipado sobre `IndexedDB` com duas object stores (`records` e `outbox`) para persistência offline. |
| `src/env.ts` | Inclui opcionalmente `NEXT_PUBLIC_VAPID_PUBLIC_KEY` e `VAPID_PRIVATE_KEY` para Web Push. |

---

## 2. Como usar e personalizar a PWA

### 2.1 Instalação e personalização básica

1. **Personalizar identidade e cores**:
   - Edita `name`, `short_name`, `description`, `background_color` e `theme_color` em `src/app/manifest.ts`.
   - Substitui os ícones em `public/` mantendo os mesmos tamanhos (`192x192`, `512x512` e `180x180` para `apple-touch-icon.png`).
2. **Registo automático do Service Worker**:
   - O `PwaProvider` (dentro de `src/providers/app-providers.tsx`) regista automaticamente `/sw.js` no browser com `scope: "/"` e `updateViaCache: "none"`.
3. **Botão de instalação**:
   - O componente `PwaInstallButton` lê o contexto `usePwa()`:
     - Se a app já estiver instalada (`isStandalone === true`), o botão oculta-se automaticamente.
     - Em browsers Chromium/Android, dispara o diálogo nativo `beforeinstallprompt`.
     - No Safari iOS, exibe uma instrução localizada a partir do dicionário (`dict.pwa`) indicando *Partilhar → Adicionar ao ecrã principal*.

### 2.2 Testar localmente

Service Workers e prompts de instalação exigem um contexto seguro (**HTTPS** ou `localhost`):

- **Modo produção local (recomendado para testar cache offline real)**:
  ```bash
  npm run build
  npm run start
  ```
  Acede a `http://localhost:3000`.

- **Modo desenvolvimento com HTTPS** (útil para testar Web Push e dispositivos na rede local):
  ```bash
  npx next dev --experimental-https
  ```

Para inspecionar no Chrome/Edge DevTools:
1. **Application → Manifest**: valida ícones e propriedades.
2. **Application → Service Workers**: verifica `activated and is running`, simula **Offline** e força `Update on reload` durante o desenvolvimento.
3. **Application → Storage → Cache Storage / IndexedDB**: inspeciona páginas/assets em cache e registos locais.

### 2.3 Configurar Web Push Notifications (opcional)

O Service Worker (`public/sw.js`) já implementa os listeners `push` e `notificationclick`. Para ativar notificações push enviadas pelo servidor:

1. Gera um par de chaves VAPID:
   ```bash
   npx web-push generate-vapid-keys
   ```
2. Preenche as variáveis no `.env`:
   ```env
   NEXT_PUBLIC_VAPID_PUBLIC_KEY=chave_publica
   VAPID_PRIVATE_KEY=chave_privada
   ```
3. Instala `web-push` (`npm install web-push` e `npm install -D @types/web-push`).
4. Num módulo de domínio (`src/features/<modulo>/`), guarda a subscrição obtida via `registration.pushManager.subscribe(...)` numa Server Action (`actions.ts`) e envia notificações com `webpush.sendNotification(...)`.

---

## 3. Arquitetura Offline: Cache, Dados Reais, Outbox e Sincronização

Para uma PWA funcionar bem sem internet, é importante separar **duas responsabilidades diferentes**:

1. **Cache Storage (`public/sw.js`)** → guarda **páginas HTML, CSS, JavaScript, fontes e imagens** para a interface abrir offline.
2. **IndexedDB (`src/lib/indexeddb.ts`)** → guarda **dados reais da aplicação** (listas, detalhes, rascunhos) e uma **fila Outbox** com operações feitas offline para enviar quando a internet voltar.

---

### 3.1 Cache das páginas, assets e recursos necessários (`public/sw.js`)

O ficheiro `public/sw.js` está totalmente comentado e aplica três estratégias distintas consoante o recurso:

| Tipo de recurso | Estratégia | Cache | Motivo |
|---|---|---|---|
| Páginas essenciais e fallback | **Pré-cache** no `install` | `static-pwa-v1` | Garante que a página inicial (`/pt`, `/en`), ícones, manifesto e `/offline.html` funcionam logo após a primeira visita. |
| Navegação HTML (`request.mode === "navigate"`) | **Network-First** | `runtime-pwa-v1` | Tenta obter a versão mais recente; se estiver offline, serve a página guardada no cache dinâmico ou `/offline.html`. |
| Bundles do Next (`/_next/static/*`) | **Cache-First** | `static-pwa-v1` | Ficheiros imutáveis com hash no nome; respondem instantaneamente da cache. |
| Outros assets (imagens, SVGs, fontes) | **Stale-While-Revalidate** | `runtime-pwa-v1` | Mostra logo o recurso em cache e atualiza em segundo plano quando há rede. |

> **Importante:** sempre que alterares o `public/sw.js` ou a lista `PRECACHE_URLS`, incrementa `CACHE_VERSION` (ex.: `"pwa-v2"`) para o evento `activate` apagar as caches antigas.

---

### 3.2 Pré-cache de páginas essenciais (ex.: página inicial e dashboard)

No `public/sw.js`, a constante `PRECACHE_URLS` define o que é descarregado e guardado **imediatamente na instalação do Service Worker**.

Por defeito, este template pré-cacheia **a página principal** nos dois idiomas suportados (`/pt` e `/en`), além dos assets obrigatórios:

```js
// public/sw.js
const PRECACHE_URLS = [
  "/pt",
  "/en",
  "/offline.html",
  "/icon-192x192.png",
  "/icon-512x512.png",
  "/apple-touch-icon.png",
  "/manifest.webmanifest",
];
```

Se a tua app tiver outras páginas essenciais (por exemplo, um **dashboard**), basta adicioná-las a `PRECACHE_URLS`:

```js
const PRECACHE_URLS = [
  "/pt",
  "/en",
  "/pt/dashboard",
  "/en/dashboard",
  "/offline.html",
  "/icon-192x192.png",
  "/icon-512x512.png",
  "/apple-touch-icon.png",
  "/manifest.webmanifest",
];
```

#### Cuidados ao fazer pré-cache

- **Evita URLs que redirecionam**: neste template, `/` é redirecionado pelo `src/proxy.ts` para `/pt` ou `/en`. Por isso, `PRECACHE_URLS` guarda `/pt` e `/en` diretamente, e quando a PWA abre em `/` sem internet, o `sw.js` faz fallback automático para `/pt` (`DEFAULT_LOCALE_HOME`).
- **Todas as URLs de `PRECACHE_URLS` devem devolver HTTP 200**: se uma única rota devolver `404` ou `500`, `cache.addAll()` falha e o Service Worker não conclui a instalação.
- **Não pré-cachear páginas privadas com dados de utilizador**: rotas autenticadas específicas de cada conta não devem entrar em pré-cache partilhado sem controlo de sessão/logout.

---

### 3.3 Cache dinâmico: guardar automaticamente páginas visitadas

Sempre que o utilizador navega por novas páginas enquanto está online (ex.: `/pt/products`, `/pt/orders/123`), o `public/sw.js` guarda automaticamente uma cópia da resposta em `RUNTIME_CACHE`:

```js
// Excerto de public/sw.js (já ativo no template)
if (request.mode === "navigate") {
  event.respondWith(
    fetch(request)
      .then((response) => {
        if (response.ok && !response.redirected) {
          const copy = response.clone();
          caches.open(RUNTIME_CACHE).then((cache) => cache.put(request, copy));
        }
        return response;
      })
      .catch(async () => {
        const cachedPage = await caches.match(request);
        if (cachedPage) return cachedPage;
        if (url.pathname === "/") {
          const homeFallback = await caches.match(DEFAULT_LOCALE_HOME);
          if (homeFallback) return homeFallback;
        }
        return caches.match("/offline.html");
      }),
  );
}
```

#### Como excluir rotas sensíveis do cache dinâmico

Se tiveres áreas administrativas ou checkout que **nunca** devem ficar em Cache Storage, adiciona uma verificação antes de guardar no `RUNTIME_CACHE`:

```js
const EXCLUDED_PAGE_PREFIXES = ["/pt/admin", "/en/admin", "/pt/checkout", "/en/checkout"];
const shouldCachePage = !EXCLUDED_PAGE_PREFIXES.some((prefix) =>
  url.pathname.startsWith(prefix),
);
```

---

### 3.4 Como funciona o modo Offline: Online vs Offline

Além do Service Worker, o template combina **Next.js `experimental.useOffline`** (`next.config.ts`) e **`NetworkProvider`** (`src/providers/network-provider.tsx`) com o `onlineManager` do TanStack Query:

| Funcionalidade | Online | Offline |
|---|---|---|
| Abrir a aplicação (`standalone` ou browser) | Carrega da rede e atualiza caches. | Abre a página inicial pré-cacheada (`/pt` ou `/en`) e assets; rotas não cacheadas abrem `/offline.html`. |
| Navegar entre páginas (`<Link>`) | Qualquer página funciona. | Páginas pré-cacheadas, já visitadas (cache dinâmico) ou com App Shell pré-carregado abrem; rotas nunca visitadas mostram `/offline.html`. |
| Ler dados de servidor / APIs | Dados em tempo real + atualização em background. | Mostra dados guardados em **IndexedDB (`records`)** ou em memória no TanStack Query. |
| Criar / editar / apagar dados | Executa de imediato via Server Actions (`actions.ts`) ou API. | **Com `useOffline`**: Server Actions ficam pendentes até a ligação voltar (enquanto o separador estiver aberto). **Com Outbox em IndexedDB (recomendado)**: grava no dispositivo e sincroniza mesmo que a app seja fechada. |
| Estado de UI (tema, rascunhos, filtros locais) | Completo. | Completo. |
| Notificações Web Push | Envia e recebe normalmente. | Não recebe enquanto offline; recebe ao reconectar se dentro do TTL do serviço push. |
| Login inicial, pagamentos e uploads pesados | Sim. | Devem ser bloqueados com `const { isOnline } = useNetworkStatus()` para evitar estados inconsistentes. |

---

## 4. Persistência com IndexedDB: Dados Reais, Outbox e Sincronização

### 4.1 Por que usar IndexedDB em vez de `localStorage`

- **Assíncrono**: não bloqueia a renderização nem animações da UI.
- **Estruturado**: armazena objetos complexos, arrays, datas e ficheiros (`Blob`/`File`) sem `JSON.stringify` manual.
- **Capacidade elevada**: suporta dezenas/centenas de MB (consoante quota do dispositivo), ao contrário dos ~5 MB do `localStorage`.
- **Partilhado**: pode ser acedido tanto pelos componentes React no cliente quanto pelo Service Worker.

O template disponibiliza um wrapper tipado e seguro para SSR em `src/lib/indexeddb.ts` com duas stores:
- `STORE_NAMES.records` (`"records"`): para **guardar os dados reais** usados pelas páginas.
- `STORE_NAMES.outbox` (`"outbox"`): para **guardar operações realizadas sem internet**.

---

### 4.2 Guardar e ler os dados reais das páginas (`records`)

Padrão recomendado seguindo `AGENTS.md`: no hook do módulo (`src/features/<modulo>/hooks/`), guarda o resultado vindo do servidor em `STORE_NAMES.records` e usa-o como fallback caso o utilizador esteja offline.

```ts
// Exemplo: src/features/tasks/hooks/use-tasks.ts
"use client";

import { useQuery } from "@tanstack/react-query";
import {
  getRecord,
  isIndexedDbSupported,
  putRecord,
  STORE_NAMES,
  type OfflineRecord,
} from "@/lib/indexeddb";
import { useNetworkStatus } from "@/providers/network-provider";
import { getTasksAction } from "../actions";
import { taskKeys } from "../keys";
import type { Task } from "../types";

const TASKS_CACHE_ID = "tasks:list";

export function useTasks(initialTasks?: Task[]) {
  const { isOnline } = useNetworkStatus();

  return useQuery({
    queryKey: taskKeys.list(),
    initialData: initialTasks,
    queryFn: async () => {
      if (!isOnline && isIndexedDbSupported()) {
        const cached = await getRecord<OfflineRecord<Task[]>>(
          STORE_NAMES.records,
          TASKS_CACHE_ID,
        );
        if (cached) {
          return cached.data;
        }
      }

      const freshTasks = await getTasksAction();

      if (isIndexedDbSupported()) {
        await putRecord<OfflineRecord<Task[]>>(STORE_NAMES.records, {
          id: TASKS_CACHE_ID,
          data: freshTasks,
          updatedAt: Date.now(),
        });
      }

      return freshTasks;
    },
  });
}
```

Desta forma:
1. Online → busca dados frescos via Server Action e atualiza automaticamente o IndexedDB.
2. Offline (mesmo após fechar e reabrir a PWA) → lê os dados reais a partir de `STORE_NAMES.records` e renderiza a página normalmente.

---

### 4.3 Outbox: guardar operações realizadas sem internet

Quando o utilizador cria, edita ou apaga algo offline, em vez de falhar ou perder a ação:
1. Verifica `isOnline` (`useNetworkStatus()`).
2. Se estiver offline, grava a operação na store `outbox` com `enqueueOutboxMutation(action, payload)`.
3. Atualiza também o registo local em `STORE_NAMES.records` e o cache do React Query (`queryClient.setQueryData`) para a alteração aparecer **imediatamente** na interface.

```ts
// Exemplo: src/features/tasks/hooks/use-create-task.ts
"use client";

import { useMutation, useQueryClient } from "@tanstack/react-query";
import {
  enqueueOutboxMutation,
  getRecord,
  putRecord,
  STORE_NAMES,
  type OfflineRecord,
} from "@/lib/indexeddb";
import { useNetworkStatus } from "@/providers/network-provider";
import { createTaskAction } from "../actions";
import { taskKeys } from "../keys";
import type { CreateTaskInput, Task } from "../types";

const TASKS_CACHE_ID = "tasks:list";

export function useCreateTask() {
  const queryClient = useQueryClient();
  const { isOnline } = useNetworkStatus();

  return useMutation({
    mutationFn: async (input: CreateTaskInput) => {
      // Se houver ligação, envia diretamente para a Server Action
      if (isOnline) {
        return createTaskAction(input);
      }

      // Offline: cria versão otimista local e coloca a operação na Outbox
      const optimisticTask: Task = {
        id: crypto.randomUUID(),
        title: input.title,
        completed: false,
        pendingSync: true,
      };

      await enqueueOutboxMutation("tasks:create", {
        clientRequestId: optimisticTask.id,
        ...input,
      });

      const current = await getRecord<OfflineRecord<Task[]>>(
        STORE_NAMES.records,
        TASKS_CACHE_ID,
      );
      const nextTasks = [optimisticTask, ...(current?.data ?? [])];

      await putRecord<OfflineRecord<Task[]>>(STORE_NAMES.records, {
        id: TASKS_CACHE_ID,
        data: nextTasks,
        updatedAt: Date.now(),
      });

      return optimisticTask;
    },
    onSuccess: (createdTask) => {
      queryClient.setQueryData<Task[]>(taskKeys.list(), (old = []) => [
        createdTask,
        ...old.filter((item) => item.id !== createdTask.id),
      ]);
    },
  });
}
```

---

### 4.4 Sincronização: enviar as operações quando a ligação regressar

Assim que `isOnline` regressa a `true`, um hook de sincronização lê todas as operações pendentes da `outbox` por ordem cronológica (`createdAt`), executa a Server Action correspondente, remove cada operação sincronizada com `removeOutboxMutation(item.id)` e invalida o React Query para refletir o estado real do servidor:

```tsx
// Exemplo: src/features/tasks/hooks/use-tasks-offline-sync.ts
"use client";

import { useQueryClient } from "@tanstack/react-query";
import { useEffect, useRef } from "react";
import {
  getPendingOutboxMutations,
  isIndexedDbSupported,
  removeOutboxMutation,
} from "@/lib/indexeddb";
import { useNetworkStatus } from "@/providers/network-provider";
import { createTaskAction } from "../actions";
import { taskKeys } from "../keys";
import type { CreateTaskInput } from "../types";

export function useTasksOfflineSync() {
  const { isOnline } = useNetworkStatus();
  const queryClient = useQueryClient();
  const isSyncingRef = useRef(false);

  useEffect(() => {
    if (!isOnline || !isIndexedDbSupported() || isSyncingRef.current) {
      return;
    }

    let cancelled = false;

    async function syncPendingOperations() {
      isSyncingRef.current = true;

      try {
        const pending = await getPendingOutboxMutations<
          CreateTaskInput & { clientRequestId: string }
        >();

        if (pending.length === 0) {
          return;
        }

        for (const item of pending) {
          if (cancelled) {
            break;
          }

          if (item.action === "tasks:create") {
            await createTaskAction(item.payload);
            await removeOutboxMutation(item.id);
          }
        }

        // Atualiza os dados do servidor e limpa o estado "pendente" na UI
        await queryClient.invalidateQueries({ queryKey: taskKeys.all });
      } catch (error) {
        console.error("Erro ao sincronizar operações offline:", error);
      } finally {
        isSyncingRef.current = false;
      }
    }

    syncPendingOperations();

    return () => {
      cancelled = true;
    };
  }, [isOnline, queryClient]);
}
```

### 4.5 Boas práticas de sincronização e segurança

- **Idempotência no servidor**: envia sempre um identificador único gerado no cliente (`clientRequestId` ou `item.id`) para o backend evitar criar registos duplicados se a rede falhar a meio de uma tentativa.
- **Ordem FIFO**: `getPendingOutboxMutations()` ordena por `createdAt` ascendente para respeitar a sequência exata em que o utilizador fez as alterações (ex.: criar antes de editar).
- **Trava contra execuções paralelas**: usa um flag como `isSyncingRef` para evitar enviar a mesma fila duas vezes se houver oscilações rápidas de rede.
- **Versionamento do IndexedDB**: se adicionares novas stores ou índices em `src/lib/indexeddb.ts`, incrementa `DEFAULT_DB_VERSION` e trata a criação em `onupgradeneeded`.
- **Limpeza no logout**: em aplicações com autenticação, chama `clearStore(STORE_NAMES.records)` e `clearStore(STORE_NAMES.outbox)` ao terminar sessão para não deixar dados privados em dispositivos partilhados.
