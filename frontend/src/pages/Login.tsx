import { useState } from "react";
import { Link, useNavigate } from "react-router-dom";
import { FiMail, FiLock } from "react-icons/fi";
import api from "../api/api";
import { useEffect } from "react";

export default function Login() {
    const navigate = useNavigate();

    const [email, setEmail] = useState("");
    const [password, setPassword] = useState("");

    const [loading, setLoading] = useState(false);
    const [error, setError] = useState("");

    useEffect(() => {

        if (!error) return;

        const timer = setTimeout(() => {
            setError("");
        }, 5000);

        return () => clearTimeout(timer);

    }, [error]);

    const handleLogin = async (e: React.FormEvent) => {
        e.preventDefault();

        setLoading(true);
        setError("");

        try {
            const response = await api.post("/auth/login", {
                email,
                password,
            });

            // Guardamos el Access Token
            localStorage.setItem("token", response.data.accessToken);
            

            const me = await api.get("/me");

            localStorage.setItem(
                "user",
                JSON.stringify(me.data)
            );

            // Ir al Dashboard
            navigate("/dashboard");
        } catch (err: any) {

            setError(
                err.response?.data?.message ||
                "Error al iniciar sesión"
            );

        } finally {
            setLoading(false);
        }
    };

    return (
        <div className="min-h-screen bg-gradient-to-br from-violet-700 via-indigo-700 to-slate-900 flex items-center justify-center">

            <div className="w-full max-w-md bg-white rounded-3xl shadow-2xl p-10">

                <h1 className="text-4xl font-bold text-center text-slate-800">
                    💳 SecureWallet
                </h1>

                <p className="text-center text-gray-500 mt-3">
                    Bienvenido nuevamente
                </p>

                <form
                    onSubmit={handleLogin}
                    className="mt-8 space-y-5"
                >

                    <div>

                        <label className="text-sm font-medium text-gray-700">
                            Correo electrónico
                        </label>

                        <div className="mt-2 flex items-center border rounded-xl px-4 py-3">

                            <FiMail className="text-gray-400 mr-3" />

                            <input
                                type="email"
                                placeholder="correo@ejemplo.com"
                                className="w-full outline-none"
                                value={email}
                                onChange={(e) =>
                                    setEmail(e.target.value)
                                }
                                required
                            />

                        </div>

                    </div>

                    <div>

                        <label className="text-sm font-medium text-gray-700">
                            Contraseña
                        </label>

                        <div className="mt-2 flex items-center border rounded-xl px-4 py-3">

                            <FiLock className="text-gray-400 mr-3" />

                            <input
                                type="password"
                                placeholder="********"
                                className="w-full outline-none"
                                value={password}
                                onChange={(e) =>
                                    setPassword(e.target.value)
                                }
                                required
                            />

                        </div>

                    </div>

                    {error && (
                        <div className="bg-red-100 text-red-700 p-3 rounded-lg text-center text-sm">
                            {error}
                        </div>
                    )}

                    <button
                        type="submit"
                        disabled={loading}
                        className="w-full bg-violet-600 hover:bg-violet-700 transition text-white font-semibold py-3 rounded-xl disabled:opacity-50"
                    >
                        {loading
                            ? "Ingresando..."
                            : "Iniciar sesión"}
                    </button>

                </form>

                <p className="text-center text-sm mt-8">

                    ¿No tienes cuenta?

                    <Link
                        to="/register"
                        className="text-violet-600 ml-2 font-semibold hover:underline"
                    >
                        Registrarse
                    </Link>

                </p>

            </div>

        </div>
    );
}