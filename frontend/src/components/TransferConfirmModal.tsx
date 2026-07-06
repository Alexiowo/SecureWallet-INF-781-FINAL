import { useState, useEffect } from "react";

interface Props {
  open: boolean;
  requireMfa: boolean;
  recipient: string;
  amount: number;
  onClose: () => void;
  onConfirm: (code: string) => void;
}

export default function TransferConfirmModal({
  open,
  requireMfa,
  recipient,
  amount,
  onClose,
  onConfirm,
}: Props) {

  const [code, setCode] = useState("");

  useEffect(() => {
    if (!open) {
      setCode("");
    }
  }, [open]);

  if (!open) return null;

  return (
    <div className="fixed inset-0 bg-black/50 flex justify-center items-center z-50">

      <div className="bg-white rounded-3xl shadow-2xl w-[450px] p-8">

        <h2 className="text-3xl font-bold text-slate-800 mb-4">
          💸 Confirmar transferencia
        </h2>

        <div className="bg-violet-50 rounded-2xl p-5 mb-6">

          <p className="text-slate-600">
            Destinatario
          </p>

          <p className="text-xl font-bold text-violet-700">
            {recipient}
          </p>

          <p className="mt-4 text-slate-600">
            Monto
          </p>

          <p className="text-2xl font-bold">
            Bs. {amount.toFixed(2)}
          </p>

        </div>

        {!requireMfa ? (

          <div className="bg-green-50 border border-green-200 rounded-xl p-4 mb-6">

            <p className="text-green-700">
              ✅ Esta transferencia no requiere autenticación MFA.
            </p>

          </div>

        ) : (

          <>

            <div className="bg-yellow-50 border border-yellow-300 rounded-xl p-4 mb-5">

              <p className="text-yellow-700 font-medium">
                ⚠️ Las transferencias mayores a Bs. 500 requieren autenticación mediante Google Authenticator.
              </p>

            </div>

            <input
              type="text"
              placeholder="Código de 6 dígitos"
              className="border rounded-xl w-full p-4"
              value={code}
              onChange={(e) => setCode(e.target.value)}
            />

          </>

        )}

        <div className="flex justify-end gap-4 mt-8">

          <button
            onClick={onClose}
            className="px-6 py-3 rounded-xl bg-gray-200 hover:bg-gray-300"
          >
            Cancelar
          </button>

          <button
            onClick={() => onConfirm(code)}
            className="px-6 py-3 rounded-xl bg-violet-600 hover:bg-violet-700 text-white"
          >
            Confirmar
          </button>

        </div>

      </div>

    </div>
  );
}