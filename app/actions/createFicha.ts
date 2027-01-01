"use server"

import { getSupabaseAdmin } from "../lib/supabaseAdmin";
import { parseFichaNumeros, parseNumero } from "../lib/validation";
import { auth } from "@clerk/nextjs/server";

export async function CreateFicha(formData: FormData) {
    const qualidade_solo = formData.get('qualidade-solo')
    const avaliador = formData.get("avaliador")
    const turno = formData.get("turno")
    const coords_id = formData.get("coord_id")
    const { userId } = await auth();

    if(!userId) {
        throw new Error("Usuário não autenticado")
    }

    const numeros = parseFichaNumeros(formData)

    if(!Number.isSafeInteger(parseNumero(coords_id))) {
        throw new Error("Talhão inválido")
    }

    const {error} = await getSupabaseAdmin()
    .from("Ficha")
    .insert([
        {
            ...numeros,
            qualidade_solo: qualidade_solo,
            avaliador: avaliador,
            turno: turno,
            coords_id: coords_id,
            userID: userId
        }
    ])
    .select()

    if(error) {
        throw new Error(`Erro ao criar a ficha: ${error.message}`)
    }
}