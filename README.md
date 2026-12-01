# Desafio Técnico — Gerenciamento de Tarefas

Sistema de Gerenciamento de Tarefas, desenvolvido como desafio técnico para uma vaga de estágio. Os dados ficam no **Supabase** (PostgreSQL), protegidos por **Row Level Security (RLS)**.

## Funcionalidades

- **Criar tarefa**: cadastra uma tarefa com título; ela começa como não concluída.
- **Listar tarefas**: mostra as tarefas, das mais antigas para as mais recentes.
- **Concluir tarefa**: marca uma tarefa como concluída.
- **Consultar por ID**: busca uma tarefa específica.
- **Excluir tarefa**: remove uma tarefa, **somente se ela estiver concluída**.

## Tecnologias

- Node.js + TypeScript
- Supabase (PostgreSQL, Auth e RLS)
- `@supabase/supabase-js`: cliente para acessar o banco
- Supabase CLI: migrations e geração de tipos
- Git e GitHub

## Pré-requisitos

- Node.js 22.12 ou superior
- npm
- Git
- Uma conta gratuita no [Supabase](https://supabase.com)

## Estrutura do projeto

```
desafio-estagio/
├── supabase/
│   ├── config.jsonc              # configuração do Supabase CLI
│   └── migrations/               # estrutura do banco, em ordem cronológica
│       ├── 20261128204625_create_tasks.sql
│       └── 20261128205525_ajusta_tasks.sql
└── apps/
    └── backend/
        ├── .env.example          # modelo das variáveis de ambiente
        └── src/
            ├── index.ts          # menu interativo no terminal
            ├── config/
            │   └── supabase.ts   # cliente Supabase e autenticação
            ├── services/
            │   └── task.service.ts  # operações com a tabela tasks
            └── types/
                ├── database.ts   # tipos gerados pelo Supabase CLI
                └── task.ts       # tipo Task
```

> Os comandos `npx supabase ...` são executados na **raiz** do projeto.
>
> Os comandos `npm ...` são executados em **`apps/backend`**.

## Configuração

### 1. Clonar o repositório

```bash
git clone https://github.com/leandrosousa007/desafio-estagio.git
cd desafio-estagio
git checkout feature/task-management
```

> O código está na branch `feature/task-management` enquanto a Pull Request não é mesclada.

### 2. Criar o projeto no Supabase

1. Crie um projeto gratuito no Supabase e anote a **senha do banco**.
2. Em **Authentication → Users**, crie um usuário de teste (e-mail e senha), marcando a opção de confirmar o e-mail automaticamente.
3. Em **Project Settings → API**, copie a **Project URL** e a **Publishable Key**.

### 3. Criar a tabela (migrations)

Na raiz do projeto:

```bash
npx supabase login
npx supabase link --project-ref <ref-do-seu-projeto>
npx supabase db push --linked
```

O `<ref-do-seu-projeto>` é o código que aparece na URL do painel: `supabase.com/dashboard/project/<ref>`.

> **Sem o CLI:** também é possível executar os arquivos de `supabase/migrations/` no **SQL Editor** do Supabase, um por vez, em ordem.

### 4. Configurar as variáveis de ambiente

Em `apps/backend`, crie um arquivo `.env` com base no `.env.example`:

```env
SUPABASE_URL=https://<ref-do-seu-projeto>.supabase.co
SUPABASE_PUBLISHABLE_KEY=<sua-publishable-key>
SUPABASE_EMAIL=<email-do-usuario-de-teste>
SUPABASE_PASSWORD=<senha-do-usuario-de-teste>
```

O `.env` está no `.gitignore` e **não deve ser versionado**.

### 5. Instalar e executar

```bash
cd apps/backend
npm install
npm run dev
```

A aplicação faz login com o usuário de teste e abre o menu:

```
===== GERENCIADOR DE TAREFAS =====
1 - Criar tarefa
2 - Listar tarefas
3 - Concluir tarefa
4 - Consultar tarefa por ID
5 - Deletar tarefa
0 - Sair
```

Para verificar os tipos do TypeScript:

```bash
npm run typecheck
```

## Banco de dados

### Tabela `tasks`

| Campo | Tipo | Descrição |
|---|---|---|
| id | UUID | Identificador único, gerado automaticamente |
| title | TEXT | Título da tarefa (obrigatório) |
| completed | BOOLEAN | Se a tarefa foi concluída (padrão: `false`) |
| created_at | TIMESTAMPTZ | Data de criação, com fuso horário (padrão: `now()`) |

Há também um índice em `created_at` para ordenar a listagem.

### Migrations

A estrutura do banco é versionada em `supabase/migrations/`. Cada alteração vira um **novo arquivo**, e migrations já aplicadas não são editadas.

| Migration | O que faz |
|---|---|
| `20261128204625_create_tasks.sql` | Cria a tabela, ativa o RLS e define as permissões e políticas |
| `20261128205525_ajusta_tasks.sql` | Altera `created_at` para `timestamptz` e cria o índice |

Para criar uma nova migration:

```bash
npx supabase migration new nome_da_alteracao
npx supabase db push --linked
```

### Tipos do TypeScript

O arquivo `apps/backend/src/types/database.ts` é **gerado automaticamente** a partir do banco. Sempre que a estrutura mudar, gere-o novamente:

```bash
npx supabase gen types typescript --linked > apps/backend/src/types/database.ts
```

## Segurança — Row Level Security (RLS)

### O que é

O RLS é um recurso do PostgreSQL que controla, linha por linha, o que cada usuário pode ler ou alterar. Com o RLS ativo, nenhuma linha é acessível a menos que uma política permita.

### Por que é importante

A aplicação usa a Publishable Key, que é pública por natureza: qualquer pessoa que a obtenha pode chamar a API do Supabase. Por isso a proteção não pode depender do código da aplicação, e sim do banco. O RLS garante que, mesmo chamando a API diretamente, um usuário só consiga fazer o que as políticas permitem.

### Como foi configurado

- O papel `anon` (visitante sem login) **não tem nenhuma política**. Com o RLS ativo, ele não consegue ler nem alterar nenhuma tarefa.
- O papel `authenticated` (usuário logado) recebe `SELECT`, `INSERT`, `UPDATE` e `DELETE`, limitados pelas políticas:

| Operação | Política | Regra |
|---|---|---|
| SELECT | Listar tarefas | Usuários autenticados podem ler todas as tarefas |
| INSERT | Criar tarefas | Usuários autenticados podem criar tarefas |
| UPDATE | Atualizar tarefas | Usuários autenticados podem atualizar tarefas |
| DELETE | Deletar tarefas | Somente tarefas com `completed = true` podem ser excluídas |

A regra de excluir apenas tarefas concluídas é validada **no código e no banco**: a política de DELETE garante a regra mesmo que alguém chame a API sem passar pela aplicação.

Como permitido pelo desafio, não há controle individual por usuário: todos os usuários autenticados veem as mesmas tarefas.