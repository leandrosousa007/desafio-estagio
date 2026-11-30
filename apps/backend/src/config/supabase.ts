import 'dotenv/config';
import { createClient } from '@supabase/supabase-js';
import { Database } from '../types/database';

const supabaseUrl = process.env.SUPABASE_URL as string;
const supabaseKey = process.env.SUPABASE_PUBLISHABLE_KEY as string;


if (!supabaseUrl || !supabaseKey) {
  throw new Error('Variáveis de ambiente não configuradas');
}

// Cria uma instância do cliente Supabase
export const supabase = createClient<Database>(supabaseUrl, supabaseKey);


// Função para autenticar o usuário
export async function authenticate() {
    const email = process.env.SUPABASE_EMAIL;
    const password = process.env.SUPABASE_PASSWORD;

    if (!email || !password) {
        throw new Error('Credenciais não configuradas.');
    }

    const { error } = await supabase.auth.signInWithPassword({
        email,
        password
    });

    if (error) {
        throw new Error(`Erro na autenticação: ${error.message}`);
    }
}