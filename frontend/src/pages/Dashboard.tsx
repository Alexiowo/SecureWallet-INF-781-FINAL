import { useEffect, useState } from "react";
import api from "../api/api";

import Card from "../components/Card";
import {
    Wallet,
    History,
    ShieldCheck,
} from "lucide-react";

interface WalletResponse {
  balance: number;
  user: {
    id: string;
    fullName: string;
    email: string;
  };
}

interface Transaction {
  id: string;
  type: string;
  amount: number;
  status: string;
  createdAt: string;
}
export default function Dashboard() {

    const [wallet, setWallet] = useState<WalletResponse>();

    const [transactions, setTransactions] = useState<Transaction[]>([]);

    const [loading, setLoading] = useState(true);

    useEffect(() => {

        loadDashboard();

    }, []);

    async function loadDashboard() {

        try {

            const walletResponse =
                await api.get("/wallet");

            const transactionResponse =
                await api.get("/transactions");

            setWallet(walletResponse.data);

            setTransactions(transactionResponse.data);

        } catch (e) {

            console.log(e);

        }

        setLoading(false);

    }

    if (loading) {

        return (

            <h1 className="text-3xl">

                Cargando...

            </h1>



        );

    }

    return (

<div>

    <h1 className="text-4xl font-bold">

        Hola {wallet?.user.fullName} 👋

    </h1>

    <div className="grid grid-cols-1 md:grid-cols-3 gap-6 mt-8">

        <Card
            title="Saldo Disponible"
            value={`Bs ${wallet?.balance}`}
            icon={<Wallet />}
        />

        <Card
            title="Transacciones"
            value={transactions.length}
            icon={<History />}
        />

        <Card
            title="Estado"
            value="Activa"
            icon={<ShieldCheck />}
        />

    </div>

    <div className="bg-white rounded-3xl shadow-lg mt-10 p-8">

        <h2 className="text-2xl font-bold mb-6">

            Últimos movimientos

        </h2>

        {

            transactions.slice(0,5).map(transaction=>(

                <div
                    key={transaction.id}
                    className="flex justify-between border-b py-4"
                >

                    <div>

                        <p className="font-semibold">

                            {transaction.type}

                        </p>

                        <p className="text-gray-500">

                            {new Date(transaction.createdAt).toLocaleString()}

                        </p>

                    </div>

                    <p className="font-bold text-violet-700">

                        Bs {transaction.amount}

                    </p>

                </div>

            ))

        }

    </div>

</div>

);

}