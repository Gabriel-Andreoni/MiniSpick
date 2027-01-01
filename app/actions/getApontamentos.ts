"use server"

import { getSupabaseAdmin } from "../lib/supabaseAdmin";
import { auth } from "@clerk/nextjs/server";

export async function GetApontamentos() {
    const {userId} = await auth();

    if(!userId) {
        throw new Error("Usuário não autenticado")
    }

    const {data, error} = await getSupabaseAdmin()
    .from("Ficha")
    .select("*")
    .eq("userID", userId)

    if(error) {
        throw new Error(error.message)
    }

    return data;
}