# 🚀 Deployment Guide - The Bundt Cake Loyalty System

## 📋 Pre-Production Checklist

### 1. Environment Variables
- [ ] Backend: Configurar DATABASE_URL para producción
- [ ] Backend: Cambiar JWT_SECRET (mín. 32 caracteres aleatorios)
- [ ] Backend: Cambiar REFRESH_TOKEN_SECRET
- [ ] Frontend: Cambiar VITE_API_URL a endpoint de producción
- [ ] Scanner: Cambiar VITE_API_URL a endpoint de producción
- [ ] Admin: Cambiar API_URL a endpoint de producción

### 2. Database
- [ ] Backup de base de datos actual
- [ ] Verificar migraciones completadas
- [ ] Crear usuario PostgreSQL para producción (no use 'bundt_dev')
- [ ] Configurar backups automáticos (diarios)

### 3. Backend Build
- [ ] npm run build (verificar sin errores)
- [ ] Verificar dist/ generado correctamente
- [ ] Revisar tamaño de bundle

### 4. Frontend Builds
```bash
# Customer Wallet
cd frontend-customer && npm run build

# Scanner
cd frontend-scanner && npm run build

# Admin Dashboard
cd frontend-admin && npm run build
```

### 5. Security
- [ ] SSL/HTTPS certificates
- [ ] CORS_ORIGIN configurado correctamente
- [ ] Rate limiting en backend
- [ ] Input validation reforzada
- [ ] SQL injection prevention verified

### 6. Deployment
- [ ] Server preparado (Node.js 20 LTS)
- [ ] PM2 o similar para process management
- [ ] Reverse proxy (Nginx) configurado
- [ ] CDN para assets estáticos (opcional)

### 7. Monitoring
- [ ] Logs centralizados
- [ ] Error tracking (Sentry)
- [ ] Uptime monitoring
- [ ] Performance monitoring

### 8. Testing en Producción
- [ ] Login funcionando
- [ ] Scanner QR working
- [ ] Redeem cupones funcionando
- [ ] Admin dashboard metrics
- [ ] Database queries optimizadas

---

## 🔧 Build Commands

### Backend
```bash
npm run build          # Compile TypeScript
npm start             # Start production server
```

### Frontend Apps
```bash
npm run build          # Build for production
npm run preview       # Test production build locally
```

---

## 📊 Deployment Steps

1. **Preparar servidor**
   - Install Node.js 20 LTS
   - Install PostgreSQL 15
   - Install Nginx
   - Create SSL certificates

2. **Clonar repositorio**
   ```bash
   git clone <repo-url>
   cd Loyalty
   ```

3. **Instalar dependencias**
   ```bash
   # Backend
   cd backend && npm install
   
   # Frontends
   cd ../frontend-customer && npm install
   cd ../frontend-scanner && npm install
   cd ../frontend-admin && npm install
   ```

4. **Configurar variables de entorno**
   - Backend: `.env` con valores de producción
   - Frontends: Configurar VITE_API_URL

5. **Build & Deploy**
   ```bash
   # Backend
   npm run build
   
   # Frontends
   npm run build
   ```

6. **Usar PM2 para process management**
   ```bash
   npm install -g pm2
   pm2 start "npm start" --name "bundt-api"
   pm2 start "npx serve -s dist" --name "bundt-customer"
   pm2 start "npx serve -s dist" --name "bundt-scanner"
   pm2 start "npx serve -s dist" --name "bundt-admin"
   ```

7. **Configurar Nginx reverse proxy**
   - api.bundt.local → localhost:3000
   - wallet.bundt.local → localhost:5173
   - scanner.bundt.local → localhost:5175
   - admin.bundt.local → localhost:3001

---

## 🔐 Security Checklist

- [ ] Cambiar todas las contraseñas de desarrollo
- [ ] Generar nuevos JWT secrets
- [ ] Configurar firewall
- [ ] Enable HTTPS/SSL
- [ ] Configurar rate limiting
- [ ] Validar CORS origen
- [ ] Revisar logs de errores
- [ ] Backup strategy implementada

---

## 📞 Support

Para preguntas sobre deployment, contactar al equipo de DevOps.
