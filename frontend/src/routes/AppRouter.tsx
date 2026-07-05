import { BrowserRouter, Routes, Route } from "react-router-dom";

import Login from "../pages/Login";
import Register from "../pages/Register";

import Dashboard from "../pages/Dashboard";
import Wallet from "../pages/Wallet";
import Transfers from "../pages/Transfers";
import Transactions from "../pages/Transactions";
import Admin from "../pages/Admin";
import NotFound from "../pages/NotFound";

import ProtectedRoute from "./ProtectedRoute";
import MainLayout from "../layouts/MainLayout";
import AdminRoute from "./AdminRoute";

export default function AppRouter() {
    return (
        <BrowserRouter>

            <Routes>

                {/* Públicas */}

                <Route path="/" element={<Login />} />

                <Route path="/register" element={<Register />} />

                {/* Protegidas */}

                <Route
                    element={
                        <ProtectedRoute>
                            <MainLayout />
                        </ProtectedRoute>
                    }
                >

                    <Route path="/dashboard" element={<Dashboard />} />

                    <Route path="/wallet" element={<Wallet />} />

                    <Route path="/transfers" element={<Transfers />} />

                    <Route path="/transactions" element={<Transactions />} />

                    <Route
                        path="/admin"
                        element={
                            <AdminRoute>
                                <Admin />
                            </AdminRoute>
                        }
                    />

                </Route>

                <Route path="*" element={<NotFound />} />

            </Routes>

        </BrowserRouter>
    );
}