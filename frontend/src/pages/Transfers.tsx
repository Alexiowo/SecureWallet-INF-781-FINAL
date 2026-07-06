import { useState } from "react";
import api from "../api/api";
import TransferConfirmModal from "../components/TransferConfirmModal";

export default function Transfers() {

  const [recipient, setRecipient] = useState("");

  const [amount, setAmount] = useState("");

  const [transferId, setTransferId] = useState("");

  const [modalOpen, setModalOpen] = useState(false);
  const [requireMfa, setRequireMfa] = useState(false);

  async function createTransfer() {


    try {

      const response = await api.post("/transfers", {

        recipient,

        amount: Number(amount),

      });

      setTransferId(response.data.transferId);
      setRequireMfa(Number(amount) > 500);


      setModalOpen(true);

    } catch (error: any) {

      alert(

        error.response?.data?.message ??

        "No se pudo crear la transferencia"

      );

    }

  }

  async function confirmTransfer(code: string) {

    try {

      await api.post(

        `/transfers/${transferId}/confirm`,

        {

          code,

        }

      );

      alert("Transferencia realizada correctamente ✅");

      setModalOpen(false);

      setRecipient("");

      setAmount("");

    } catch (error: any) {

      alert(

        error.response?.data?.message ??

        "Código incorrecto"

      );

    }

  }

  return (

    <>

      <TransferConfirmModal
        open={modalOpen}
        requireMfa={requireMfa}
        recipient={recipient}
        amount={Number(amount)}
        onClose={() => setModalOpen(false)}
        onConfirm={confirmTransfer}
      />

      <div className="max-w-xl">

        <h1 className="text-4xl font-bold mb-8">

          💸 Nueva transferencia

        </h1>

        <div className="bg-white rounded-3xl shadow-lg p-8">

          <div className="mb-5">

            <label>

              Destinatario

            </label>

            <input

              className="border rounded-xl w-full p-4 mt-2"

              value={recipient}

              onChange={(e) => setRecipient(e.target.value)}

            />

          </div>

          <div className="mb-8">

            <label>

              Monto

            </label>

            <input

              type="number"

              className="border rounded-xl w-full p-4 mt-2"

              value={amount}

              onChange={(e) => setAmount(e.target.value)}

            />

          </div>

          <button

            onClick={createTransfer}

            className="bg-violet-600 text-white px-8 py-4 rounded-xl"

          >

            Transferir

          </button>

        </div>

      </div>

    </>

  );

}