"use client";

import { FormEvent, useEffect, useRef, useState } from "react";
import Ably from "ably";
import { getMessages } from "../actions/getMessages";
import { sendMessage } from "../actions/sendMessage";
import {
  CHAT_CHANNEL,
  CHAT_EVENT,
  CHAT_MAX_LENGTH,
  mergeMessages,
} from "../lib/chat";
import type { ChatMessage } from "../types/Chat";

export default function Chat() {
  const [messages, setMessages] = useState<ChatMessage[]>([]);
  const [msg, setMsg] = useState("");
  const [sending, setSending] = useState(false);
  const [error, setError] = useState("");
  const listRef = useRef<HTMLDivElement>(null);

  useEffect(() => {
    let active = true;

    async function loadHistory() {
      try {
        const history = await getMessages();
        if (active) setMessages((prev) => mergeMessages(prev, history));
      } catch {
        if (active) setError("Não foi possível carregar as mensagens.");
      }
    }

    const client = new Ably.Realtime({ authUrl: "/api/ably/token" });
    const channel = client.channels.get(CHAT_CHANNEL);

    // Busca o que chegou antes da conexão ou durante uma queda.
    channel.on(["attached", "update"], (change) => {
      if (!change.resumed) loadHistory();
    });

    channel
      .subscribe(CHAT_EVENT, (message) => {
        setMessages((prev) => mergeMessages(prev, [message.data]));
      })
      .catch(() => {
        if (active) setError("Não foi possível conectar ao chat.");
      });

    loadHistory();

    return () => {
      active = false;
      client.close();
    };
  }, []);

  useEffect(() => {
    listRef.current?.scrollTo({ top: listRef.current.scrollHeight });
  }, [messages]);

  async function handleSubmit(event: FormEvent) {
    event.preventDefault();

    if (!msg.trim() || sending) return;

    setSending(true);
    setError("");

    try {
      const saved = await sendMessage(msg);
      setMessages((prev) => mergeMessages(prev, [saved]));
      setMsg("");
    } catch {
      setError("Não foi possível enviar a mensagem. Tente de novo.");
    } finally {
      setSending(false);
    }
  }

  return (
    <div className="w-full h-screen flex justify-center items-center">
      <div className="w-[700px] h-[400px] p-2 flex flex-col bg-white/10">
        <div
          ref={listRef}
          className="w-full h-full flex flex-col gap-2 mb-auto overflow-y-auto"
        >
          {messages.map((m) => (
            <p className="p-2 bg-white/10 text-white break-words" key={m.id}>
              <strong className="text-[#3ECF8E]">{m.user_name}: </strong>
              {m.content}
            </p>
          ))}
        </div>
        {error && (
          <p role="alert" className="p-2 text-red-400">
            {error}
          </p>
        )}
        <form onSubmit={handleSubmit} className="w-full flex justify-evenly">
          <input
            value={msg}
            type="text"
            aria-label="Mensagem"
            maxLength={CHAT_MAX_LENGTH}
            readOnly={sending}
            className="w-11/12 p-2 border border-[#3ECF8E] text-white outline-none"
            onChange={(e) => setMsg(e.target.value)}
          />
          <button
            disabled={sending}
            className="p-2 bg-[#3ECF8E] text-[#121212] cursor-pointer disabled:opacity-50"
          >
            Enviar
          </button>
        </form>
      </div>
    </div>
  );
}
