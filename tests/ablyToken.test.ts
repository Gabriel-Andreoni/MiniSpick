import { afterEach, beforeEach, describe, expect, it, vi } from "vitest";

const { auth } = vi.hoisted(() => ({ auth: vi.fn() }));

vi.mock("@clerk/nextjs/server", () => ({ auth }));

import { GET } from "@/app/api/ably/token/route";

// Chave fictícia: o token é assinado localmente, sem acessar a Ably.
const SECRET = "segredo-de-teste";

describe("GET /api/ably/token", () => {
  beforeEach(() => vi.stubEnv("ABLY_API_KEY", `app.chave:${SECRET}`));
  afterEach(() => vi.unstubAllEnvs());

  it("responde 401 para quem não está logado", async () => {
    auth.mockResolvedValue({ userId: null });

    expect((await GET()).status).toBe(401);
  });

  it("gera um token do usuário, só de leitura e sem expor a chave", async () => {
    auth.mockResolvedValue({ userId: "user_1" });

    const response = await GET();
    const body = await response.text();
    const token = JSON.parse(body);

    expect(response.status).toBe(200);
    expect(response.headers.get("Cache-Control")).toBe("no-store");
    expect(token.clientId).toBe("user_1");
    expect(token.ttl).toBe(3_600_000);
    expect(JSON.parse(token.capability)).toEqual({ chat: ["subscribe"] });
    expect(body).not.toContain(SECRET);
  });

  it("responde 500 sem detalhes quando falta a chave", async () => {
    const log = vi.spyOn(console, "error").mockImplementation(() => {});
    vi.stubEnv("ABLY_API_KEY", "");
    auth.mockResolvedValue({ userId: "user_1" });

    const response = await GET();

    expect(response.status).toBe(500);
    expect(await response.text()).not.toContain("ABLY_API_KEY");
    log.mockRestore();
  });
});
