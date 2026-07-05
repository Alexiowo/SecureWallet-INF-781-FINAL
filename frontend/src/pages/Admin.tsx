import { useEffect, useMemo, useState } from "react";
import api from "../api/api";
import {
    Users,
    ClipboardList,
    Search,
    Shield,
    ShieldCheck,
    ShieldX,
    Lock,
    Unlock,
    UserCircle2,
} from "lucide-react";

interface User {
    id: string;
    fullName: string;
    email: string;
    phone: string;
    role: string;
    mfaEnabled: boolean;
    isBlocked: boolean;
}

interface AuditLog {
    id: string;
    userId: string;
    userEmail: string;
    event: string;
    ip: string;
    userAgent: string;
    createdAt: string;
}

export default function Admin() {

    const [tab, setTab] = useState<"users" | "logs">("users");

    const [users, setUsers] = useState<User[]>([]);
    const [logs, setLogs] = useState<AuditLog[]>([]);
    const [search, setSearch] = useState("");

    useEffect(() => {
        loadUsers();
        loadLogs();
    }, []);

    async function loadUsers() {
        try {
            const { data } = await api.get("/admin/users");
            setUsers(data);
        } catch (e) {
            console.log(e);
        }
    }

    async function loadLogs() {
        try {
            const { data } = await api.get("/admin/audit-logs");
            setLogs(data);
        } catch (e) {
            console.log(e);
        }
    }

    async function blockUser(id: string) {
        try {
            await api.patch(`/admin/users/${id}/block`);
            loadUsers();
        } catch (e) {
            console.log(e);
        }
    } function getEvent(event: string) {

        switch (event) {

            case "LOGIN_SUCCESS":
                return "🔐 Inicio de sesión";

            case "LOGIN_FAILED":
                return "❌ Login fallido";

            case "TRANSFER":
                return "💸 Transferencia";

            case "TOPUP":
                return "💰 Recarga";

            case "BLOCK_USER":
                return "🚫 Usuario bloqueado";

            case "UNBLOCK_USER":
                return "✅ Usuario desbloqueado";

            case "MFA_ENABLED":
                return "🛡 MFA activado";

            default:
                return event;
        }

    }

    const filteredUsers = useMemo(() => {
        return users.filter(
            (u) =>
                u.fullName.toLowerCase().includes(search.toLowerCase()) ||
                u.email.toLowerCase().includes(search.toLowerCase())
        );
    }, [users, search]);

    return (

        <div className="space-y-8">

            <h1 className="text-5xl font-bold flex items-center gap-3">

                👨‍💼 Administración

            </h1>

            <div className="flex gap-3 mb-2">

                <button
                    onClick={() => setTab("users")}
                    className={`px-6 py-3 rounded-xl font-semibold transition ${tab === "users"
                            ? "bg-gradient-to-r from-violet-600 to-purple-500 text-white"
                            : "bg-white"
                        }`}
                >
                    👥 Usuarios
                </button>

                <button
                    onClick={() => setTab("logs")}
                    className={`px-6 py-3 rounded-xl font-semibold transition ${tab === "logs"
                            ? "bg-gradient-to-r from-violet-600 to-purple-500 text-white"
                            : "bg-white"
                        }`}
                >
                    📋 Auditoría
                </button>

            </div>

            {/* USUARIOS */}

            {tab === "users" && (

               <div className="bg-white rounded-3xl shadow-xl border border-slate-200 overflow-hidden">

                    <div className="p-8 flex justify-between items-center">
                        <div>

                            <h2 className="text-4xl font-bold flex items-center gap-3">

                                <Users className="text-violet-600" size={36} />

                                Usuarios registrados

                            </h2>

                            <p className="text-slate-500 mt-1">

                                Administra cuentas, roles y estados del sistema.

                            </p>

                        </div>

                        <div className="relative">

                            <Search
                                className="absolute left-3 top-3 text-slate-400"
                                size={18}
                            />

                            <input
                                type="text"
                                placeholder="Buscar usuario..."
                                value={search}
                                onChange={(e) => setSearch(e.target.value)}
                                className="pl-10 pr-4 py-3 rounded-xl border border-slate-300 focus:outline-none focus:ring-2 focus:ring-violet-500 w-72"
                            />

                        </div>

                    </div>
                    

                        <table className="w-full">

                            <thead className="bg-gradient-to-r from-violet-600 to-purple-500 text-white">

                                <tr>

                                    <th className="p-4 text-left">Usuario</th>

                                    <th className="text-left">Rol</th>

                                    <th className="text-center">MFA</th>

                                    <th className="text-center">Estado</th>

                                    <th className="text-center">Acción</th>

                                </tr>

                            </thead>

                            <tbody>

                                {filteredUsers.map((user) => (

                                    <tr
                                        key={user.id}
                                        className="border-b hover:bg-slate-50 transition"
                                    >

                                        {/* Usuario */}

                                        <td className="p-5">

                                            <div className="flex items-center gap-4">

                                                <div className="w-12 h-12 rounded-full bg-gradient-to-r from-violet-600 to-purple-500 flex items-center justify-center text-white font-bold text-lg">

                                                    {user.fullName.charAt(0).toUpperCase()}

                                                </div>

                                                <div>

                                                    <h3 className="font-bold text-slate-800">

                                                        {user.fullName}

                                                    </h3>

                                                    <p className="text-slate-500 text-sm">

                                                        {user.email}

                                                    </p>

                                                </div>

                                            </div>

                                        </td>

                                        {/* Rol */}

                                        <td>

                                            <span
                                                className={`px-3 py-1 rounded-full text-sm font-bold ${user.role === "ADMIN"
                                                    ? "bg-violet-100 text-violet-700"
                                                    : "bg-sky-100 text-sky-700"
                                                    }`}
                                            >

                                                {user.role}

                                            </span>

                                        </td>

                                        {/* MFA */}

                                        <td className="text-center">

                                            {user.mfaEnabled ? (

                                                <span className="inline-flex items-center gap-2 bg-green-100 text-green-700 px-3 py-1 rounded-full font-semibold">

                                                    <ShieldCheck size={16} />

                                                    Activo

                                                </span>

                                            ) : (

                                                <span className="inline-flex items-center gap-2 bg-red-100 text-red-600 px-3 py-1 rounded-full font-semibold">

                                                    <ShieldX size={16} />

                                                    Inactivo

                                                </span>

                                            )}

                                        </td>

                                        {/* Estado */}

                                        <td className="text-center">

                                            {user.isBlocked ? (

                                                <span className="inline-flex items-center gap-2 bg-red-100 text-red-600 px-3 py-1 rounded-full font-semibold">

                                                    🔴 Bloqueado

                                                </span>

                                            ) : (

                                                <span className="inline-flex items-center gap-2 bg-green-100 text-green-700 px-3 py-1 rounded-full font-semibold">

                                                    🟢 Activo

                                                </span>

                                            )}

                                        </td>

                                        {/* Acción */}

                                        <td className="text-center">

                                            <button

                                                onClick={() => blockUser(user.id)}

                                                className={`inline-flex items-center gap-2 px-5 py-2 rounded-xl text-white font-semibold transition-all ${user.isBlocked
                                                    ? "bg-green-500 hover:bg-green-600"
                                                    : "bg-red-500 hover:bg-red-600"
                                                    }`}

                                            >

                                                {user.isBlocked ? (

                                                    <>

                                                        <Unlock size={18} />

                                                        Desbloquear

                                                    </>

                                                ) : (

                                                    <>

                                                        <Lock size={18} />

                                                        Bloquear

                                                    </>

                                                )}

                                            </button>

                                        </td>

                                    </tr>

                                ))}

                            </tbody>

                        </table>

                    

                    <div className="mt-4 text-slate-500">

                        Mostrando <b>{filteredUsers.length}</b> usuarios registrados.

                    </div>

                </div>

            )}
            {/* ================= AUDITORÍA ================= */}

            {tab === "logs" && (

                <div className="bg-white rounded-3xl shadow-xl p-8">

                    <div className="flex justify-between items-center mb-8">

                        <div>

                            <h2 className="text-2xl font-bold flex items-center gap-2">

                                <ClipboardList className="text-violet-600" />

                                Registro de Auditoría

                            </h2>

                            <p className="text-slate-500 mt-1">

                                Historial de actividades realizadas dentro del sistema.

                            </p>

                        </div>

                    </div>

                    <div className="overflow-hidden rounded-2xl border border-slate-200">

                        <table className="w-full">

                            <thead className="bg-gradient-to-r from-violet-600 to-purple-500 text-white">

                                <tr>

                                    <th className="p-4 text-left">Usuario</th>

                                    <th className="text-left">Acción</th>

                                    <th className="text-center">IP</th>

                                    <th className="text-center">Fecha</th>

                                </tr>

                            </thead>

                            <tbody>

                                {logs.map((log) => (

                                    <tr
                                        key={log.id}
                                        className="border-b hover:bg-slate-50 transition"
                                    >

                                        {/* Usuario */}

                                        <td className="p-5 font-semibold">

                                            {log.userEmail}

                                        </td>

                                        {/* Acción */}

                                        <td>

                                            <span
                                                className={`px-4 py-2 rounded-full text-sm font-semibold ${(log.event || "").includes("LOGIN")
                                                    ? "bg-blue-100 text-blue-700"
                                                    : (log.event || "").includes("TRANSFER")
                                                        ? "bg-green-100 text-green-700"
                                                        : (log.event || "").includes("BLOCK")
                                                            ? "bg-red-100 text-red-700"
                                                            : (log.event || "").includes("MFA")
                                                                ? "bg-yellow-100 text-yellow-700"
                                                                : "bg-gray-100 text-gray-700"
                                                    }`}
                                            >
                                                {getEvent(log.event)}
                                            </span>

                                        </td>

                                        {/* IP */}

                                        <td className="text-center font-mono text-slate-600">

                                            {log.ip}
                                        </td>

                                        {/* Fecha */}

                                        <td className="text-center text-slate-600">

                                            {new Date(log.createdAt).toLocaleString("es-BO")}

                                        </td>

                                    </tr>

                                ))}

                            </tbody>

                        </table>

                    </div>

                    <div className="mt-4 text-slate-500">

                        Total de registros: <b>{logs.length}</b>

                    </div>

                </div>

            )}

        </div>

    );
}