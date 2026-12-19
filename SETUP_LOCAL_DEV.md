# The Bundt Cake - Setup Local Development
**Desarrollo Local: PostgreSQL + Node.js + React**

---

## 🚀 Setup Inicial (30 minutos)

### Paso 1: Instalar Dependencias

#### macOS
```bash
# Instalar Homebrew si no lo tienes
/bin/bash -c "$(curl -fsSL https://raw.githubusercontent.com/Homebrew/install/HEAD/install.sh)"

# Instalar PostgreSQL
brew install postgresql@15
brew services start postgresql@15

# Instalar Node.js 20 LTS
brew install node@20
brew link node@20

# Verificar versiones
node --version  # v20.x.x
psql --version  # psql (PostgreSQL) 15.x
```

#### Windows (WSL2 recomendado)
```bash
# En WSL2 Ubuntu:
sudo apt update
sudo apt install postgresql postgresql-contrib
sudo apt install curl
curl -fsSL https://deb.nodesource.com/setup_20.x | sudo -E bash -
sudo apt install nodejs

# Iniciar PostgreSQL
sudo service postgresql start
```

#### Linux (Ubuntu/Debian)
```bash
sudo apt update
sudo apt install postgresql postgresql-contrib
curl -fsSL https://deb.nodesource.com/setup_20.x | sudo -E bash -
sudo apt install nodejs
sudo service postgresql start
```

---

### Paso 2: Crear Base de Datos Local

```bash
# Conectar a PostgreSQL
psql -U postgres

# En la consola psql, ejecutar:
CREATE DATABASE bundt_cake_dev;
CREATE USER bundt_dev WITH PASSWORD 'dev_password_123';
ALTER ROLE bundt_dev SET client_encoding TO 'utf8';
ALTER ROLE bundt_dev SET default_transaction_isolation TO 'read committed';
ALTER ROLE bundt_dev SET default_transaction_deferrable TO on;
GRANT ALL PRIVILEGES ON DATABASE bundt_cake_dev TO bundt_dev;
\q

# Verificar conexión
psql -U bundt_dev -d bundt_cake_dev -h localhost
# (si pide contraseña: dev_password_123)
```

---

### Paso 3: Crear Estructura de Proyecto

```bash
# Crear carpeta raíz
mkdir bundt-cake-loyalty
cd bundt-cake-loyalty

# Crear carpetas
mkdir backend
mkdir frontend-admin
mkdir frontend-customer
mkdir frontend-scanner

# Inicializar git
git init
```

**Estructura final:**
```
bundt-cake-loyalty/
├── backend/              # API Node.js + Express
├── frontend-admin/       # Dashboard (React)
├── frontend-customer/    # Wallet (React)
├── frontend-scanner/     # PWA Escaneo (React)
├── docs/                 # Documentación
└── .gitignore
```

---

### Paso 4: Backend Setup

```bash
cd backend

# Inicializar Node.js
npm init -y

# Instalar dependencias
npm install express dotenv cors bcryptjs jsonwebtoken axios prisma @prisma/client
npm install --save-dev typescript ts-node @types/express @types/node nodemon

# Crear archivos base
touch .env
touch tsconfig.json
mkdir -p src/routes src/controllers src/middleware src/services
```

**backend/.env**
```env
# Node
NODE_ENV=development
PORT=3000

# Database
DATABASE_URL="postgresql://bundt_dev:dev_password_123@localhost:5432/bundt_cake_dev"

# JWT
JWT_SECRET=your-secret-key-min-32-characters-change-in-production-123456
JWT_EXPIRY=1h
REFRESH_TOKEN_SECRET=your-refresh-secret-key-min-32-chars-prod-123456
REFRESH_TOKEN_EXPIRY=7d

# CORS
CORS_ORIGIN=http://localhost:3001,http://localhost:3002,http://localhost:3003

# Business
BUSINESS_ID=bundt-cake-main

# Logging
LOG_LEVEL=debug
```

**backend/tsconfig.json**
```json
{
  "compilerOptions": {
    "target": "ES2020",
    "module": "commonjs",
    "lib": ["ES2020"],
    "outDir": "./dist",
    "rootDir": "./src",
    "strict": true,
    "esModuleInterop": true,
    "skipLibCheck": true,
    "forceConsistentCasingInFileNames": true,
    "resolveJsonModule": true,
    "moduleResolution": "node"
  },
  "include": ["src/**/*"],
  "exclude": ["node_modules"]
}
```

**backend/package.json** (actualizar scripts)
```json
{
  "scripts": {
    "dev": "nodemon --exec ts-node src/index.ts",
    "build": "tsc",
    "start": "node dist/index.js",
    "db:migrate": "npx prisma migrate dev",
    "db:seed": "npx prisma db seed",
    "db:studio": "npx prisma studio"
  }
}
```

**backend/src/index.ts** (crear archivo inicial)
```typescript
import express from 'express';
import cors from 'cors';
import dotenv from 'dotenv';

dotenv.config();

const app = express();
const PORT = process.env.PORT || 3000;

app.use(cors({
  origin: process.env.CORS_ORIGIN?.split(','),
  credentials: true
}));

app.use(express.json());

// Health check
app.get('/api/health', (req, res) => {
  res.json({ status: 'API running', timestamp: new Date() });
});

app.listen(PORT, () => {
  console.log(`🚀 Server running on http://localhost:${PORT}`);
});
```

**Instalar Prisma**
```bash
npm install -D prisma

