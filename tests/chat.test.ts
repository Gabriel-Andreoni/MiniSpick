import { beforeEach, describe, expect, it, vi } from "vitest";

const m = vi.hoisted(() => ({
  currentUser: vi.fn(),
  auth: vi.fn(),
  from: vi.fn(),
  insert: vi.fn(),
  single: vi.fn(),
  limit: vi.fn(),
  publish: vi.fn(),
  getChannel: vi.fn(),
}));

vi.mock("@clerk/nextjs/server", () => ({
  auth: m.auth,
  currentUser: m.currentUser,
}));
vi.mock("@/app/lib/supabaseAdmin", () => ({
  getSupabaseAdmin: () => ({ from: m.from }),
}));
vi.mock("@/app/lib/ablyServer", () => ({
  getAblyServer: () => ({ channels: { get: m.getChannel } }),
}));

import { getMessages } from "@/app/actions/getMessages";
import { sendMessage } from "@/app/actions/sendMessage";
import { mergeMessages } from "@/app/lib/chat";

const message = (id: number) => ({
  id,
  created_at: "2027-01-01T12:00:00Z",
  user_id: "user_1",
  user_name: "Maria",
  content: `mensagem ${id}`,
});

beforeEach(() => {
  m.auth.mockResolvedValue({ userId: "user_1" });
  m.currentUser.mockResolvedValue({
    id: "user_1",
    fullName: "Maria",
    username: null,
    emailAddresses: [],
  });
  m.from.mockReturnValue({
    insert: m.insert,
    select: () => ({ order: () => ({ limit: m.limit }) }),
  });
  m.insert.mockReturnValue({ select: () => ({ single: m.single }) });
  m.single.mockResolvedValue({ data: message(1), error: null });
  m.getChannel.mockReturnValue({ publish: m.publish });
  m.publish.mockResolvedValue(undefined);
});

describe("sendMessage", () => {
  it("salva com o autor do Clerk e publica a mensagem salva", async () => {
    await expect(sendMessage("  oi  ")).resolves.toEqual(message(1));

    expect(m.from).toHaveBeenCalledWith("chat_messages");
    expect(m.insert).toHaveBeenCalledWith({
      user_id: "user_1",
      user_name: "Maria",
      content: "oi",
    });
    expect(m.getChannel).toHaveBeenCalledWith("chat");
    expect(m.publish).toHaveBeenCalledWith("message", message(1));
  });

  it("recusa quem não está logado", async () => {
    m.currentUser.mockResolvedValue(null);

    await expect(sendMessage("oi")).rejects.toThrow("não autenticado");
    expect(m.insert).not.toHaveBeenCalled();
    expect(m.publish).not.toHaveBeenCalled();
  });

  it.each(["", "   ", "a".repeat(1001)])(
    "recusa mensagem vazia ou longa demais (caso %#)",
    async (text) => {
      await expect(sendMessage(text)).rejects.toThrow("1 a 1000");
      expect(m.insert).not.toHaveBeenCalled();
    }
  );

  it("não publica o que não conseguiu salvar", async () => {
    m.single.mockResolvedValue({ data: null, error: { message: "falhou" } });

    await expect(sendMessage("oi")).rejects.toThrow("falhou");
    expect(m.publish).not.toHaveBeenCalled();
  });

  it("devolve a mensagem salva mesmo se a Ably falhar", async () => {
    const log = vi.spyOn(console, "error").mockImplementation(() => {});
    m.publish.mockRejectedValue(new Error("fora do ar"));

    await expect(sendMessage("oi")).resolves.toEqual(message(1));
    expect(log).toHaveBeenCalled();
    log.mockRestore();
  });
});

describe("getMessages", () => {
  it("devolve as últimas mensagens da mais antiga para a mais nova", async () => {
    m.limit.mockResolvedValue({ data: [message(2), message(1)], error: null });

    await expect(getMessages()).resolves.toEqual([message(1), message(2)]);
    expect(m.limit).toHaveBeenCalledWith(50);
  });

  it("recusa quem não está logado", async () => {
    m.auth.mockResolvedValue({ userId: null });

    await expect(getMessages()).rejects.toThrow("não autenticado");
    expect(m.from).not.toHaveBeenCalled();
  });
});

describe("mergeMessages", () => {
  it("remove repetidas e ordena por id", () => {
    expect(
      mergeMessages([message(3), message(1)], [message(2), message(3)])
    ).toEqual([message(1), message(2), message(3)]);
  });
});
