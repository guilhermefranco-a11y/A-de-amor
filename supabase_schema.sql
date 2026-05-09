-- SQL para configurar o banco de dados no Supabase
-- Copie e cole este código no SQL Editor do seu projeto Supabase

-- 1. Criar a tabela de transações
CREATE TABLE IF NOT EXISTS public.transactions (
    id uuid DEFAULT gen_random_uuid() PRIMARY KEY,
    created_at timestamptz DEFAULT now(),
    description text NOT NULL,
    amount numeric NOT NULL,
    date timestamptz DEFAULT now(),
    type text CHECK (type IN ('income', 'expense')) NOT NULL,
    category_id text NOT NULL,
    -- Opcional: Vincular ao usuário autenticado se você usar o Auth do Supabase
    user_id uuid DEFAULT auth.uid()
);

-- 2. Habilitar o Row Level Security (RLS)
ALTER TABLE public.transactions ENABLE ROW LEVEL SECURITY;

-- 3. Criar políticas de acesso (Policies)

-- Permitir leitura apenas dos próprios dados (ou de todos se não estiver usando AUTH)
-- Se você QUER que qualquer um com a Anon Key veja tudo, use o código abaixo:
CREATE POLICY "Permitir leitura anônima para testes" 
ON public.transactions FOR SELECT 
TO anon 
USING (true);

-- Permitir inserção para qualquer pessoa com a Anon Key
CREATE POLICY "Permitir inserção anônima para testes" 
ON public.transactions FOR INSERT 
TO anon 
WITH CHECK (true);

-- Permitir atualização para qualquer pessoa com a Anon Key
CREATE POLICY "Permitir update anônimo para testes" 
ON public.transactions FOR UPDATE 
TO anon 
USING (true);

-- NOTA IMPORTANTE: Para produção com login real, as políticas devem usar (auth.uid() = user_id).
-- Como você está começando, as políticas acima permitem que a Anon Key (configurada no seu .env) 
-- gerencie os dados diretamente.