# Inicializar Prisma
npx prisma init
```

---

### Paso 5: Frontend Setup (Admin Dashboard)

```bash
cd ../frontend-admin

# Crear proyecto Vite + React + TypeScript
npm create vite@latest . -- --template react-ts

# Instalar dependencias
npm install
npm install axios react-router-dom zustand tailwindcss postcss autoprefixer
npm install -D typescript @types/react @types/react-dom

# Tailwind CSS
npx tailwindcss init -p

# Variables de entorno
touch .env.local
```

**frontend-admin/.env.local**
```env
VITE_API_URL=http://localhost:3000/api
VITE_APP_NAME=The Bundt Cake Admin
```

**frontend-admin/package.json** (scripts)
```json
{
  "scripts": {
    "dev": "vite",
    "build": "tsc && vite build",
    "preview": "vite preview"
  }
}
```

**Repetir lo mismo para:**
- `frontend-customer` (puerto 3002 en dev)
- `frontend-scanner` (puerto 3003 en dev, con PWA setup)

---

### Paso 6: .gitignore Global

**bundt-cake-loyalty/.gitignore**
```
# Dependencies
node_modules/
package-lock.json
yarn.lock

# Environment
.env
.env.local
.env.*.local

# Build outputs
dist/
build/
.next/

# IDE
.vscode/
.idea/
*.swp
*.swo
*~
.DS_Store

# Logs
logs/
*.log
npm-debug.log*

# Database
*.db
bundt_cake_dev

# Temp
tmp/
temp/
```

---

## 🔧 Comandos de Desarrollo Diarios

```bash
# Terminal 1: PostgreSQL (si no está en background)
sudo service postgresql start  # Linux/WSL
brew services start postgresql@15  # macOS

# Terminal 2: Backend (desde carpeta backend/)
npm run dev
# API corriendo en http://localhost:3000

# Terminal 3: Admin Dashboard (desde frontend-admin/)
npm run dev
# Admin corriendo en http://localhost:5173

# Terminal 4: Customer Wallet (desde frontend-customer/)
npm run dev
# Wallet corriendo en http://localhost:5174

# Terminal 5: Scanner PWA (desde frontend-scanner/)
npm run dev
# Scanner corriendo en http://localhost:5175
```

**Verificar que todo funciona:**
```bash
# En el navegador
http://localhost:3000/api/health  # Backend
http://localhost:5173              # Admin
http://localhost:5174              # Wallet
http://localhost:5175              # Scanner
```

---

## 📊 Próximo Paso: Crear Esquema de BD con Prisma

```bash
# En la carpeta backend/

# Crear archivo schema.prisma inicial
npx prisma init

# Editar backend/prisma/schema.prisma con las tablas
# (Te lo doy en el siguiente paso)

# Ejecutar migraciones
npx prisma migrate dev --name init

# Ver la BD gráficamente
npx prisma studio
# Se abre en http://localhost:5555
```

---

## 🔐 Variables de Entorno - IMPORTANTE

**Nunca** commitear `.env` a Git. Siempre mantenerlos locales.

Para producción (cuando hagas deploy a Vercel/Render), crearás nuevas variables:
```
DATABASE_URL=postgresql://user:pass@supabase-host:5432/db
JWT_SECRET=production-secret-key-muy-largo
CORS_ORIGIN=https://thebundtcake.com
```

---

## 📝 Checklist Inicial

- [ ] PostgreSQL instalado y running
- [ ] BD local creada (`bundt_cake_dev`)
- [ ] Node.js 20 LTS instalado
- [ ] Repo clonado/creado
- [ ] Backend: `npm install` ✓
- [ ] Frontend Admin: `npm install` ✓
- [ ] Frontend Customer: `npm install` ✓
- [ ] Frontend Scanner: `npm install` ✓
- [ ] Archivos `.env` creados (con valores de desarrollo)
- [ ] `npm run dev` funciona en backend
- [ ] `http://localhost:3000/api/health` responde

---

## ⚠️ Troubleshooting

### "Port 3000 already in use"
```bash
# Matar proceso en puerto 3000
lsof -i :3000
kill -9 <PID>

# O cambiar PORT en .env
PORT=3001
```

### "Cannot connect to PostgreSQL"
```bash
# Verificar que PostgreSQL está running
psql -U postgres -c "SELECT version();"

# Verificar contraseña
psql -U bundt_dev -d bundt_cake_dev -h localhost
# (ingresa contraseña: dev_password_123)
```

### "Module not found"
```bash
# Limpiar y reinstalar
rm -rf node_modules package-lock.json
npm install
```

---

## 🎯 Una vez todo funcione localmente:

1. ✅ Crear Prisma schema (tablas de BD)
2. ✅ Implementar autenticación (register, login, JWT)
3. ✅ Crear endpoints de QR
4. ✅ APIs de customer (wallet)
5. ✅ APIs de scanner
6. ✅ APIs de admin
7. ✅ Conectar frontends a backend
8. ✅ Deploy a Vercel + Render + Supabase

---

**Siguiente:** Cuando confirmes que todo funciona localmente, voy a crear el `prisma/schema.prisma` con todas las tablas de BD.

¿Alguna duda en el setup? ¿Ya tienes PostgreSQL y Node.js instalados?
