"use server";

import { getSupabaseAdmin } from "../lib/supabaseAdmin";
import { parseCoords } from "../lib/validation";
import { auth } from "@clerk/nextjs/server";

export async function createCoords(formData: FormData) {
    const { userId } = await auth();

    if(!userId) {
        throw new Error("Usuário não autenticado")
    }

    const coords = parseCoords(formData.get('coords'));

    const {error} = await getSupabaseAdmin()
        .from('Coords')
        .insert([
            {coords}
        ]);

    
    if(error) {
        throw new Error(`Erro ao criar coordenadas: ${error.message}`);
    }
}