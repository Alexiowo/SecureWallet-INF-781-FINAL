import { useEffect, useState } from "react";
import api from "../api/api";
import { Wallet, PlusCircle } from "lucide-react";

interface WalletResponse {
  balance: number;
  user: {
    id: string;
    fullName: string;
    email: string;
  };
}

export default function WalletPage() {
  const [wallet, setWallet] = useState<WalletResponse | null>(null);
  const [amount, setAmount] = useState("");

  useEffect(() => {
    loadWallet();
  }, []);

  async function loadWallet() {
    try {
      const response = await api.get("/wallet");
      setWallet(response.data);
    } catch (error) {
      console.error(error);
    }
  }

  async function topup() {
    if (!amount || Number(amount) <= 0) {
      alert("Ingrese un monto válido");
      return;
    }

    try {
      await api.post("/wallet/topup", {
        amount: Number(amount),
      });

      alert("Recarga realizada correctamente");

      setAmount("");

      loadWallet();

    } catch (error) {
      console.error(error);
      alert("No se pudo realizar la recarga");
    }
  }

  return (
    <div>

      <h1 className="text-4xl font-bold mb-8">
        Mi Billetera 💳
      </h1>

      <div className="bg-white rounded-3xl shadow-xl p-10">

        <div className="flex justify-between items-center">

          <div>

            <p className="text-gray-500">
              Saldo Disponible
            </p>

            <h2 className="text-5xl font-bold text-violet-700 mt-3">
              Bs {wallet ? wallet.balance : "Cargando..."}
            </h2>

          </div>

          <Wallet
            size={70}
            className="text-violet-600"
          />

        </div>

      </div>

      <div className="bg-white rounded-3xl shadow-xl p-8 mt-10">

        <h2 className="text-2xl font-bold mb-6">

          Recargar saldo

        </h2>

        <input
          type="number"
          placeholder="Monto"
          value={amount}
          onChange={(e) => setAmount(e.target.value)}
          className="border rounded-xl w-full p-4"
        />

        <button
          onClick={topup}
          className="mt-6 bg-violet-600 hover:bg-violet-700 text-white px-8 py-4 rounded-xl flex items-center gap-3"
        >

          <PlusCircle size={22} />

          Recargar

        </button>

      </div>

    </div>
  );
}