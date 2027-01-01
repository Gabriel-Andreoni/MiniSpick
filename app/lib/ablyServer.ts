import Ably from "ably";

// Somente servidor: ABLY_API_KEY não tem NEXT_PUBLIC e nunca vai para o navegador.
export function getAblyServer() {
  const key = process.env.ABLY_API_KEY;

  if (!key) {
    throw new Error("Variável de ambiente ABLY_API_KEY faltando");
  }

  return new Ably.Rest({ key });
}
