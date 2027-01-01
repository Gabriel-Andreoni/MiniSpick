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

import { createCoords } from "@/app/actions/createCoords";
import { GetApontamentos } from "@/app/actions/getApontamentos";
import { GetCoords } from "@/app/actions/getCoords";

const coords = [[-47.74, -22.75], [-47.73, -22.75], [-47.73, -22.76]];

function coordsForm(texto = JSON.stringify(coords)) {
  const formData = new FormData();
  formData.append("coords", texto);
  return formData;
}

beforeEach(() => {
  auth.mockResolvedValue({ userId: "user_1" });
  from.mockReturnValue({ insert, select });
  insert.mockResolvedValue({ error: null });
});

it("grava o talhão como lista de coordenadas", async () => {
  await createCoords(coordsForm());

  expect(from).toHaveBeenCalledWith("Coords");
  expect(insert).toHaveBeenCalledWith([{ coords }]);
});

it("aceita o último ponto igual ao primeiro, como no geojson.io", async () => {
  const fechado = [...coords, coords[0]];

  await createCoords(coordsForm(JSON.stringify(fechado)));

  expect(insert).toHaveBeenCalledWith([{ coords: fechado }]);
});

it.each([
  ["texto que não é JSON", "abc"],
  ["vazio", ""],
  ["objeto", "{}"],
  ["lista vazia", "[]"],
  ["polígono aninhado", JSON.stringify([coords])],
  ["valor em texto", '[["-47.74", -22.75], [-47.73, -22.75], [-47.73, -22.76]]'],
  ["ponto incompleto", "[[-47.74], [-47.73, -22.75], [-47.73, -22.76]]"],
  ["latitude fora do limite", "[[-47.74, -95], [-47.73, -22.75], [-47.73, -22.76]]"],
  ["só dois pontos diferentes", "[[-47.74, -22.75], [-47.73, -22.75], [-47.74, -22.75]]"],
])("rejeita coordenadas malformadas: %s", async (_nome, texto) => {
  await expect(createCoords(coordsForm(texto))).rejects.toThrow();
  expect(from).not.toHaveBeenCalled();
});

it("lista os talhões", async () => {
  select.mockResolvedValue({ data: [{ id: 1, coords }], error: null });

  await expect(GetCoords()).resolves.toEqual([{ id: 1, coords }]);
});

it("lista só as fichas do usuário logado", async () => {
  const eq = vi.fn().mockResolvedValue({ data: [], error: null });
  select.mockReturnValue({ eq });

  await GetApontamentos();

  expect(from).toHaveBeenCalledWith("Ficha");
  expect(eq).toHaveBeenCalledWith("userID", "user_1");
});

describe("sem login", () => {
  it.each([
    ["createCoords", () => createCoords(coordsForm())],
    ["GetCoords", () => GetCoords()],
    ["GetApontamentos", () => GetApontamentos()],
  ])("%s recusa e não acessa o banco", async (_name, action) => {
    auth.mockResolvedValue({ userId: null });

    await expect(action()).rejects.toThrow("não autenticado");
    expect(from).not.toHaveBeenCalled();
  });
});
