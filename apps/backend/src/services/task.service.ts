import { supabase } from '../config/supabase'; 
import type {Task} from '../types/task';

//Cadastra uma nova tarefa no banco de dados
export async function createTask(title: string): Promise<Task> {
    const taskTitle = title.trim();

    if (!taskTitle) {
        throw new Error('O título da tarefa não pode ser vazio.');
    }

    const { data, error } = await supabase
        .from('tasks')
        .insert({ title: taskTitle })
        .select()
        .single();

    if (error) {
        throw new Error(`Erro ao criar a tarefa: ${error.message}`);
    }

    return data;
}

//Lista todas as tarefas cadastradas no banco de dados
export async function listTasks(): Promise<Task[]> {
    const { data, error } = await supabase
        .from('tasks')
        .select('*')
        .order('created_at', { ascending: true });

    if (error) {
        throw new Error(`Erro ao listar as tarefas: ${error.message}`);
    }

    return data;
}

//Marca uma tarefa como concluída no banco de dados
export async function completeTask(id: string): Promise<Task> {
    const taskId = id.trim();

    if (!taskId) {
        throw new Error('O ID da tarefa não pode ser vazio.');
    }
  
    const { data, error } = await supabase
        .from('tasks')
        .update({completed: true})
        .eq('id', taskId)
        .select()
        .maybeSingle();

    if (error) {
        throw new Error(`Erro ao completar a tarefa: ${error.message}`);
    }

    if (!data) {
        throw new Error('Tarefa não encontrada.');
    }

    return data;
}

//EXTRAS

//Busca uma tarefa pelo ID no banco de dados
export async function getTaskById(id: string): Promise<Task> {
    const taskId = id.trim();

    if (!taskId) {
        throw new Error('O ID da tarefa não pode ser vazio.');
    }

    const { data, error } = await supabase
        .from('tasks')
        .select('*')
        .eq('id', taskId)
        .single();

    if (error) {
        if (error.code === 'PGRST116') {
            throw new Error('Tarefa não encontrada.');
        }

        throw new Error(`Erro ao consultar a tarefa: ${error.message}`);
    }

    return data;
}


export async function deleteTask(id: string): Promise<Task> {
    const task = await getTaskById(id);

    if (!task.completed) {
        throw new Error('Você não pode excluir tarefas que não foram concluídas.');
    }

    const { data, error } = await supabase
        .from('tasks')
        .delete()
        .eq('id', task.id)
        .eq('completed', true)
        .select()
        .maybeSingle();
        
    if (error) {
        throw new Error(`Erro ao excluir a tarefa: ${error.message}`);
    }

    if (!data) {
        throw new Error('Tarefa não encontrada.');
    }

    return data;
}