import { createClient } from "@supabase/supabase-js";

// Somente servidor: esta chave ignora o RLS. Verifique o usuário do Clerk antes de usar.
export function getSupabaseAdmin() {
  const url = process.env.NEXT_PUBLIC_SUPABASE_URL;
  const secretKey = process.env.SUPABASE_SECRET_KEY;

  if (!url || !secretKey) {
    throw new Error("Variáveis de ambiente do Supabase faltando no servidor");
  }

  return createClient(url, secretKey, {
    auth: { persistSession: false, autoRefreshToken: false },
  });
}
