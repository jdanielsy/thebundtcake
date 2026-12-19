# 🎂 The Bundt Cake - Loyalty Wallet System

Sistema completo de gestión de lealtad para panadería The Bundt Cake.

## 🎯 Características

✅ **Customer Wallet** - App móvil para clientes
- 🔐 Login con email/contraseña
- 🎫 Visualización de puntos de lealtad
- 🎁 Cupones disponibles
- 📱 Código QR personal
- 🔄 Canje de cupones

✅ **Scanner PWA** - App para empleados
- 📱 Escaneo de códigos QR
- ⭐ Registro de puntos automático
- 📊 Historial de escaneos
- 🔔 Confirmación visual inmediata

✅ **Admin Dashboard** - Portal de administración
- 📊 Métricas en tiempo real
- 👥 Gestión de clientes
- 🎁 Administración de cupones
- 💳 Gestión de tarjetas de lealtad
- 📈 Analytics

## 🛠️ Stack Tecnológico

**Backend:**
- Node.js 20 LTS
- Express.js
- TypeScript
- Prisma ORM
- PostgreSQL 15

**Frontend:**
- React 19
- Vite
- TypeScript
- Tailwind CSS v4
- Lucide React

## 📦 Instalación

### Requisitos previos
- Node.js 20+
- PostgreSQL 15+
- npm o yarn

### Setup Desarrollo

```bash
# 1. Instalar dependencias backend
cd backend
npm install
npm run build

# 2. Configurar base de datos
# Editar .env con DATABASE_URL
npm start

# 3. Instalar frontend-customer
cd ../frontend-customer
npm install
npm run dev  # puerto 5173

# 4. Instalar frontend-scanner
cd ../frontend-scanner
npm install
npm run dev  # puerto 5175

# 5. Instalar frontend-admin
cd ../frontend-admin
npm install
npm run dev  # puerto 3001
```

## 🚀 URLs de Desarrollo

- **Backend API**: http://localhost:3000/api
- **Customer Wallet**: http://localhost:5173
- **Scanner PWA**: http://localhost:5175
- **Admin Dashboard**: http://localhost:3001

## 🔐 Credenciales de Prueba

### Cliente
- Email: `maria@email.com`
- Password: `cliente123`

### Empleado
- Email: `maria@email.com`
- Password: `empleado123`

### Admin
- Email: `admin@bundt.local`
- Password: `admin123`

## 📚 Documentación

- [DEPLOYMENT.md](./DEPLOYMENT.md) - Guía de deployment a producción
- [Backend README](./backend/README.md) - Documentación de API
- [Frontend Customer README](./frontend-customer/README.md) - Wallet app
- [Frontend Scanner README](./frontend-scanner/README.md) - Scanner app
- [Frontend Admin README](./frontend-admin/README.md) - Admin dashboard

## 🎨 Diseño

Inspirado en **Fidelip** con:
- Colores brand: Amaranth, Periwinkle, Jordy Blue
- Animaciones suaves y fluidas
- Interfaz responsive y mobile-first
- Dark mode compatible

## 🧪 Testing

```bash
# Backend tests
cd backend
npm test

# Frontend tests
cd frontend-customer
npm test
```

## 📊 Estructura de Proyecto

```
Loyalty/
├── backend/              # API Node.js + Prisma
├── frontend-customer/    # React Customer Wallet
├── frontend-scanner/     # React Scanner PWA
├── frontend-admin/       # React Admin Dashboard
├── DEPLOYMENT.md         # Guía de deployment
└── README.md            # Este archivo
```

## 🔗 Endpoints API Principales

### Authentication
- `POST /api/auth/login` - Login
- `POST /api/auth/register` - Registro
- `POST /api/auth/refresh` - Refresh token

### Customer
- `GET /api/customers/me/wallet` - Obtener wallet
- `POST /api/customers/me/coupons/:id/redeem` - Canjear cupón

### Scanner
- `POST /api/scanner/scan` - Escanear QR
- `GET /api/scanner/history` - Historial de escaneos

### Admin
- `GET /api/admin/dashboard` - Dashboard metrics
- `GET /api/admin/customers` - Listar clientes
- `GET /api/admin/coupons` - Listar cupones

## 🐛 Troubleshooting

### "Cannot connect to API"
- Verificar que backend está corriendo en puerto 3000
- Revisar VITE_API_URL en .env

### "CORS blocked"
- Verificar CORS_ORIGIN en backend/.env
- Incluir puerto del frontend

### "Database connection error"
- Verificar DATABASE_URL en backend/.env
- Confirmar PostgreSQL está corriendo

## 👥 Equipo

Desarrollado con ❤️ para The Bundt Cake

## 📝 Licencia

Privado - The Bundt Cake

## 🤝 Soporte

Para problemas o sugerencias, contactar al equipo de desarrollo.

---

**Última actualización**: Diciembre 2026
