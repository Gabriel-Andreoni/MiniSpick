"use server";

import { auth } from "@clerk/nextjs/server";
import { CHAT_HISTORY_LIMIT } from "../lib/chat";
import { getSupabaseAdmin } from "../lib/supabaseAdmin";
import type { ChatMessage } from "../types/Chat";

export async function getMessages(): Promise<ChatMessage[]> {
  const { userId } = await auth();

  if (!userId) {
    throw new Error("Usuário não autenticado");
  }

  const { data, error } = await getSupabaseAdmin()
    .from("chat_messages")
    .select("id, created_at, user_id, user_name, content")
    .order("id", { ascending: false })
    .limit(CHAT_HISTORY_LIMIT);

  if (error) {
    throw new Error(`Erro ao buscar mensagens: ${error.message}`);
  }

  return (data as ChatMessage[]).reverse();
}
