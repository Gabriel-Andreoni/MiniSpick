"use server";

import { getSupabaseAdmin } from "../lib/supabaseAdmin";
import { auth } from "@clerk/nextjs/server";

export async function createCoords(formData: FormData) {
    const { userId } = await auth();

    if(!userId) {
        throw new Error("Usuário não autenticado")
    }

    const coords = formData.get('coords');

    if(typeof coords !== 'string') {
        throw new Error('Coordenadas inválidas.');
    }

    const {error} = await getSupabaseAdmin()
        .from('Coords')
        .insert([
            {coords: JSON.parse(coords)}
        ]);

    
    if(error) {
        throw new Error(`Erro ao criar coordenadas: ${error.message}`);
    }
}