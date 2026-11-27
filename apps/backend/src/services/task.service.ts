import { supabase } from '../config/supabase'; 
import type {Task} from '../types/task.types';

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
        .select('*');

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
        .single();

    if (error) {
        throw new Error(`Erro ao completar a tarefa: ${error.message}`);
    }

    return data;
}
