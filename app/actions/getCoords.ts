"use server"

import { getSupabaseAdmin } from "../lib/supabaseAdmin";
import { auth } from "@clerk/nextjs/server";

export async function GetCoords() {
   const { userId } = await auth();

   if(!userId) {
    throw new Error("Usuário não autenticado");
   }

   const {data, error} = await getSupabaseAdmin()
   .from("Coords")
   .select("*");
   
   if(error) {
    throw new Error(`Erro ao buscar coordenadas: ${error.message}`);
   }

   return data;
}