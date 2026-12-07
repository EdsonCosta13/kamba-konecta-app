# Kamba Konecta — Regras de negócio e especificação da API

> Conectar pessoas, transformar comunidades.

Este documento descreve as regras de negócio da Kamba Konecta, uma plataforma de voluntariado para Angola. Serve dois fins:

1. **Referência do produto:** o que cada pessoa pode fazer, o que o sistema garante e porquê.
2. **Prompt para gerar a API:** copiado inteiro para um assistente de IA (Claude, por exemplo), dá-lhe o pedido, o contexto, as regras, o contrato HTTP e os critérios de aceitação de que precisa para construir a API sem adivinhar.

A secção 1 é o pedido. As secções 2 a 12 são a especificação: as regras têm um identificador (`RN-xx`) e os critérios de aceitação (`CA-xx`) referem-nas.

## Índice

1. [Pedido](#1-pedido)
2. [Contexto do produto](#2-contexto-do-produto)
3. [Glossário](#3-glossário)
4. [Actores e permissões](#4-actores-e-permissões)
5. [Entidades e dados](#5-entidades-e-dados)
6. [Regras de negócio](#6-regras-de-negócio)
7. [Ciclo de vida de uma candidatura](#7-ciclo-de-vida-de-uma-candidatura)
8. [Contrato da API](#8-contrato-da-api)
9. [Requisitos não funcionais](#9-requisitos-não-funcionais)
10. [Dados de demonstração](#10-dados-de-demonstração)
11. [Critérios de aceitação](#11-critérios-de-aceitação)
12. [Fora do âmbito](#12-fora-do-âmbito)

---

## 1. Pedido

**Papel:** és um engenheiro de backend sénior, com experiência em NestJS, TypeORM e PostgreSQL.

**Tarefa:** constrói a API REST da Kamba Konecta, descrita nas secções seguintes, para servir o frontend já existente (Nuxt 4, no repositório `kamba-connect-app`).

**Stack obrigatória:**

- NestJS (a versão instalada no projecto; lê a documentação actual em <https://docs.nestjs.com/llms.txt> em vez de confiar na memória) com TypeScript em modo `strict`.
- TypeORM com PostgreSQL 13+. Esquema só por **migrações**: `synchronize` desligado.

**Recomendado** (pacotes oficiais do Nest, antes de qualquer alternativa):

- `@nestjs/authentication` (JWT e refresh tokens) e `@nestjs/authorization` (políticas);
- `@nestjs/config` com validação das variáveis de ambiente;
- `@nestjs/throttler`, `@nestjs/terminus` e `@nestjs/swagger`;
- Zod, com `StandardSchemaValidationPipe`, para validar pedidos.

**Como trabalhar:**

1. Lê a especificação inteira antes de escrever código. As regras `RN-xx` são a fonte de verdade. Se uma regra entrar em conflito com o código do frontend, segue a regra e assinala o conflito.
2. Se faltar uma regra para decidir algo, escolhe a opção mais segura para os dados e para a privacidade, e regista a decisão no README.
3. Organiza o código por funcionalidade (um módulo por área: contas, oportunidades, candidaturas…), com controllers que só tratam de HTTP, serviços com as regras e as queries, e tipos de resposta próprios. Nunca devolvas entidades.
4. Garante as regras de concorrência na base de dados: UPDATEs condicionais, transacções e restrições, não "ler e depois escrever" (ver [RN-30](#vagas) e [RN-36](#candidaturas)).
5. Escreve testes que provem os critérios de aceitação da secção 11, incluindo os casos concorrentes, contra um PostgreSQL real.

**Entregáveis:**

- o código da API, a compilar sem erros e sem avisos do linter;
- a migração inicial, incluindo os dados de referência (as 6 causas);
- uma seed com os dados de demonstração da secção 10;
- testes unitários e e2e;
- `.env.example` e um README com instalação, variáveis, rotas e exemplos.

**Antes de entregar, confirma:**

- [ ] `npm run build` e `npm run lint` passam.
- [ ] As migrações correm numa base de dados vazia, e gerar uma migração nova logo a seguir não encontra diferenças.
- [ ] A seed corre e as contas de demonstração entram.
- [ ] Todos os critérios de aceitação da secção 11 têm um teste a passar.
- [ ] Testaste as rotas à mão: um pedido válido, um corpo inválido (400), um recurso inexistente (404), um pedido sem sessão (401) e um papel errado (403).
- [ ] Nenhuma resposta contém o hash da palavra-passe ou um refresh token guardado.

---

## 2. Contexto do produto

A Kamba Konecta liga **voluntários** a **organizações** (associações, ONG, grupos comunitários) que precisam de ajuda em acções concretas em Angola: limpezas de praias, explicações escolares, campanhas de saúde, apoio a idosos, torneios desportivos, recolha de bens.

- **O voluntário** procura uma oportunidade por causa, província ou mês, lê os requisitos e carrega em "Quero participar". Depois acompanha no painel as próximas actividades, as candidaturas e as horas de voluntariado.
- **A organização** publica oportunidades, recebe as candidaturas, confirma ou recusa voluntários e, depois da acção, regista as horas de cada um.
- **O visitante**, sem conta, vê as oportunidades, os números da plataforma e pesquisa à vontade; só precisa de conta para se candidatar.

Cada oportunidade classifica-se em três eixos, que são também os filtros de pesquisa: **causa**, **localização** (província e município) e **compromisso** (pontual ou recorrente).

O frontend está em `kamba-connect-app` e ainda usa dados fictícios em `server/api/`. A API deve responder nos mesmos caminhos e com as mesmas formas (ver `shared/types/index.ts`), para que a ligação seja só um proxy.

---

## 3. Glossário

| Termo | Significado |
| --- | --- |
| **Conta** | Registo de uma pessoa ou organização que entra na plataforma. Tem um papel: `voluntario` ou `organizacao`. |
| **Voluntário** | Conta que se candidata a oportunidades. |
| **Organização** | Entidade que publica oportunidades. É gerida por uma conta `organizacao`; algumas organizações importadas não têm conta. |
| **Oportunidade** | Uma acção de voluntariado com data, local, número de vagas e requisitos. |
| **Causa** | A área da oportunidade: Educação, Saúde, Ambiente, Inclusão social, Cultura e desporto, Apoio comunitário. |
| **Compromisso** | `pontual`: acontece num dia. `recorrente`: começa numa data e repete-se (o horário diz quando, ex.: "aos sábados"). |
| **Vaga** | Um lugar para um voluntário. Uma oportunidade tem `spots` vagas, das quais `spotsTaken` estão ocupadas. |
| **Candidatura** | O pedido de um voluntário para participar numa oportunidade. Tem um estado (secção 7). |
| **Participação concluída** | Candidatura que a organização marcou como concluída, com as horas feitas. |
| **Horas de voluntariado** | As horas registadas nas participações concluídas. |
| **Comunidade** | Um par província + município onde há pelo menos uma oportunidade. |
| **Oportunidade futura** | Uma oportunidade em que ainda é possível participar (ver [RN-24](#oportunidades)). |

---

## 4. Actores e permissões

| Acção | Visitante | Voluntário | Organização |
| --- | :---: | :---: | :---: |
| Ver e pesquisar oportunidades, números da plataforma, causas e províncias | sim | sim | sim |
| Criar conta, entrar | sim | — | — |
| Ver a própria conta e os números do painel | — | sim | sim |
| Candidatar-se a uma oportunidade | — | sim | não (403) |
| Ver e cancelar as próprias candidaturas | — | sim | não (403) |
| Ver oportunidades recomendadas | — | sim | sim |
| Publicar, editar e apagar oportunidades | — | não (403) | só as suas |
| Ver as candidaturas recebidas; confirmar, recusar, concluir | — | não (403) | só nas suas oportunidades |

- Uma acção que exige sessão, feita sem sessão: **401**.
- Uma acção que o papel não permite: **403**.
- Um recurso de outra organização ou de outro voluntário: **404**, como se não existisse. Não se revela que existe.

---

## 5. Entidades e dados

### Conta

| Campo | Regras |
| --- | --- |
| `name` | 2 a 120 caracteres, sem espaços nas pontas. Numa conta `organizacao`, é o nome da organização (o formulário mostra "Nome da organização"). |
| `email` | Endereço válido, até 254 caracteres. Único na plataforma, sem distinguir maiúsculas (guardado em minúsculas). |
| `password` | 6 a 200 caracteres. Nunca guardada em claro; nunca devolvida. |
| `role` | `voluntario` ou `organizacao`. Escolhido no registo; não muda. |
| `termsAcceptedAt` | Data em que aceitou os termos de utilização (o registo exige-o). |

### Organização

| Campo | Regras |
| --- | --- |
| `name` | 2 a 120 caracteres. |
| `initials` | 1 a 3 letras maiúsculas para o avatar. Geradas a partir do nome: as iniciais das duas primeiras palavras que não sejam artigos ou preposições ("Rede Solidária da Huíla" → "RS"). |
| `owner` | A conta que a gere. Uma conta gere no máximo uma organização. |

### Causa

Seis valores fixos, criados pela migração inicial, pela ordem de apresentação:

| `slug` | Nome | Descrição | Ícone |
| --- | --- | --- | --- |
| `educacao` | Educação | Explicações, alfabetização e mentoria. | `book` |
| `saude` | Saúde | Campanhas de prevenção e apoio a centros de saúde. | `activity` |
| `ambiente` | Ambiente | Limpezas, reflorestação e reciclagem. | `leaf` |
| `inclusao` | Inclusão social | Apoio a idosos, crianças e pessoas com deficiência. | `smile` |
| `cultura` | Cultura e desporto | Oficinas, eventos culturais e desporto comunitário. | `music` |
| `comunidade` | Apoio comunitário | Recolha de bens, reabilitação e logística. | `home` |

### Província

As 21 províncias de Angola (divisão de 2024): Bengo, Benguela, Bié, Cabinda, Cuando, Cuanza Norte, Cuanza Sul, Cubango, Cunene, Huambo, Huíla, Icolo e Bengo, Luanda, Lunda Norte, Lunda Sul, Malanje, Moxico, Moxico Leste, Namibe, Uíge, Zaire. Escritas exactamente assim, com acentos.

### Oportunidade

| Campo | Regras |
| --- | --- |
| `id` | Slug legível usado nos URLs (`limpeza-ilha-de-luanda`). Ver [RN-21](#oportunidades). |
| `title` | 5 a 140 caracteres. |
| `summary` | 10 a 280 caracteres. Aparece nos cartões. |
| `description` | 20 a 5000 caracteres. |
| `category` | Um `slug` de causa. |
| `organization` | A organização que a publicou. |
| `province` | Uma das 21 províncias. |
| `municipality` | 2 a 80 caracteres (ex.: "Cazenga", "Ilha de Luanda"). |
| `date` | Data no formato `AAAA-MM-DD`, uma data que exista. Numa recorrente, o primeiro dia. |
| `schedule` | Texto livre, 3 a 120 caracteres ("07:30 – 11:30", "09:00 – 12:00 · aos sábados"). |
| `commitment` | `pontual` ou `recorrente`. |
| `spots` | Inteiro de 1 a 10 000. |
| `spotsTaken` | Vagas ocupadas, calculadas pelo sistema ([RN-30](#vagas)). Nunca enviadas pelo cliente. |
| `requirements` | Lista de 0 a 10 textos, cada um com 2 a 160 caracteres. |

### Candidatura

| Campo | Regras |
| --- | --- |
| `opportunity` · `volunteer` | A oportunidade e a conta de voluntário. |
| `status` | `pendente`, `confirmada`, `recusada`, `cancelada` ou `concluida` (secção 7). |
| `message` | Opcional, até 500 caracteres: o que o voluntário quer dizer à organização. |
| `hours` | Só nas concluídas: inteiro de 1 a 1000. |
| `createdAt` · `updatedAt` | Datas e horas com fuso. |

---

## 6. Regras de negócio

### Contas e sessão

- **RN-01** — Qualquer pessoa cria uma conta de voluntário ou de organização com nome, email, palavra-passe e papel, e aceitando os termos de utilização.
- **RN-02** — O email é único sem distinguir maiúsculas. Um registo com um email já usado responde 409 "Já existe uma conta com este email".
- **RN-03** — Criar uma conta `organizacao` cria, na mesma operação, a organização que ela gere, com o nome da conta e as iniciais geradas ([secção 5](#organização)). Ou ambas são criadas, ou nenhuma.
- **RN-04** — O registo já inicia sessão: devolve a conta e os tokens, como o login.
- **RN-05** — No login, um email desconhecido e uma palavra-passe errada têm exactamente a mesma resposta (401 "Email ou palavra-passe incorrectos") e demoram o mesmo tempo, para não revelar que emails existem.
- **RN-06** — A sessão usa um access token (JWT, 15 minutos) e um refresh token (opaco, 30 dias). O refresh token serve uma única vez: trocá-lo devolve um par novo.
- **RN-07** — Se um refresh token já usado voltar a aparecer, alguém o copiou: a sessão inteira (todos os tokens descendentes desse login) é terminada e as duas partes têm de entrar outra vez.
- **RN-08** — Terminar sessão invalida o refresh token desse dispositivo. Um token desconhecido tem a mesma resposta (204), sem revelar nada.
- **RN-09** — O papel e a organização da conta lêem-se da base de dados em cada pedido, não do token: uma mudança conta logo.
- **RN-10** — As regras de força da palavra-passe aplicam-se no registo, não no login, para que palavras-passe criadas com regras antigas continuem a funcionar.

### Oportunidades

- **RN-20** — Só uma conta `organizacao` publica oportunidades, sempre em nome da organização que gere.
- **RN-21** — O `id` gera-se a partir do título: minúsculas, sem acentos, palavras separadas por hífen, até 80 caracteres ("Explicações de Matemática no Cazenga" → `explicacoes-de-matematica-no-cazenga`). Se já existir, junta-se um sufixo aleatório curto. O `id` não muda quando o título muda: os links partilhados continuam a funcionar.
- **RN-22** — A data de uma oportunidade nova, ou a data nova de uma editada, não pode ser anterior a hoje ([RN-60](#datas)).
- **RN-23** — A organização edita qualquer campo das suas oportunidades, menos `id`, `organization` e `spotsTaken`. Não pode reduzir `spots` abaixo de `spotsTaken`: 409 "Não podes reduzir as vagas para menos de N: já estão ocupadas por voluntários".
- **RN-24** — Uma oportunidade é **futura** se for recorrente, ou se for pontual e a data for hoje ou depois. As listagens públicas mostram por omissão só as futuras; as passadas continuam acessíveis pelo detalhe e pelo histórico.
- **RN-25** — Uma organização só apaga uma oportunidade sem voluntários inscritos (`spotsTaken = 0`). Caso contrário, 409: tem primeiro de recusar as candidaturas ou esperar que sejam canceladas. As candidaturas canceladas ou recusadas são apagadas com a oportunidade.
- **RN-26** — Uma organização só vê, edita e apaga as suas oportunidades e as candidaturas a elas. As de outra organização respondem 404.

### Vagas

- **RN-30** — `spotsTaken` é o número de candidaturas **pendentes, confirmadas e concluídas** da oportunidade. Está sempre entre 0 e `spots`, e a base de dados garante-o com uma restrição.
- **RN-31** — Candidatar-se ocupa uma vaga; cancelar ou ser recusado liberta-a; confirmar e concluir não mexem nas vagas.
- **RN-32** — Com uma vaga livre e vários pedidos ao mesmo tempo, só um a ocupa; os outros recebem 409 "Vagas esgotadas". Isto resolve-se na base de dados: um `UPDATE … SET spots_taken = spots_taken + 1 WHERE spots_taken < spots` na mesma transacção que cria a candidatura.
- **RN-33** — Uma oportunidade sem vagas livres continua visível, com o botão "Vagas esgotadas" no frontend.

### Candidaturas

- **RN-35** — Só uma conta `voluntario` se candidata. Uma organização que tente recebe 403.
- **RN-36** — Um voluntário tem no máximo uma candidatura activa (não cancelada) por oportunidade, garantido por um índice único parcial. Uma segunda tentativa responde 409 "Já te candidataste a esta oportunidade".
- **RN-37** — Só se candidata a oportunidades futuras ([RN-24](#oportunidades)). Numa passada: 409 "Esta oportunidade já decorreu". Numa inexistente: 404.
- **RN-38** — Uma candidatura nova fica `pendente`. A resposta do frontend é "Candidatura enviada! A organização vai contactar-te em breve."
- **RN-39** — O voluntário cancela uma candidatura pendente ou confirmada. Depois de cancelar, pode voltar a candidatar-se (se houver vaga). Uma candidatura recusada não lhe permite voltar a candidatar-se à mesma oportunidade.
- **RN-40** — A organização confirma candidaturas pendentes, recusa pendentes ou confirmadas, e conclui confirmadas registando as horas feitas (1 a 1000).
- **RN-41** — Numa acção pontual, só se conclui uma participação a partir do dia da acção. Numa recorrente, a qualquer momento.
- **RN-42** — Uma mudança de estado que não parte de um estado permitido responde 409 com o motivo ("Não é possível cancelar: a candidatura está recusada"). Cada mudança é um UPDATE condicional (`WHERE status IN (…)`), para que dois pedidos simultâneos não a apliquem duas vezes.
- **RN-43** — A organização vê, de cada candidatura, o nome e o email do voluntário e a mensagem. O voluntário vê a oportunidade completa de cada candidatura sua.

### Pesquisa e descoberta

- **RN-50** — A pesquisa por texto procura no título, resumo, nome da organização, município e província, sem distinguir maiúsculas nem acentos ("saude" encontra "Saúde"). Os caracteres `%` e `_` contam como texto, não como curingas.
- **RN-51** — Os filtros combinam-se (E lógico): causa, província, mês (`AAAA-MM`), compromisso, organização e "só com vagas". Um filtro vazio (`?category=`) é ignorado, porque o frontend envia os campos vazios dos formulários.
- **RN-52** — Os resultados vêm por data, da mais próxima para a mais distante. Por omissão vêm 50, e no máximo 100 por pedido (`limit` e `offset`).
- **RN-53** — As **facetas** contam as oportunidades futuras por província (as 21, com zero onde não há), por causa (as 6) e por mês (só os meses com oportunidades, por ordem). Alimentam a pesquisa "Onde · Quando · O quê" da página inicial, que mostra, por exemplo, "Luanda (3)".
- **RN-54** — As **recomendações** de um utilizador são oportunidades futuras, com vagas e sem candidatura activa dele. Aparecem primeiro as das causas em que já participou e depois as mais próximas. São 3 por omissão e no máximo 20.

### Números da plataforma e do painel

- **RN-55** — Números públicos (página inicial):
  - **voluntários:** contas `voluntario`;
  - **organizações:** organizações registadas;
  - **horas:** soma das horas das participações concluídas;
  - **comunidades:** pares província + município distintos com oportunidades.
- **RN-56** — Painel do voluntário:
  - **horas de voluntariado:** total, e as do mês corrente, que o painel mostra como "+6 este mês";
  - **acções concluídas:** participações concluídas;
  - **candidaturas activas:** pendentes e confirmadas;
  - **"Próximas actividades":** candidaturas pendentes e confirmadas a oportunidades futuras, por data, cada uma com o estado.
- **RN-57** — Painel da organização:
  - **oportunidades publicadas:** todas, passadas incluídas;
  - **voluntários inscritos:** pessoas distintas com candidatura pendente, confirmada ou concluída nas suas oportunidades;
  - **horas doadas:** soma das horas das participações concluídas nas suas oportunidades;
  - **as suas oportunidades,** cada uma com o número de candidaturas por estado.

### Datas

- **RN-60** — "Hoje" é o dia em Angola (fuso `Africa/Luanda`, UTC+1), no código e nas queries, para que uma acção não passe a "decorrida" uma hora antes ou depois do devido.
- **RN-61** — As datas de oportunidades viajam como `AAAA-MM-DD`, sem hora nem fuso; os instantes (`createdAt`, `updatedAt`) viajam em ISO 8601 UTC.

### Privacidade e segurança

- **RN-70** — A palavra-passe guarda-se com um algoritmo lento e com sal (scrypt ou argon2) e nunca aparece em respostas nem em registos.
- **RN-71** — Os refresh tokens guardam-se só como hash.
- **RN-72** — O email de um voluntário só é visível para ele próprio e para as organizações a que se candidatou.
- **RN-73** — Login, registo e renovação de tokens aceitam no máximo 10 pedidos por minuto e por IP; o resto da API, 100 por minuto e por conta. Acima disso, 429 com `Retry-After`.
- **RN-74** — Só as origens configuradas (o domínio do frontend) podem chamar a API a partir de um navegador.

---

## 7. Ciclo de vida de uma candidatura

```
  [pendente] --confirmar (org.)--> [confirmada] --concluir + horas (org.)--> [concluida]
      |                                 |
      +----------------+----------------+
                       |
                       +-- cancelar (voluntário) --> [cancelada]   liberta a vaga
                       +-- recusar (organização) --> [recusada]    liberta a vaga
```

| De | Acção | Quem | Para | Vagas | Condições |
| --- | --- | --- | --- | --- | --- |
| (nenhum) | candidatar-se | voluntário | `pendente` | ocupa 1 | oportunidade futura, com vaga, sem candidatura activa dele |
| `pendente` | confirmar | organização dona | `confirmada` | — | — |
| `pendente`, `confirmada` | recusar | organização dona | `recusada` | liberta 1 | — |
| `pendente`, `confirmada` | cancelar | o próprio voluntário | `cancelada` | liberta 1 | — |
| `confirmada` | concluir | organização dona | `concluida` | — | horas de 1 a 1000; numa pontual, a partir do dia da acção |

`recusada`, `cancelada` e `concluida` são finais. Depois de `cancelada`, o voluntário pode criar uma candidatura nova (RN-39).

---

## 8. Contrato da API

### Convenções

- Prefixo `/api` em todas as rotas, menos as sondas `/health` e `/ready`.
- JSON em `camelCase`. Os textos para o utilizador vêm em português de Angola.
- Rotas autenticadas: cabeçalho `Authorization: Bearer <accessToken>`.
- Erros: `{ "statusCode": 400, "message": "…" | ["campo: problema", …], "error": "Bad Request" }`. Na validação, `message` é uma lista com o nome do campo à frente de cada problema.
- Códigos: 200, 201 (criado), 204 (sem corpo), 400 (dados inválidos), 401 (sem sessão ou token inválido), 403 (papel errado), 404 (não existe, ou não é teu), 409 (estado não o permite), 429 (demasiados pedidos).

### Formas das respostas

```ts
// A forma Opportunity do frontend (shared/types), com o id da organização
interface Opportunity {
  id: string
  title: string
  summary: string
  description: string
  category: 'educacao' | 'saude' | 'ambiente' | 'inclusao' | 'cultura' | 'comunidade'
  organization: { id: string; name: string; initials: string }
  province: string
  municipality: string
  date: string            // AAAA-MM-DD
  schedule: string
  commitment: 'pontual' | 'recorrente'
  spots: number
  spotsTaken: number
  requirements: string[]
}

interface User {
  id: string
  name: string
  email: string
  role: 'voluntario' | 'organizacao'
  organization: { id: string; name: string; initials: string } | null
  createdAt: string
}

interface Session {        // registo e login
  user: User
  accessToken: string
  expiresIn: number        // segundos
  refreshToken: string
}

interface Application {
  id: string
  status: 'pendente' | 'confirmada' | 'recusada' | 'cancelada' | 'concluida'
  message: string | null
  hours: number | null
  createdAt: string
  updatedAt: string
  opportunity?: Opportunity                                // nas rotas do voluntário
  volunteer?: { id: string; name: string; email: string }  // nas rotas da organização
}

interface OpportunityFacets {
  total: number
  provinces: Record<string, number>
  categories: Record<string, number>
  months: { value: string; count: number }[]   // value: AAAA-MM
}

interface PlatformStats { volunteers: number; organizations: number; hours: number; communities: number }
```

### Rotas

| Método e caminho | Quem | Pedido | Resposta | Regras |
| --- | --- | --- | --- | --- |
| `POST /api/auth/register` | público | `{ name, email, password, role, acceptTerms: true }` | 201 `Session` | RN-01 a RN-04 |
| `POST /api/auth/login` | público | `{ email, password }` | 200 `Session` | RN-05 |
| `POST /api/auth/refresh` | público | `{ refreshToken }` | 200 `{ accessToken, expiresIn, refreshToken }` | RN-06, RN-07 |
| `POST /api/auth/logout` | público | `{ refreshToken }` | 204 | RN-08 |
| `GET /api/auth/me` | sessão | — | 200 `User` | RN-09 |
| `GET /api/categories` | público | — | 200 lista de causas | secção 5 |
| `GET /api/provinces` | público | — | 200 lista de 21 nomes | secção 5 |
| `GET /api/opportunities` | público | `?q&category&province&month&commitment&organization&available&upcoming&limit&offset` | 200 `Opportunity[]` | RN-24, RN-50 a RN-52 |
| `GET /api/facets` | público | — | 200 `OpportunityFacets` | RN-53 |
| `GET /api/opportunities/:id` | público | — | 200 `Opportunity` | 404 se não existe |
| `GET /api/stats` | público | — | 200 `PlatformStats` | RN-55 |
| `GET /api/me/stats` | sessão | — | 200 números do painel | RN-56, RN-57 |
| `GET /api/me/recommendations` | sessão | `?limit` | 200 `Opportunity[]` | RN-54 |
| `POST /api/applications` | voluntário | `{ opportunityId, message? }` | 201 `Application` com `opportunity` | RN-31 a RN-38 |
| `GET /api/me/applications` | voluntário | `?status=pendente,confirmada&upcoming=true` | 200 `Application[]` com `opportunity` | RN-56 |
| `POST /api/applications/:id/cancel` | voluntário | — | 200 `Application` | RN-39, RN-42 |
| `GET /api/me/opportunities` | organização | — | 200 `Opportunity[]` com `applications: Record<status, number>` | RN-57 |
| `POST /api/opportunities` | organização | campos da [secção 5](#oportunidade) | 201 `Opportunity` | RN-20 a RN-22 |
| `PATCH /api/opportunities/:id` | organização dona | qualquer subconjunto dos campos (pelo menos um) | 200 `Opportunity` | RN-23, RN-26 |
| `DELETE /api/opportunities/:id` | organização dona | — | 204 | RN-25, RN-26 |
| `GET /api/opportunities/:id/applications` | organização dona | — | 200 `Application[]` com `volunteer` | RN-26, RN-43 |
| `POST /api/applications/:id/confirm` | organização dona | — | 200 `Application` | RN-40, RN-42 |
| `POST /api/applications/:id/reject` | organização dona | — | 200 `Application` | RN-40, RN-42 |
| `POST /api/applications/:id/complete` | organização dona | `{ hours }` | 200 `Application` | RN-40 a RN-42 |
| `GET /health` · `GET /ready` | público | — | 200; `/ready` responde 503 sem base de dados | — |

No Express, as rotas fixas declaram-se antes das rotas com parâmetro (`:id`) do mesmo caminho; caso contrário, a fixa nunca é alcançada.

---

## 9. Requisitos não funcionais

- **Consistência:** as regras que protegem os dados (vagas, estados, unicidade) garantem-se na base de dados: restrições `CHECK`, índices únicos, chaves estrangeiras e UPDATEs condicionais. Violações conhecidas (email repetido, candidatura repetida) tornam-se 409, nunca 500.
- **Esquema:** só por migrações versionadas. A migração inicial cria as 6 causas e activa a extensão `unaccent`. Datas e horas em `timestamptz`.
- **Desempenho:** índices nas colunas filtradas e ordenadas (data das oportunidades, organização + data, candidaturas por voluntário). Nada de uma query por linha: relações carregadas com JOIN.
- **Configuração:** por variáveis de ambiente validadas no arranque (base de dados, segredo JWT com 32+ bytes, origens CORS, limites). A API não arranca com uma configuração inválida e diz qual é o problema.
- **Operação:** `/health` (o processo responde) e `/ready` (a base de dados responde); documentação OpenAPI em `/api/docs`; porta 3001 por omissão (o frontend usa a 3000).
- **Língua:** mensagens de erro e de validação em português.
- **Testes:** os critérios da secção 11 cobertos por testes e2e contra PostgreSQL real, cada ficheiro numa base de dados própria, criada e apagada pelo teste.

---

## 10. Dados de demonstração

A seed (`npm run seed`) cria, com datas a contar do dia em que corre:

- **Contas para entrar**, com a palavra-passe `kamba2026`:
  - `voluntario@example.com`, Ana Domingos: 1 participação concluída (6 horas), 1 confirmada e 1 pendente;
  - `organizacao@example.com`, que gere a organização "Mar Limpo Angola".
- **8 organizações:** Mar Limpo Angola (ML), Associação Saber Mais (SM), Saúde Para Todos (ST), Lar Esperança (LE), Bola na Rede (BR), Rede Solidária Huíla (RS), Verde Maiombe (VM) e Letras de Esperança (LH).
- **9 oportunidades:** as 8 do mock do frontend (`server/utils/mock-data.ts`), com as mesmas vagas ocupadas, e uma já passada com participações concluídas, para haver horas e histórico.
- **Uma oportunidade cheia** (a campanha de saúde em Viana, 25 de 25 vagas), para se ver o "Vagas esgotadas".
- **Cerca de 45 voluntários** cujas candidaturas preenchem as vagas ocupadas, para que `spotsTaken` corresponda a candidaturas reais.

`npm run seed -- --reset` apaga os dados e volta a criá-los.

---

## 11. Critérios de aceitação

Cada critério deve ter um teste automático.

| # | Dado | Quando | Então |
| --- | --- | --- | --- |
| CA-01 | um email já registado | alguém se regista com ele, noutras maiúsculas | 409 e nenhuma conta nova (RN-02) |
| CA-02 | um registo de organização | o pedido é aceite | existem a conta e a organização, e `/api/auth/me` mostra a organização (RN-03) |
| CA-03 | uma conta existente | o login falha por email desconhecido ou por palavra-passe errada | as duas respostas são iguais (RN-05) |
| CA-04 | um refresh token já trocado | volta a ser usado | 401, e o token mais recente dessa sessão também deixa de funcionar (RN-07) |
| CA-05 | uma oportunidade com 1 vaga | dois voluntários candidatam-se ao mesmo tempo | um recebe 201, o outro 409 "Vagas esgotadas", e `spotsTaken` é 1 (RN-32) |
| CA-06 | uma candidatura pendente | o voluntário volta a candidatar-se | 409 "Já te candidataste a esta oportunidade" (RN-36) |
| CA-07 | uma candidatura pendente | o voluntário cancela-a | estado `cancelada`, a vaga é libertada e pode candidatar-se de novo (RN-31, RN-39) |
| CA-08 | uma candidatura cancelada | o voluntário tenta cancelá-la outra vez | 409 com o motivo (RN-42) |
| CA-09 | uma oportunidade pontual que já passou | um voluntário candidata-se | 409 "Esta oportunidade já decorreu" (RN-37) |
| CA-10 | uma conta `organizacao` | tenta candidatar-se | 403 (RN-35) |
| CA-11 | uma conta `voluntario` | tenta publicar uma oportunidade | 403 (RN-20) |
| CA-12 | duas organizações A e B | B tenta ver, editar ou avaliar as candidaturas de uma oportunidade de A | 404 (RN-26) |
| CA-13 | uma oportunidade com 42 vagas ocupadas | a organização muda `spots` para 10 | 409 e nada muda (RN-23) |
| CA-14 | uma oportunidade com voluntários inscritos | a organização tenta apagá-la | 409; depois de recusar todos, 204 (RN-25) |
| CA-15 | uma candidatura confirmada a uma acção pontual daqui a um mês | a organização tenta concluí-la | 409 (RN-41) |
| CA-16 | a oportunidade "Campanha de rastreio de saúde" | se pesquisa `q=saude` | aparece nos resultados (RN-50) |
| CA-17 | um pedido com `?category=&province=` | a lista é pedida | 200, como sem filtros (RN-51) |
| CA-18 | um pedido com `?category=xpto` ou `?month=2026-13` | a lista é pedida | 400 com o campo na mensagem |
| CA-19 | uma data de oportunidade anterior a hoje, ou `2027-02-30` | a organização publica | 400 (RN-22) |
| CA-20 | qualquer resposta com dados de uma conta | é inspeccionada | não contém o hash da palavra-passe (RN-70) |

---

## 12. Fora do âmbito

Não fazem parte desta versão (podem vir depois):

- recuperação da palavra-passe e confirmação do email (precisam de envio de emails);
- notificações (email, SMS ou push) quando uma candidatura muda de estado;
- imagens das oportunidades e logótipos das organizações;
- página pública de cada organização;
- conta de administrador e moderação de conteúdos;
- mensagens entre voluntários e organizações;
- certificados de horas de voluntariado;
- outras línguas além do português.
