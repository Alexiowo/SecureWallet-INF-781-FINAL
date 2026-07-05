import { useEffect, useState } from "react";
import api from "../api/api";

interface Transaction {

    id: string;

    type: string;

    amount: number;

    balanceAfter: number;

    status: string;

    confirmed: boolean;

    createdAt: string;

    description: string;

    counterparty?: {

        id: string;

        fullName: string;

        email: string;

    };

}

export default function Transactions() {

    const [transactions, setTransactions] = useState<Transaction[]>([]);

    const [loading, setLoading] = useState(true);

    useEffect(() => {

        loadTransactions();

    }, []);

    async function loadTransactions() {

        try {

            const response = await api.get("/transactions");

            setTransactions(response.data);

        } catch (error) {

            console.log(error);

        }

        setLoading(false);

    }

    if (loading) {

        return <h1 className="text-3xl">Cargando...</h1>;

    }

    return (

        <div>

            <h1 className="text-4xl font-bold mb-8">

                📜 Historial de Transacciones

            </h1>

            <div className="bg-white rounded-3xl shadow-lg overflow-hidden">

                <table className="w-full">

                    <thead className="bg-violet-600 text-white">

                        <tr>

                            <th className="p-4">Tipo</th>

                            <th className="p-4">Destinatario</th>

                            <th className="p-4">Monto</th>

                            <th className="p-4">Estado</th>

                            <th className="p-4">Saldo</th>

                            <th className="p-4">Fecha</th>

                        </tr>

                    </thead>

                    <tbody>

                        {transactions.map((transaction) => (

                            <tr
                                key={transaction.id}
                                className="border-b hover:bg-gray-50"
                            >

                                <td className="p-4 font-semibold">

                                    {transaction.type === "TOPUP"
                                        ? "💰 Recarga"
                                        : "💸 Transferencia"}

                                </td>

                                <td className="text-center">

                                    {transaction.counterparty?.fullName ?? "-"}

                                </td>

                                <td className="text-center font-semibold">

                                    Bs {transaction.amount}

                                </td>

                                <td className="text-center">

                                    <span
                                        className={`px-3 py-1 rounded-full text-white ${transaction.status === "COMPLETED"
                                                ? "bg-green-500"
                                                : "bg-yellow-500"
                                            }`}
                                    >

                                        {transaction.status}

                                    </span>

                                </td>

                                <td className="text-center">

                                    Bs {transaction.balanceAfter}

                                </td>

                                <td className="text-center">

                                    {new Date(transaction.createdAt).toLocaleString()}

                                </td>

                            </tr>

                        ))}

                    </tbody>

                </table>

            </div>

        </div>

    );

}