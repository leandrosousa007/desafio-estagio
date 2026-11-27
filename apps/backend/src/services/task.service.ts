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

//listTasks(): Promise<Task[]>

//completeTask(id: string): Promise<Task>
