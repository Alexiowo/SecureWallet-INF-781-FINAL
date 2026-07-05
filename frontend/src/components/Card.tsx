import React from "react";

interface CardProps {

    title: string;

    value: React.ReactNode;

    icon: React.ReactNode;

}

export default function Card({

    title,

    value,

    icon,

}: CardProps) {

    return (

        <div className="bg-white rounded-3xl shadow-lg p-6">

            <div className="flex justify-between items-center">

                <div>

                    <p className="text-gray-500">

                        {title}

                    </p>

                    <h2 className="text-3xl font-bold mt-3">

                        {value}

                    </h2>

                </div>

                <div className="text-violet-600 text-5xl">

                    {icon}

                </div>

            </div>

        </div>

    );

}