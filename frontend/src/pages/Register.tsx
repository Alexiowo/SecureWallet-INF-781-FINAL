import { useState } from "react";
import { Link, useNavigate } from "react-router-dom";
import ReCAPTCHA from "react-google-recaptcha";
import { FiMail, FiLock, FiUser, FiPhone } from "react-icons/fi";
import api from "../api/api";

export default function Register() {

  const navigate = useNavigate();

  const [form, setForm] = useState({
    fullName: "",
    ci: "",
    email: "",
    phone: "",
    password: "",
    confirmPassword: "",
  });

  const [captchaToken, setCaptchaToken] = useState("");

  const [loading, setLoading] = useState(false);

  const [error, setError] = useState("");

  const handleChange = (
    e: React.ChangeEvent<HTMLInputElement>
  ) => {

    setForm({

      ...form,

      [e.target.name]: e.target.value,

    });

  };

  const handleRegister = async (
    e: React.FormEvent,
  ) => {

    e.preventDefault();

    setError("");

    if (form.password !== form.confirmPassword) {

      setError("Las contraseñas no coinciden");

      return;

    }

    if (!captchaToken) {

      setError("Completa el CAPTCHA");

      return;

    }

    try {

      setLoading(true);

      await api.post("/auth/register", {

        fullName: form.fullName,

        ci: form.ci,

        email: form.email,

        phone: form.phone,

        password: form.password,

        captchaToken,

      });

      alert("Usuario registrado correctamente");

      navigate("/");

    } catch (err: any) {

      setError(

        err.response?.data?.message ||

        "Error al registrar usuario",

      );

    }

    setLoading(false);

  };

  return (

    <div className="min-h-screen bg-gradient-to-br from-violet-700 via-indigo-700 to-slate-900 flex items-center justify-center">

      <div className="bg-white w-full max-w-lg rounded-3xl shadow-2xl p-10">

        <h1 className="text-4xl font-bold text-center text-slate-800">

          💳 SecureWallet

        </h1>

        <p className="text-center text-gray-500 mt-3">

          Crear una cuenta

        </p>

        <form
          onSubmit={handleRegister}
          className="space-y-4 mt-8"
        >

          <Input
            icon={<FiUser />}
            placeholder="Nombre completo"
            name="fullName"
            value={form.fullName}
            onChange={handleChange}
          />

          <Input
            icon={<FiUser />}
            placeholder="CI"
            name="ci"
            value={form.ci}
            onChange={handleChange}
          />

          <Input
            icon={<FiMail />}
            placeholder="Correo"
            name="email"
            type="email"
            value={form.email}
            onChange={handleChange}
          />

          <Input
            icon={<FiPhone />}
            placeholder="Teléfono"
            name="phone"
            value={form.phone}
            onChange={handleChange}
          />

          <Input
            icon={<FiLock />}
            placeholder="Contraseña"
            name="password"
            type="password"
            value={form.password}
            onChange={handleChange}
          />

          <Input
            icon={<FiLock />}
            placeholder="Confirmar contraseña"
            name="confirmPassword"
            type="password"
            value={form.confirmPassword}
            onChange={handleChange}
          />

          <div className="flex justify-center">

            <ReCAPTCHA
              sitekey={import.meta.env.VITE_RECAPTCHA_SITE_KEY}
              onChange={(token) =>
                setCaptchaToken(token || "")
              }
            />

          </div>

          {error && (

            <p className="text-red-600 text-center">

              {error}

            </p>

          )}

          <button
            disabled={loading}
            className="w-full bg-violet-600 hover:bg-violet-700 text-white rounded-xl py-3 font-semibold"
          >

            {

              loading

                ? "Registrando..."

                : "Crear cuenta"

            }

          </button>

        </form>

        <p className="text-center mt-6">

          ¿Ya tienes cuenta?

          <Link
            to="/"
            className="text-violet-600 font-semibold ml-2"
          >

            Iniciar sesión

          </Link>

        </p>

      </div>

    </div>

  );

}

type InputProps = {

  icon: React.ReactNode;

  placeholder: string;

  name: string;

  value: string;

  onChange: (
    e: React.ChangeEvent<HTMLInputElement>,
  ) => void;

  type?: string;

};

function Input({

  icon,

  placeholder,

  name,

  value,

  onChange,

  type = "text",

}: InputProps) {

  return (

    <div className="flex items-center border rounded-xl px-4 py-3">

      <div className="mr-3 text-gray-400">

        {icon}

      </div>

      <input

        className="w-full outline-none"

        placeholder={placeholder}

        name={name}

        type={type}

        value={value}

        onChange={onChange}

      />

    </div>

  );

}