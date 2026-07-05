import { useEffect, useState } from "react";
import api from "../api/api";

interface User {

    id: string;

    fullName: string;

    email: string;

    role: string;

}

export default function Topbar() {

    const [user, setUser] = useState<User>();

    useEffect(() => {

        loadUser();

    }, []);

    async function loadUser() {

        try {

            const response = await api.get("/me");

            setUser(response.data);

        } catch (e) {

            console.log(e);

        }

    }

    return (

        <header className="bg-white shadow px-8 py-5 flex justify-between items-center">

            <div>

                <h2 className="text-3xl font-bold text-slate-800">

                    Dashboard

                </h2>

                <p className="text-gray-500">

                    Bienvenido nuevamente 👋

                </p>

            </div>

            <div className="flex items-center gap-4">

                <div className="w-12 h-12 rounded-full bg-violet-600 flex items-center justify-center text-white text-xl font-bold">



                    {
                        user && user.fullName
                            ? user.fullName.charAt(0).toUpperCase()
                            : "U"
                    }



                </div>

                <div>

                    <h3 className="font-semibold">

                        {user?.fullName}

                    </h3>

                    <p className="text-gray-500">

                        {user?.email}

                    </p>

                </div>

            </div>

        </header>

    );

}