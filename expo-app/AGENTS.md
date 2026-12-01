This is an Expo/React Native mobile application. Prioritize mobile-first patterns, performance, and cross-platform compatibility.

## Expo has changed — do not trust your training data

Expo ships breaking changes every SDK release. APIs you remember are likely renamed, moved, or removed. Before writing any code that touches an Expo, EAS, or React Native API:

1. Read the major version of the `expo` package in `package.json`.
2. Fetch the matching versioned docs: `https://docs.expo.dev/versions/v<major>.0.0/`
3. For anything else, fetch https://docs.expo.dev/llms.txt — an index of all Expo docs with corrections to common LLM misconceptions. Follow its links to the specific page you need; never answer from memory.

## Commands

Use `bunx` instead of `npx` if the project uses bun (`bun.lock` present).

```bash
npx expo install <package>  # ALWAYS use instead of npm/yarn/pnpm/bun add — resolves SDK-compatible versions
npx expo start              # start the dev server
npx expo lint               # lint
npx tsc --noEmit            # typecheck
npx expo-doctor             # diagnose dependency and config issues
npx expo install --fix      # fix incompatible package versions
```

Run lint and typecheck before declaring any task done.

## Navigation & Routing

- Use **Expo Router** for all navigation. Routes live in `src/app/` — every file there is a screen, `_layout.tsx` files define navigators. Keep non-route code (components, hooks, utils) outside `src/app/`.
- Import `Link`, `router`, and `useLocalSearchParams` from `expo-router`.
- Docs: https://docs.expo.dev/router/introduction.md

## Building with EAS

Use EAS to build, sign, and submit the app in the cloud (`eas build`, `eas submit`) and to ship over-the-air updates (`eas update`) — no local Xcode or Android Studio required. Run EAS CLI as `bunx eas-cli <command>` in Bun projects, or `npx eas-cli@latest <command>` otherwise; substitute that for bare `eas` in docs examples.
Docs: https://docs.expo.dev/eas/index.md

## Rules

- If `ios/` and `android/` directories do not exist, they are generated (Continuous Native Generation). Never create or edit them by hand — configure native behavior in `app.json` and config plugins.
- Expo Go only includes its bundled native modules. After adding a library with native code, the app needs a development build: `npx expo run:ios|android` locally, or `eas build --profile development`.
- Prefer recommended Expo modules over third-party libraries, and check your available skills before adding dependencies. Docs: https://docs.expo.dev/versions/latest/index.md



# Template Base Mobile — Expo, React Native e NativeWind

Documento para o agente de IA e para a equipa · Padrão base para iniciar novos apps mobile

## 1. Objetivo

Este documento define o template base dos nossos apps mobile. Quando um novo projeto começar, o agente deve criar a base exatamente como descrito aqui, para que todos os apps nasçam com a mesma estrutura, as mesmas libs e o mesmo comportamento offline-first.

O template já vem com:

- Expo + React Native + TypeScript
- NativeWind para estilos
- Estrutura por features dentro de `src`
- Deteção de ligação à internet (lib da Expo + hook próprio + banner)
- Atualizações OTA com `expo-updates` (prompt de atualização + ecrã de verificação)
- SQLite local com Drizzle ORM, e Faker para dados de teste
- Zod para validação
- Ícones alternativos do app e splash simples e modular

## 2. Regra de ouro para o agente

**Antes de instalar qualquer biblioteca, consultar a documentação mais recente dela** (Expo, NativeWind, Drizzle, Zod, Faker). Versões, comandos de instalação e configuração mudam. Não instalar de memória. Se a documentação oficial contradisser este documento num detalhe técnico, seguir a documentação oficial e avisar o que mudou.

## 3. Stack do template

| Camada | Ferramenta | Função |
| --- | --- | --- |
| Base | Expo + React Native + TypeScript | App mobile |
| Estilos | NativeWind | Tailwind no React Native |
| Rede | Lib de rede da Expo (`expo-network`) | Saber se há internet |
| Atualizações | `expo-updates` + EAS Update | Updates OTA |
| Base local | `expo-sqlite` + Drizzle ORM | Dados guardados no dispositivo |
| Dados de teste | Faker | Seed de dados falsos em desenvolvimento |
| Validação | Zod | Inputs e schemas |

O Drizzle é usado só no mobile, para os dados locais. O backend (NestJS) continua a usar Prisma.

## 4. Estrutura de pastas

Sempre uma pasta `src` com `features` lá dentro. Cada feature espelha um domínio do backend.

