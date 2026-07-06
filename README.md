#  SecureWallet

Sistema web seguro para la gestión de una billetera virtual desarrollado como proyecto de Seguridad Informática.

El sistema permite a los usuarios registrarse, autenticarse mediante JWT y MFA (Google Authenticator), realizar recargas, transferencias seguras, consultar el historial de transacciones y administrar usuarios mediante un panel exclusivo para administradores.

---

#  Tecnologías utilizadas

## Backend

- NestJS
- TypeScript
- PostgreSQL
- TypeORM
- JWT
- Argon2
- Speakeasy (Google Authenticator)
- QRCode
- Cookie Parser

## Frontend

- React
- TypeScript
- TailwindCSS
- Axios
- React Router DOM
- Lucide React

---

#  Estructura del proyecto

```
SecureWallet
│
├── backend
│   ├── src
│   ├── migrations
│   ├── package.json
│   └── .env.example
│
├── frontend
│   ├── src
│   ├── package.json
│   └── .env.example
│
└── README.md
```

---

#  Instalación

## 1. Clonar el repositorio

```bash
git clone https://github.com/Alexiowo/SecureWallet-INF-781-FINAL.git

cd SecureWallet
```

---

# Backend

Entrar al backend

```bash
cd backend
```

Instalar dependencias

```bash
npm install
```

Crear un archivo

```text
.env
```

Ejemplo:

```env
PORT=3000

DATABASE_HOST=localhost
DATABASE_PORT=5432
DATABASE_USERNAME=postgres
DATABASE_PASSWORD=tu_password
DATABASE_NAME=securewallet

JWT_SECRET=jwt_secret
JWT_REFRESH_SECRET=refresh_secret

JWT_EXPIRES_IN=15m
JWT_REFRESH_EXPIRES_IN=7d
```

Ejecutar migraciones

```bash
npm run migration:run
```

Ejecutar seeders

```bash
npm run seed
```

Iniciar servidor

```bash
npm run start:dev
```

---

# Frontend

Entrar al frontend

```bash
cd frontend
```

Instalar dependencias

```bash
npm install
```

Crear

```text
.env
```

Contenido

```env
VITE_API_URL=http://localhost:3000/api/v1
```

Ejecutar

```bash
npm run dev
```

---

#  Usuarios semilla

El sistema incluye tres usuarios de prueba.

| Usuario | Rol | MFA |
|----------|-----|-----|
| juan@test.com | ADMIN | Sí |
| sofia@test.com | USER | Si |
| alejandra@test.com | USER |Si |


Contraseña para todos:

```text
Secure@1234 juan@test.com y alejandra@test.com
Secure@12345 sofia@test.com
```

---

#  Funcionalidades implementadas

## Autenticación

- Registro de usuarios
- Inicio de sesión
- JWT Authentication
- Refresh Token
- Logout
- Endpoint /me

---

## Seguridad

- MFA (Google Authenticator)
- Argon2 Password Hashing
- Roles (ADMIN / USER)
- Guards
- Auditoría
- Bloqueo automático por intentos fallidos
- Bloqueo manual por administrador
- Cookies HttpOnly
- Cookies Secure
- SameSite=Strict

---

## Wallet

- Consultar saldo
- Recargar saldo

---

## Transferencias

- Transferencias entre usuarios
- Confirmación mediante código MFA
- Validación de saldo
- Transacciones atómicas
- Historial

---

## Administración

- Lista de usuarios
- Bloquear usuario
- Desbloquear usuario
- Registro de auditoría

---

#  Seguridad implementada

El proyecto implementa controles de seguridad basados en OWASP.

## XSS

React escapa automáticamente el contenido mostrado al usuario.

No se utiliza:

- dangerouslySetInnerHTML
- innerHTML

evitando la ejecución de código HTML o JavaScript inyectado.

---

## CSRF

El Refresh Token se almacena mediante cookies:

- HttpOnly
- Secure
- SameSite=Strict

El Access Token utiliza Authorization: Bearer.

Esto evita depender de cookies para autenticar las solicitudes y reduce el riesgo de ataques CSRF.

---

## Contraseñas

Las contraseñas nunca se almacenan en texto plano.

Se utiliza:

- Argon2

para el almacenamiento seguro.

---

## MFA

Se implementó autenticación en dos factores mediante:

- Google Authenticator
- Speakeasy
- Código TOTP

Las transferencias requieren un código MFA cuando el usuario tiene MFA habilitado.

---

#  Endpoints principales

## Auth

```
POST /auth/register
POST /auth/login
POST /auth/logout
POST /auth/refresh
POST /auth/mfa/enable
POST /auth/mfa/verify
GET  /me
```

---

## Wallet

```
GET  /wallet
POST /wallet/topup
```

---

## Transfers

```
POST /transfers
POST /transfers/{id}/confirm
```

---

## Transactions

```
GET /transactions
```

---

## Admin

```
GET   /admin/users
PATCH /admin/users/{id}/block
GET   /admin/audit-logs
```

---

#  Colección Postman

El proyecto incluye una colección Postman con:

- Casos válidos
- Casos inválidos
- Variables de entorno
- Autenticación Bearer Token

---

#  Capturas



- Login

![Login](images/Login.png)

- Registro

![Registro](images/Registro.png)

- Dashboard

![Dashboard](images/Dashboard.png)

- Wallet

![Wallet](images/Wallet.png)

- Transferencias

![Transferencias](images/Transferencias.png)

- Historial

![Historial](images/Historial.png)

- Administración

![Administracion](images/Administracion.png)

- Auditoría

![Auditoria](images/Auditoria.png)

---

#  Autor
ALEJANDRA SORIA GALVARRO MENCHACA 
ISRAEL FUERTES SIERRA
ANAHI GUTIERREZ CARDENAS 

Proyecto desarrollado para la materia de Seguridad Informática.

Universidad Autónoma Tomás Frías

2026