// Regras usadas no formulário, para avisar o usuário, e de novo nas Server
// Actions, porque o navegador pode enviar qualquer coisa.

/** Lê um número sem sinal, com ponto ou vírgula decimal. Devolve NaN se não for um. */
export function parseNumero(valor: unknown): number {
  if (typeof valor !== "string") return NaN;

  const texto = valor.trim().replace(",", ".");
  const numero = /^\d+(\.\d+)?$/.test(texto) ? Number(texto) : NaN;

  return Number.isFinite(numero) ? numero : NaN;
}

function parseQuantidade(valor: unknown, campo: string): string {
  const numero = parseNumero(valor);

  if (!Number.isSafeInteger(numero) || !/^\d+$/.test(String(valor).trim())) {
    throw new Error(
      `${campo}: informe um número inteiro, sem ponto nem vírgula, igual ou maior que zero.`
    );
  }

  // As colunas de quantidade são texto no banco.
  return String(numero);
}

export function parseFichaNumeros(formData: FormData) {
  const canas_colhidas = parseQuantidade(formData.get("qnt-cana"), "Canas colhidas");
  const canas_perdidas = parseQuantidade(formData.get("canas-perdidas"), "Canas perdidas");

  const metros_colhidos = parseNumero(formData.get("metros-colhidos"));

  if (!(metros_colhidos > 0)) {
    throw new Error("Metros colhidos: informe um número maior que zero.");
  }

  const porcentagemCanas = parseNumero(formData.get("porcentagemCanas") ?? "0");

  if (Number.isNaN(porcentagemCanas)) {
    throw new Error("Porcentagem de canas perdidas inválida.");
  }

  return { canas_colhidas, canas_perdidas, metros_colhidos, porcentagemCanas };
}

export type Coordenada = [longitude: number, latitude: number];

function isCoordenada(ponto: unknown): ponto is Coordenada {
  return (
    Array.isArray(ponto) &&
    ponto.length === 2 &&
    ponto.every((valor) => typeof valor === "number") &&
    Math.abs(ponto[0]) <= 180 &&
    Math.abs(ponto[1]) <= 90
  );
}

export function parseCoords(texto: unknown): Coordenada[] {
  let coords: unknown;

  try {
    coords = JSON.parse(typeof texto === "string" ? texto : "");
  } catch {
    coords = null;
  }

  if (!Array.isArray(coords) || !coords.every(isCoordenada)) {
    throw new Error(
      "Coordenadas inválidas. Use uma lista de pares [longitude, latitude], como [[-47.74, -22.75], [-47.73, -22.75], [-47.73, -22.76]]."
    );
  }

  // O último ponto pode repetir o primeiro, como no geojson.io.
  if (new Set(coords.map(String)).size < 3) {
    throw new Error("O talhão precisa de pelo menos 3 pontos diferentes.");
  }

  return coords;
}