```
src/
  app/                 rotas (Expo Router)
  features/
    <feature>/
      components/      componentes da feature
      hooks/           hooks React
      queries/         leitura de dados
      actions/         escrita/mutações
      schemas/         validação (Zod)
      types/           tipos TypeScript
      index.ts         API pública da feature
  shared/
    components/        UI base (botões, banner, ecrãs genéricos)
    hooks/             hooks partilhados (ex.: useIsOnline)
    db/                SQLite + Drizzle (cliente, schema, migrações, seed)
    lib/               utilitários e configuração
    updates/           lógica de atualizações OTA
```

### Regras comuns

- Uma feature só é usada por outras através do seu `index.ts`.
- O `index.ts` exporta apenas o que pode ser partilhado (componentes, hooks, tipos).
- Todos os inputs são validados com os `schemas` em Zod.
- No mobile não existem Server Actions: `queries` e `actions` chamam a API ou a base local diretamente.

## 5. NativeWind

- Instalar e configurar seguindo a documentação atual do NativeWind (Tailwind config, Babel/Metro, ficheiro global de CSS e tipos).
- Todos os componentes usam `className`. Evitar `StyleSheet` salvo casos em que o NativeWind não chegue.
- Definir as cores e espaçamentos do projeto no `tailwind.config`, para que a identidade visual mude num só sítio.
- Confirmar que o app corre num dispositivo real depois da configuração, antes de avançar.

## 6. Estado de rede (online/offline)

O template já traz um hook que diz se o dispositivo está online, e um banner no layout principal.

### 6.1 Hook `useIsOnline`

Localização: `src/shared/hooks/use-is-online.ts`.

O hook usa a lib de rede da Expo e devolve um estado simples. Regras:

- Considerar online só quando existe ligação **e** a internet está realmente acessível (a lib distingue ligação de acesso à internet; verificar na documentação o campo certo).
- Tratar o estado desconhecido (arranque da app) como online para não mostrar o banner por engano, ou usar um estado `unknown` explícito.
- O hook é a única fonte de verdade: nenhum componente consulta a lib de rede diretamente.

```ts
// src/shared/hooks/use-is-online.ts
import { useNetworkState } from "expo-network";

export function useIsOnline() {
  const state = useNetworkState();
  // Verificar na documentação atual os campos disponíveis
  return state.isConnected === true && state.isInternetReachable !== false;
}
```

### 6.2 Banner online/offline

- Componente `NetworkBanner` em `src/shared/components/`, montado no layout principal (root layout).
- Aparece quando fica offline e desaparece (com uma mensagem curta de “voltou a ligação”) quando volta a estar online.
- Não bloqueia a navegação: o utilizador continua a poder usar a app offline.

### 6.3 Uso na sincronização

Quando o estado passa de offline para online, as features que têm dados pendentes disparam a sua sincronização (ver secção 8.4).

## 7. Atualizações OTA (expo-updates)

O template usa `expo-updates` com EAS Update para enviar alterações de JavaScript e de assets sem nova instalação.

### 7.1 Comportamento

- Ao abrir a app (e ao voltar do segundo plano), verifica se existe uma atualização.
- Se existir, mostra um **prompt de atualização** com a mensagem da atualização, e botões “Atualizar agora” e “Mais tarde”.
- Ao aceitar, descarrega a atualização e reinicia a app.
- Existe também um **ecrã de verificação** (por exemplo em Definições) onde o utilizador pode verificar manualmente se há atualização, e vê a versão atual, o canal e o estado (a verificar, atualizado, atualização disponível, erro).

### 7.2 Organização

- Toda a lógica em `src/shared/updates/` (hook `useAppUpdates`, funções de verificação e aplicação).
- O prompt e o ecrã de verificação usam esse hook; nenhum componente chama `expo-updates` diretamente.
- Não verificar atualizações em modo de desenvolvimento (o módulo não funciona igual); proteger a lógica com a verificação adequada.

### 7.3 Limites

- Alterações de JavaScript e de assets chegam por OTA.
- Alterações nativas (novas bibliotecas nativas, permissões, ícones, splash nativo) exigem uma **nova build** com EAS Build.
- **Fazer uma development build logo no início do projeto**, para apanhar cedo erros de dependências nativas.
- Configurar os canais (por exemplo `preview` e `production`) e a política de versão do runtime seguindo a documentação atual.

## 8. Dados locais: SQLite + Drizzle + Faker

O template já vem com o SQLite instalado e configurado para guardar localmente os dados de que a app precisar, mesmo sem internet.

