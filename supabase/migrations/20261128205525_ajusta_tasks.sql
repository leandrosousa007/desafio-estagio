-- Ajustes na tabela tasks

-- created_at passa a guardar o fuso horário (timestamp with time zone).
-- Os valores já existentes são interpretados no fuso do banco (UTC no Supabase).
ALTER TABLE tasks
ALTER COLUMN created_at TYPE timestamp with time zone;

-- Índice para listar as tarefas ordenadas por data de criação.
CREATE INDEX IF NOT EXISTS tasks_created_at_idx
ON tasks (created_at DESC);
