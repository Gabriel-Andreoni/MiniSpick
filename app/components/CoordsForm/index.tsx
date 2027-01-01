"use client";

import { Dispatch, FormEvent, SetStateAction, useState } from "react";

import Image from "next/image";

import { createCoords } from "@/app/actions/createCoords";
import { parseCoords } from "@/app/lib/validation";

import CloseIcon from "./img/close-icon.png";

type CoordsFormProps = {
    setCoordsFormOpen: Dispatch<SetStateAction<boolean>>
}

export function CoordsForm({setCoordsFormOpen}:CoordsFormProps) {
  const [erro, setErro] = useState<string>("");

  // onSubmit, e não action: o React limpa o formulário depois de uma action,
  // e o usuário perderia as coordenadas coladas a cada erro.
  async function handleSubmit(event: FormEvent<HTMLFormElement>) {
    event.preventDefault();

    const form = event.currentTarget;
    const formData = new FormData(form);

    try {
      parseCoords(formData.get("coords"));
    } catch (error) {
      setErro((error as Error).message);
      return;
    }

    setErro("");

    try {
      await createCoords(formData);
    } catch {
      setErro("Não foi possível salvar o talhão. Tente novamente.");
      return;
    }

    form.reset();
  }

  return (
    <div className="w-5/5 h-11/12 mt-12 rounded-lg">
      <form
        onSubmit={handleSubmit}
        className="h-full p-4 flex flex-col gap-2 realtive"
      >
        <Image
        onClick={() => setCoordsFormOpen((prevState) => !prevState)}
        className="w-10 h-10 absolute top-4 right-4 cursor-pointer"
        src={CloseIcon} alt="ícone de fechar" />

        <label htmlFor="coord" className="text-[#3ECF8E] font-bold">
          Coordenadas do Talhão
        </label>
        <textarea
          className="w-full h-full p-4 border border-[#3ECF8E] rounded-lg resize-none outline-none text-white"
          id="coord"
          name="coords"
        ></textarea>
        {erro && (
          <p role="alert" className="text-red-400">
            {erro}
          </p>
        )}
        <button className="w-full py-2 border border-[#3ECF8E] text-white rounded-lg cursor-pointer bg-[#3ecf8e1a] transition-all hover:bg-[#3ecf8e34]">
          Montar Talhão
        </button>
      </form>
    </div>
  );
}
