-- Criação da Tabela tasks

CREATE TABLE IF NOT EXISTS public.tasks (
  id UUID PRIMARY KEY NOT NULL DEFAULT gen_random_uuid(),
  title TEXT NOT NULL,
  completed BOOLEAN NOT NULL DEFAULT false,
  created_at TIMESTAMP NOT NULL DEFAULT now()
);

-- Ativa o RLS
ALTER TABLE public.tasks ENABLE ROW LEVEL SECURITY;

-- Concedendo permissões aos usuários autenticados
GRANT SELECT, INSERT, UPDATE, DELETE
ON public.tasks TO authenticated;

-- Define as políticas para listar, criar, atualizar

CREATE POLICY "Listar tarefas"
ON public.tasks
FOR SELECT
TO authenticated
USING (true);

CREATE POLICY "Criar tarefas"
ON public.tasks
FOR INSERT
TO authenticated
WITH CHECK (true);

CREATE POLICY "Atualizar tarefas"
ON public.tasks
FOR UPDATE
TO authenticated
USING (true)
WITH CHECK (true);

CREATE POLICY "Deletar tarefas"
ON public.tasks
FOR DELETE
TO authenticated
USING (completed = true);
