import { beforeEach, describe, expect, it, vi } from "vitest";

const { auth, from, insert, select } = vi.hoisted(() => ({
  auth: vi.fn(),
  from: vi.fn(),
  insert: vi.fn(),
  select: vi.fn(),
}));

vi.mock("@clerk/nextjs/server", () => ({ auth }));
vi.mock("@/app/lib/supabaseAdmin", () => ({
  getSupabaseAdmin: () => ({ from }),
}));

import { CreateFicha } from "@/app/actions/createFicha";

function fichaForm(overrides: Record<string, string | null> = {}) {
  const fields: Record<string, string | null> = {
    "qnt-cana": "120",
    "canas-perdidas": "8",
    "metros-colhidos": "50",
    "qualidade-solo": "Bom",
    avaliador: "Maria",
    turno: "Manhã",
    coord_id: "3",
    porcentagemCanas: "0.26",
    ...overrides,
  };
  const formData = new FormData();

  for (const [name, value] of Object.entries(fields)) {
    if (value !== null) formData.append(name, value);
  }

  return formData;
}

describe("CreateFicha", () => {
  beforeEach(() => {
    auth.mockResolvedValue({ userId: "user_1" });
    from.mockReturnValue({ insert });
    insert.mockReturnValue({ select });
    select.mockResolvedValue({ error: null });
  });

  it("salva a ficha com todos os campos e o usuário logado", async () => {
    await CreateFicha(fichaForm());

    expect(from).toHaveBeenCalledWith("Ficha");
    expect(insert).toHaveBeenCalledWith([
      {
        canas_colhidas: "120",
        canas_perdidas: "8",
        metros_colhidos: 50,
        qualidade_solo: "Bom",
        avaliador: "Maria",
        turno: "Manhã",
        coords_id: "3",
        porcentagemCanas: 0.26,
        userID: "user_1",
      },
    ]);
  });

  it("aceita vírgula decimal nos metros e na porcentagem", async () => {
    await CreateFicha(
      fichaForm({ "metros-colhidos": "50,5", porcentagemCanas: "1,75" })
    );

    expect(insert).toHaveBeenCalledWith([
      expect.objectContaining({ metros_colhidos: 50.5, porcentagemCanas: 1.75 }),
    ]);
  });

  it("usa 0 quando a porcentagem não é enviada", async () => {
    await CreateFicha(fichaForm({ porcentagemCanas: null }));

    expect(insert).toHaveBeenCalledWith([
      expect.objectContaining({ porcentagemCanas: 0 }),
    ]);
  });

  it.each([
    ["qnt-cana", null, "Canas colhidas"],
    ["qnt-cana", "", "Canas colhidas"],
    ["qnt-cana", "muitas", "Canas colhidas"],
    ["qnt-cana", "1.200", "Canas colhidas"],
    ["qnt-cana", "1.0", "Canas colhidas"],
    ["canas-perdidas", "-8", "Canas perdidas"],
    ["canas-perdidas", "8abc", "Canas perdidas"],
    ["metros-colhidos", null, "Metros colhidos"],
    ["metros-colhidos", "0", "Metros colhidos"],
    ["metros-colhidos", "-50", "Metros colhidos"],
    ["metros-colhidos", "50m", "Metros colhidos"],
    ["metros-colhidos", "Infinity", "Metros colhidos"],
    ["porcentagemCanas", "NaN", "Porcentagem"],
    ["porcentagemCanas", "-1", "Porcentagem"],
    ["coord_id", "undefined", "Talhão inválido"],
    ["coord_id", null, "Talhão inválido"],
  ])("rejeita %s = %j e não grava nada", async (campo, valor, mensagem) => {
    await expect(CreateFicha(fichaForm({ [campo]: valor }))).rejects.toThrow(
      mensagem
    );
    expect(from).not.toHaveBeenCalled();
  });

  it("recusa quem não está logado e não grava nada", async () => {
    auth.mockResolvedValue({ userId: null });

    await expect(CreateFicha(fichaForm())).rejects.toThrow("não autenticado");
    expect(from).not.toHaveBeenCalled();
  });

  it("repassa o erro do Supabase", async () => {
    select.mockResolvedValue({ error: { message: "tabela indisponível" } });

    await expect(CreateFicha(fichaForm())).rejects.toThrow(
      "Erro ao criar a ficha: tabela indisponível"
    );
  });
});
