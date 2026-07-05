import {
    LayoutDashboard,
    Wallet,
    ArrowRightLeft,
    History,
    Shield,
    LogOut,
} from "lucide-react";

import { NavLink, useNavigate } from "react-router-dom";
import api from "../api/api";

export default function Sidebar() {

    const user = JSON.parse(
        localStorage.getItem("user") || "{}"
    );

    const navigate = useNavigate();

    const linkClass = ({ isActive }: { isActive: boolean }) =>
        `flex items-center gap-3 px-4 py-3 rounded-xl transition ${isActive
            ? "bg-violet-600 text-white"
            : "text-slate-700 hover:bg-violet-100"
        }`;

    async function logout() {
        try {
            await api.post("/auth/logout");
        } catch (error) {
            console.error(error);
        }

        localStorage.removeItem("token");
        navigate("/");
    }

    return (
        <aside className="w-72 bg-white shadow-xl min-h-screen p-6">

            <h1 className="text-3xl font-bold text-violet-700 mb-10">
                💳 SecureWallet
            </h1>

            <nav className="space-y-2">

                <NavLink to="/dashboard" className={linkClass}>
                    <LayoutDashboard size={20} />
                    Dashboard
                </NavLink>

                <NavLink to="/wallet" className={linkClass}>
                    <Wallet size={20} />
                    Wallet
                </NavLink>

                <NavLink to="/transfers" className={linkClass}>
                    <ArrowRightLeft size={20} />
                    Transferencias
                </NavLink>

                <NavLink to="/transactions" className={linkClass}>
                    <History size={20} />
                    Historial
                </NavLink>

                {user.role === "ADMIN" && (

                    <NavLink
                        to="/admin"
                        className={linkClass}
                    >
                        <Shield />
                        Administración
                    </NavLink>

                )}

            </nav>

            <button
                onClick={logout}
                className="mt-10 w-full flex items-center justify-center gap-2 bg-red-500 hover:bg-red-600 text-white py-3 rounded-xl"
            >
                <LogOut size={20} />
                Cerrar sesión
            </button>
        </aside>
    );
}