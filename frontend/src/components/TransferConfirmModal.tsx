import { useState } from "react";

interface Props {

  open: boolean;

  onClose: () => void;

  onConfirm: (code: string) => void;

}

export default function TransferConfirmModal({

  open,

  onClose,

  onConfirm,

}: Props) {

  const [code, setCode] = useState("");

  if (!open) return null;

  return (

    <div className="fixed inset-0 bg-black/40 flex items-center justify-center z-50">

      <div className="bg-white rounded-3xl p-8 w-[420px]">

        <h2 className="text-2xl font-bold mb-6">

          🔐 Confirmar transferencia

        </h2>

        <p className="text-gray-500 mb-5">

          Ingrese el código generado por Google Authenticator.

        </p>

        <input

          type="text"

          placeholder="123456"

          className="border rounded-xl w-full p-4"

          value={code}

          onChange={(e)=>setCode(e.target.value)}

        />

        <div className="flex justify-end gap-3 mt-8">

          <button

            onClick={onClose}

            className="px-5 py-3 rounded-xl bg-gray-200"

          >

            Cancelar

          </button>

          <button

            onClick={()=>onConfirm(code)}

            className="px-5 py-3 rounded-xl bg-violet-600 text-white"

          >

            Confirmar

          </button>

        </div>

      </div>

    </div>

  );

}