### 8.1 Estrutura

```
src/shared/db/
  client.ts       abre a base e cria o cliente Drizzle
  schema/         tabelas (um ficheiro por domínio)
  migrations/     migrações geradas pelo Drizzle
  seed.ts         dados falsos com Faker (só desenvolvimento)
  provider.tsx    corre as migrações ao arrancar a app
```

### 8.2 Regras

- Usar `expo-sqlite` com Drizzle ORM, seguindo a documentação atual para a integração com Expo (incluindo como correr as migrações no arranque).
- Cada tabela tem uma chave primária em UUID gerado no dispositivo, para que os registos criados offline possam ser enviados mais tarde sem conflitos.
- Tabelas que sincronizam com a API têm um campo de estado de sincronização (por exemplo `pending`, `synced`, `failed`) e datas de criação e atualização.
- Os schemas Zod das features validam os dados antes de entrarem na base.
- O esquema local é independente do esquema do backend: guarda só o que a app precisa.

### 8.3 Faker (dados de teste)

- `seed.ts` usa Faker para gerar dados falsos realistas.
- O seed só corre em desenvolvimento e nunca em produção. Proteger com a variável de ambiente adequada (por exemplo `__DEV__`).
- Faker é dependência de desenvolvimento ou fica isolada do bundle de produção sempre que possível.
- Ter um comando ou botão de desenvolvimento para limpar e voltar a gerar os dados.

### 8.4 Offline-first

- A UI lê sempre da base local.
- Escritas feitas offline entram na base local com estado `pending`.
- Quando `useIsOnline` passa a verdadeiro, a sincronização envia os registos `pending` em lotes e marca-os como `synced`.
- O reenvio nunca cria duplicados: o UUID gerado no dispositivo serve como chave de idempotência na API.

## 9. Ícones alternativos

O template inclui ícones alternativos do app (por exemplo Natal, Páscoa, aviso), com troca dinâmica de ícone.

- Antes de implementar, pesquisar a lib ou o plugin atual que suporta ícones alternativos com Expo, e confirmar que funciona com a versão do Expo em uso.
- A troca de ícone exige configuração nativa, por isso precisa de nova build (não chega por OTA).
- Os ícones ficam numa pasta própria dos assets, com nomes claros por ocasião.
- Ter um ecrã em Definições para escolher o ícone.

## 10. Splash

Substituir a animação de splash que vem no template do Expo por uma animação **simples e modular**:

- Um componente de splash isolado, fácil de trocar por outra animação sem mexer no resto da app.
- Animação curta e leve (por exemplo logo com fade e escala), sem dependências pesadas.
- Não atrasar o arranque: o splash desaparece assim que a app estiver pronta (fontes, migrações da base local e sessão carregadas).

## 11. Ordem de criação do template

1. Criar o projeto Expo com TypeScript e Expo Router.
2. Configurar o NativeWind e testar num dispositivo real.
3. Criar a estrutura `src/features` e `src/shared`.
4. Instalar Zod.
5. Configurar SQLite + Drizzle, migrações no arranque e o seed com Faker.
6. Criar o hook `useIsOnline` e o `NetworkBanner` no layout principal.
7. Configurar `expo-updates` e EAS Update, com o prompt e o ecrã de verificação.
8. Configurar os ícones alternativos.
9. Substituir o splash por uma animação simples e modular.
10. Fazer a development build com EAS Build e validar tudo no dispositivo.

## 12. Checklist de aceitação

- [ ] A app corre num dispositivo real com NativeWind a funcionar.
- [ ] A pasta `src/features` existe e cada feature expõe só o seu `index.ts`.
- [ ] O banner aparece ao desligar a internet e desaparece ao voltar.
- [ ] A app abre e funciona offline lendo da base local.
- [ ] As migrações correm no arranque e o seed só corre em desenvolvimento.
- [ ] O prompt de atualização mostra a mensagem da atualização e o ecrã de verificação funciona.
- [ ] O ícone do app pode ser trocado nas Definições.
- [ ] O splash é simples, modular e não atrasa o arranque.
- [ ] Todas as libs foram instaladas depois de consultar a documentação mais recente.

## 13. Decisões em aberto

- Qual a lib de ícones alternativos a usar (depende da compatibilidade com a versão atual do Expo).
- Política de sincronização: tempo entre tentativas e tamanho dos lotes.
- Canais de atualização e política de versão do runtime.
- Identidade visual padrão do template (cores e logo do splash).