"use server";

import { currentUser } from "@clerk/nextjs/server";
import { getAblyServer } from "../lib/ablyServer";
import { CHAT_CHANNEL, CHAT_EVENT, CHAT_MAX_LENGTH } from "../lib/chat";
import { getSupabaseAdmin } from "../lib/supabaseAdmin";
import type { ChatMessage } from "../types/Chat";

export async function sendMessage(text: string): Promise<ChatMessage> {
  const user = await currentUser();

  if (!user) {
    throw new Error("Usuário não autenticado");
  }

  const content = typeof text === "string" ? text.trim() : "";

  if (!content || content.length > CHAT_MAX_LENGTH) {
    throw new Error(`A mensagem deve ter de 1 a ${CHAT_MAX_LENGTH} caracteres`);
  }

  // O autor vem do Clerk, não do navegador, para ninguém enviar em nome de outro.
  const { data, error } = await getSupabaseAdmin()
    .from("chat_messages")
    .insert({
      user_id: user.id,
      user_name:
        user.fullName ||
        user.username ||
        user.emailAddresses[0]?.emailAddress ||
        "Usuário",
      content,
    })
    .select("id, created_at, user_id, user_name, content")
    .single();

  if (error) {
    throw new Error(`Erro ao salvar a mensagem: ${error.message}`);
  }

  const message = data as ChatMessage;

  // A mensagem já está salva: falhar aqui faria o usuário reenviar e duplicar.
  try {
    await getAblyServer()
      .channels.get(CHAT_CHANNEL)
      .publish(CHAT_EVENT, message);
  } catch (publishError) {
    console.error("Mensagem salva, mas não publicada na Ably:", publishError);
  }

  return message;
}
