import { auth } from "@clerk/nextjs/server";
import { getAblyServer } from "@/app/lib/ablyServer";
import { CHAT_CHANNEL } from "@/app/lib/chat";

export const dynamic = "force-dynamic";

const ONE_HOUR_MS = 60 * 60 * 1000;
const headers = { "Cache-Control": "no-store" };

export async function GET() {
  const { userId } = await auth();

  if (!userId) {
    return Response.json({ error: "Não autenticado" }, { status: 401, headers });
  }

  try {
    // O navegador só escuta; quem publica é o servidor, em sendMessage.
    const tokenRequest = await getAblyServer().auth.createTokenRequest({
      clientId: userId,
      ttl: ONE_HOUR_MS,
      capability: { [CHAT_CHANNEL]: ["subscribe"] },
    });

    return Response.json(tokenRequest, { headers });
  } catch (error) {
    console.error("Erro ao gerar token da Ably:", error);
    return Response.json(
      { error: "Não foi possível conectar ao chat" },
      { status: 500, headers }
    );
  }
}
