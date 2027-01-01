# MiniSpick

Aplicação web para auditoria da colheita de cana-de-açúcar. O avaliador escolhe um talhão no mapa, preenche a ficha de perdas e consulta depois os seus apontamentos. A equipe conversa em tempo real em um chat integrado.

## Funcionalidades

- **Mapa de talhões:** polígonos desenhados sobre o OpenStreetMap a partir das coordenadas cadastradas.
- **Ficha de colheita:** canas colhidas e perdidas, metros, qualidade do solo, avaliador e turno, com o indicador de perdas calculado durante o preenchimento.
- **Apontamentos:** lista das fichas enviadas pelo usuário logado.
- **Chat:** mensagens em tempo real, com histórico salvo no banco.
- **Login:** autenticação com Clerk nas páginas `/spick` e `/chat`.

## Tecnologias

Next.js 15 (App Router e Server Actions), React 19, TypeScript, Tailwind CSS 4, Clerk, Supabase (Postgres), Ably, React Leaflet e Vitest.

## Como rodar

Você precisa do Node.js 22.12 ou mais recente e de contas no [Clerk](https://clerk.com), no [Supabase](https://supabase.com) e na [Ably](https://ably.com).

```bash
git clone https://github.com/Gabriel-Andreoni/MiniSpick.git
cd MiniSpick
npm install
cp .env.example .env.local
```

Preencha o `.env.local`:

| Variável | Uso | Vai para o navegador? |
| --- | --- | --- |
| `NEXT_PUBLIC_CLERK_PUBLISHABLE_KEY` | Login | Sim |
| `CLERK_SECRET_KEY` | Validação da sessão | Não |
| `NEXT_PUBLIC_SUPABASE_URL` | Endereço do projeto Supabase | Sim |
| `NEXT_PUBLIC_SUPABASE_ANON_KEY` | Fichas e talhões | Sim |
| `SUPABASE_SECRET_KEY` | Mensagens do chat | Não |
| `ABLY_API_KEY` | Tokens e publicação do chat (permissões Publish e Subscribe) | Não |

Nunca coloque o prefixo `NEXT_PUBLIC_` nas variáveis marcadas com "Não".

### Banco de dados

Execute o SQL de [`supabase/migrations`](supabase/migrations) no SQL Editor do Supabase para criar a tabela `chat_messages`.

As tabelas `Ficha` e `Coords` são anteriores às migrações e ainda não têm um arquivo SQL aqui. O código usa estas colunas:

- `Ficha`: `id`, `created_at`, `canas_colhidas`, `canas_perdidas`, `metros_colhidos`, `qualidade_solo`, `avaliador`, `turno`, `coords_id`, `porcentagemCanas`, `userID`
- `Coords`: `id`, `coords` (JSON com uma lista de pares `[longitude, latitude]`)

Depois, inicie o projeto e abra [http://localhost:3000](http://localhost:3000):

```bash
npm run dev
```

## Comandos

| Comando | O que faz |
| --- | --- |
| `npm run dev` | Servidor de desenvolvimento |
| `npm run build` | Build de produção |
| `npm start` | Executa o build |
| `npm test` | Testes automatizados |
| `npm run lint` | ESLint |

## Como o chat funciona

1. O navegador pede um token em `/api/ably/token`. A rota responde apenas a usuários logados no Clerk, com um token de uma hora que só permite escutar o canal do chat.
2. Ao enviar, a Server Action `sendMessage` identifica o autor pelo Clerk, grava a mensagem no Supabase e a publica na Ably.
3. Ao abrir a página ou voltar de uma queda de conexão, o chat busca as últimas 50 mensagens.

A chave da Ably fica no servidor, e o autor não pode ser forjado pelo navegador. A tabela `chat_messages` tem RLS ativo e nenhuma política, então a chave pública do Supabase não dá acesso a ela.

## Estrutura

```
app/
  actions/      Server Actions (fichas, talhões e mensagens)
  api/          Rota que gera o token da Ably
  chat/         Página do chat
  components/   Componentes da interface
  lib/          Clientes do Supabase e da Ably
  spick/        Página do mapa
supabase/       Migrações SQL
tests/          Testes com Vitest
```

## Licença

[MIT](LICENSE)
