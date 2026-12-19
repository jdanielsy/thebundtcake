# 🚀 Deploy a Producción: Render + Vercel

## Estado Actual
- ✅ Código en GitHub: https://github.com/jdanielsy/thebundtcake
- ✅ Base de datos en Supabase (PostgreSQL)
- ✅ Backend funcionando localmente
- ✅ Frontend customer funcionando localmente

---

## 1️⃣ Desplegar Backend en Render

### Paso 1: Crear cuenta en Render
1. Ve a https://render.com
2. Click "Sign up"
3. Usa tu email o GitHub (recomendado)

### Paso 2: Crear nuevo Web Service
1. Dashboard → "New" → "Web Service"
2. Conecta tu repositorio GitHub: `jdanielsy/thebundtcake`
3. Configura:
   - **Name**: `bundt-cake-backend`
   - **Environment**: `Node`
   - **Build Command**: `cd backend && npm install && npm run build`
   - **Start Command**: `cd backend && npm start`
   - **Plan**: Free (o Paid si quieres)

### Paso 3: Configurar Variables de Entorno
En Settings → Environment Variables, agrega:

```
DATABASE_URL=postgresql://postgres:albondigas270289@db.axmnbqhzbzfafwbuctnf.supabase.co:5432/postgres

JWT_SECRET=your-secret-key-min-32-characters-change-in-production-123456
JWT_EXPIRY=1h
REFRESH_TOKEN_SECRET=your-refresh-secret-key-min-32-chars-prod-123456
REFRESH_TOKEN_EXPIRY=7d

CORS_ORIGIN=http://localhost:5173,http://localhost:5174,https://tudominio.vercel.app

BUSINESS_ID=bundt-cake-main

LOG_LEVEL=debug

APPLE_TEAM_ID=your-team-id-here
APPLE_PASS_TYPE_ID=pass.com.bundt-cake.loyalty
APPLE_CERTIFICATE_PATH=/path/to/certificate.p8
APPLE_CERTIFICATE_PASSWORD=password-here

GOOGLE_MERCHANT_ID=your-merchant-id
GOOGLE_MERCHANT_SECRET=your-secret-key
GOOGLE_ISSUER_ID=issuer-id-here

API_URL=https://tudominio-backend.onrender.com/api
APP_URL=https://tudominio.vercel.app
WALLET_DOWNLOAD_URL=https://tudominio-backend.onrender.com/api/wallets
QR_CODE_SIZE=512

NODE_ENV=production
PORT=3000
```

⚠️ **Reemplaza**: 
- `tudominio-backend.onrender.com` con el nombre real que Render te asigne
- `tudominio.vercel.app` con tu dominio de Vercel

### Paso 4: Deploy
Click "Deploy" y espera ~3-5 minutos

---

## 2️⃣ Desplegar Frontend en Vercel

### Paso 1: Crear cuenta en Vercel
1. Ve a https://vercel.com
2. Click "Sign up"
3. Usa GitHub (recomendado)

### Paso 2: Importar proyecto
1. Click "New Project"
2. Importa el repositorio: `thebundtcake`
3. Framework: **Other** (es Vite + React)

### Paso 3: Configurar Frontend Customer
1. **Root Directory**: `frontend-customer`
2. **Build Command**: `npm run build`
3. **Output Directory**: `dist`
4. **Install Command**: `npm install`

### Paso 4: Variables de Entorno
Agrega:
```
VITE_API_URL=https://tudominio-backend.onrender.com/api
```

### Paso 5: Deploy
Click "Deploy" y espera ~2 min

---

## 3️⃣ Verificar Despliegue

Una vez deployed:

```bash
# Probar backend
curl https://tudominio-backend.onrender.com/api/health

# Ir a frontend
https://tudominio.vercel.app

# Login de demo
Phone: 912345678
Password: cliente123
```

---

## 🔗 URLs Finales (después del deploy)
- **Backend**: `https://tudominio-backend.onrender.com/api`
- **Frontend**: `https://tudominio.vercel.app`
- **Admin Dashboard** (próximo): `https://tudominio-admin.vercel.app`
- **Scanner PWA** (próximo): `https://tudominio-scanner.vercel.app`

---

## ⚠️ Notas Importantes

### Cold Starts en Render
- El primer request tardará 30-50s (Render pone en sleep apps gratuitas)
- Usar plan Paid si necesitas respuestas rápidas

### CORS
- El backend ya tiene CORS configurado
- Si hay problemas de CORS, verifica que `CORS_ORIGIN` incluya tu dominio de Vercel

### Base de Datos
- Supabase tiene 500MB free tier
- Verifica límites en: https://app.supabase.com/project/[your-project]

### Monitoreo
- Backend logs: Render Dashboard → "Logs"
- Frontend logs: Vercel Dashboard → "Deployments"

---

## 🔄 Próximos Pasos (después del deploy)
1. ✅ Testear desde teléfono
2. ⏳ Crear Dashboard Admin
3. ⏳ Crear Scanner PWA
4. ⏳ Integrar múltiples sucursales
5. ⏳ Sistema de cupones y recompensas
