import type { ChatMessage } from "../types/Chat";

export const CHAT_CHANNEL = "chat";
export const CHAT_EVENT = "message";
export const CHAT_HISTORY_LIMIT = 50;
export const CHAT_MAX_LENGTH = 1000;

// A mesma mensagem pode chegar pelo histórico, pela Ably e pela resposta do envio.
export function mergeMessages(
  current: ChatMessage[],
  incoming: ChatMessage[]
): ChatMessage[] {
  const byId = new Map<number, ChatMessage>();

  for (const message of [...current, ...incoming]) {
    byId.set(message.id, message);
  }

  return [...byId.values()].sort((a, b) => a.id - b.id);
}
