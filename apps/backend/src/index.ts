import { createInterface } from 'node:readline/promises';
import { stdin, stdout } from 'node:process';

import { authenticate } from './config/supabase';
import {
    createTask,
    listTasks,
    completeTask,
    deleteTask,
    getTaskById
} from './services/task.service';

const rl = createInterface({
    input: stdin,
    output: stdout
});

/**
 * Exibe as opções disponíveis no gerenciador de tarefas.
 */
function showMenu(): void {
    console.log('\n===== GERENCIADOR DE TAREFAS =====');
    console.log('1 - Criar tarefa');
    console.log('2 - Listar tarefas');
    console.log('3 - Concluir tarefa');
    console.log('4 - Consultar tarefa por ID');
    console.log('5 - Deletar tarefa');
    console.log('0 - Sair');
}


async function main(): Promise<void> {
    await authenticate();

    console.log('Usuário autenticado com sucesso!');

    while (true) {
        showMenu();

        const option = await rl.question('\nEscolha uma opção: ');

        try {
            switch (option.trim()) {
                case '1': {
                    const title = await rl.question('Título da tarefa: ');
                    const task = await createTask(title);

                    console.log('Tarefa criada com sucesso!');
                    console.table([task]);
                    break;
                }

                case '2': {
                    const tasks = await listTasks();

                    if (tasks.length === 0) {
                        console.log('Nenhuma tarefa cadastrada.');
                    } else {
                        console.table(tasks);
                    }

                    break;
                }

                case '3': {
                    const tasks = await listTasks();
                    console.table(tasks);

                    const id = await rl.question('ID da tarefa: ');
                    const task = await completeTask(id);

                    console.log('Tarefa concluída com sucesso!');
                    console.table([task]);
                    break;
                }

                case '4': {
                     const id = await rl.question('ID da tarefa: ');
                    const task = await getTaskById(id);

                    console.log('Tarefa encontrada com sucesso!');
                    console.table([task]);

                    break;
                }

                case '5': {
                    const tasks = await listTasks();
                    console.table(tasks);

                    const id = await rl.question('ID da tarefa: ');
                    const result = await deleteTask(id);

                    console.log('Tarefa excluída com sucesso!');
                    console.table([result]);

                    break;
                }

                case '0':
                    console.log('Encerrando aplicação');
                    return;

                default:
                    console.log('Opção inválida');
            }
        } catch (error) {
            console.error(
                error instanceof Error
                    ? error.message
                    : 'Erro inesperado.'
            );
        }
    }
}

main()
    .catch((error) => {
        console.error(error.message);
        process.exitCode = 1;
    })
    .finally(() => {
        rl.close();
    });