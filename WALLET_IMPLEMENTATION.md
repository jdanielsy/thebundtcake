# 🚀 Guía de Implementación - Wallets iOS/Android y QR Codes

## Resumen Rápido

Tres archivos nuevos han sido creados para manejar:
1. **Wallets (iOS & Android)** - `wallet.service.ts`
2. **QR Codes** - `qr-code.service.ts`
3. **Endpoints/Rutas** - `wallet.routes.ts`

---

## ✅ Paso 1: Actualizar Prisma Schema

Agregar las nuevas tablas a `backend/prisma/schema.prisma`:

```prisma
// ========== WALLET MANAGEMENT ==========

model WalletPass {
  id              String   @id @default(cuid())
  customerId      String
  passType        String   @default("loyalty")
  passData        Json
  serialNumber    String   @unique
  signature       String
  passUrl         String
  isActive        Boolean  @default(true)
  expiresAt       DateTime?
  createdAt       DateTime @default(now())
  updatedAt       DateTime @updatedAt

  customer Customer @relation(fields: [customerId], references: [id], onDelete: Cascade)
  
  @@index([customerId])
  @@map("wallet_passes")
}

model WalletToken {
  id              String   @id @default(cuid())
  customerId      String
  jwtToken        String   @unique
  classId         String
  objectId        String
  walletUrl       String
  isActive        Boolean  @default(true)
  expiresAt       DateTime?
  createdAt       DateTime @default(now())
  updatedAt       DateTime @updatedAt

  customer Customer @relation(fields: [customerId], references: [id], onDelete: Cascade)
  
  @@index([customerId])
  @@map("wallet_tokens")
}

model LocationQrCode {
  id              String   @id @default(cuid())
  locationId      String
  code            String   @unique
  value           String
  registrationUrl String
  isActive        Boolean  @default(true)
  createdAt       DateTime @default(now())
  updatedAt       DateTime @updatedAt

  location Location @relation(fields: [locationId], references: [id], onDelete: Cascade)
  
  @@index([locationId])
  @@map("location_qr_codes")
}

// Agregar a modelo Customer:
model Customer {
  // ... campos existentes ...
  
  walletPasses    WalletPass[]
  walletTokens    WalletToken[]
}

// Agregar a modelo Location:
model Location {
  // ... campos existentes ...
  
  qrCodes         LocationQrCode[]
}
```

Luego ejecutar:
```bash
cd backend
npx prisma migrate dev --name add_wallet_tables
```

---

## ✅ Paso 2: Instalar Dependencias

```bash
cd backend

# QR Code generation
npm install qrcode

# Tipos para TypeScript
npm install --save-dev @types/qrcode

# Para generar Apple Wallet (opcional, para producción)
npm install jszip openssl-wrapper

# Para JWT (posiblemente ya instalado)
npm install jsonwebtoken
npm install --save-dev @types/jsonwebtoken
```

---

## ✅ Paso 3: Copiar Archivos de Servicios

Los siguientes archivos ya han sido creados:

```
backend/src/services/wallet.service.ts     ← Nuevo
backend/src/services/qr-code.service.ts    ← Nuevo
backend/src/routes/wallet.routes.ts        ← Nuevo
```

**Verificar que están en la ubicación correcta:**
```bash
ls -la backend/src/services/wallet.service.ts
ls -la backend/src/services/qr-code.service.ts
ls -la backend/src/routes/wallet.routes.ts
```

---

## ✅ Paso 4: Registrar Rutas en Express

Editar `backend/src/index.ts` y agregar:

```typescript
import walletRoutes from './routes/wallet.routes';

// ... en tu app.use() ...

// Montar rutas de wallet
app.use('/api/wallets', walletRoutes);
app.use('/api/qr', walletRoutes);
app.use('/api/locations', walletRoutes);
app.use('/api/customers', walletRoutes);
```

**Archivo completo esperado en index.ts:**
```typescript
import express from 'express';
import cors from 'cors';
import authRoutes from './routes/auth.routes';
import walletRoutes from './routes/wallet.routes';

const app = express();

app.use(cors());
app.use(express.json());

app.use('/api/auth', authRoutes);
app.use('/api/wallets', walletRoutes);
app.use('/api/qr', walletRoutes);
app.use('/api/locations', walletRoutes);
app.use('/api/customers', walletRoutes);

const PORT = process.env.PORT || 3000;
app.listen(PORT, () => {
  console.log(`Server running on port ${PORT}`);
});

export default app;
```

---

## ✅ Paso 5: Configurar Variables de Entorno

Editar `backend/.env` y agregar:

```env
# Apple Wallet (iOS)
APPLE_TEAM_ID=your-team-id-here
APPLE_PASS_TYPE_ID=pass.com.bundt-cake.loyalty
APPLE_CERTIFICATE_PATH=/path/to/certificate.p8
APPLE_CERTIFICATE_PASSWORD=password-here

# Google Pay (Android)
GOOGLE_MERCHANT_ID=your-merchant-id
GOOGLE_MERCHANT_SECRET=your-secret-key
GOOGLE_ISSUER_ID=issuer-id-here

# General
API_URL=http://localhost:3000/api
APP_URL=http://localhost:5173
WALLET_DOWNLOAD_URL=http://localhost:3000/api/wallets
QR_CODE_SIZE=512
```

---

## ✅ Paso 6: Integrar en Auth Service

Editar `backend/src/services/auth.service.ts` - En el método `registerCustomer()`, después de crear el QRCode, agregar:

```typescript
// Crear wallets para iOS y Android
const wallets = await WalletService.createWalletsForCustomer(customer.id, data.locationId);

// Retornar también las URLs de wallets
return {
  id: customer.id,
  phone: customer.phone,
  fullName: customer.fullName,
  email: customer.email,
  token,
  refreshToken,
  qrCode: {
    code: qrCode.code,
    imageUrl: `${process.env.API_URL}/qr/image/${qrCode.code}`,
  },
  wallets: {
    ios: wallets.ios,
    android: wallets.android,
  },
};
```

---

## ✅ Paso 7: Crear Página de Registro desde QR

Crear `frontend-customer/src/pages/RegisterFromQr.tsx`:

```typescript
import { useEffect, useState } from 'react';
import { useSearchParams } from 'react-router-dom';
import { apiClient } from '../services/api';

export const RegisterFromQr = () => {
  const [searchParams] = useSearchParams();
  const [formData, setFormData] = useState({
    fullName: '',
    phone: '',
    email: '',
    password: '',
  });
  const [loading, setLoading] = useState(false);
  const [error, setError] = useState('');

  const locationId = searchParams.get('locationId');

  useEffect(() => {
    if (!locationId) {
      setError('Invalid QR Code');
    }
  }, [locationId]);

  const handleRegister = async (e: React.FormEvent) => {
    e.preventDefault();
    setLoading(true);

    try {
      const result = await apiClient.register({
        ...formData,
        locationId,
        userType: 'customer',
      });

      // Guardar token
      localStorage.setItem('token', result.token);

      // Redirigir a wallet
      window.location.href = '/wallet';
    } catch (err: any) {
      setError(err.message);
    } finally {
      setLoading(false);
    }
  };

  return (
    <div className="min-h-screen flex items-center justify-center p-4">
      <div className="max-w-md w-full">
        <h1 className="text-3xl font-bold mb-4 text-center">
          🍰 Crear tu Wallet
        </h1>
        <p className="text-gray-600 text-center mb-6">
          Únete a The Bundt Cake y comienza a acumular puntos
        </p>

        {error && (
          <div className="bg-red-50 p-4 rounded-lg mb-4 text-red-600">
            {error}
          </div>
        )}

        <form onSubmit={handleRegister} className="space-y-4">
          <input
            type="text"
            placeholder="Nombre completo"
            value={formData.fullName}
            onChange={(e) =>
              setFormData({ ...formData, fullName: e.target.value })
            }
            className="w-full px-4 py-2 border rounded-lg"
            required
          />
          <input
            type="tel"
            placeholder="Teléfono"
            value={formData.phone}
            onChange={(e) =>
              setFormData({ ...formData, phone: e.target.value })
            }
            className="w-full px-4 py-2 border rounded-lg"
            required
          />
          <input
            type="email"
            placeholder="Email (opcional)"
            value={formData.email}
            onChange={(e) =>
              setFormData({ ...formData, email: e.target.value })
            }
            className="w-full px-4 py-2 border rounded-lg"
          />
          <input
            type="password"
            placeholder="Contraseña"
            value={formData.password}
            onChange={(e) =>
              setFormData({ ...formData, password: e.target.value })
            }
            className="w-full px-4 py-2 border rounded-lg"
            required
          />

          <button
            type="submit"
            disabled={loading}
            className="w-full bg-jordy-blue text-white py-2 rounded-lg font-semibold"
          >
            {loading ? 'Creando wallet...' : 'Crear Wallet'}
          </button>
        </form>
      </div>
    </div>
  );
};
```

---

## ✅ Paso 8: Agregar Botones de Descarga en Wallet

Editar `frontend-customer/src/pages/Wallet.tsx` y agregar después del QR:

```typescript
{/* Apple Wallet y Google Pay */}
<div className="grid grid-cols-2 gap-4 mb-6">
  <a
    href={`${apiClient.baseURL}/wallets/pass/${user?.id}.pkpass`}
    download
    className="btn-primary text-center"
  >
    🍎 Apple Wallet
  </a>
  <a
    href={`${apiClient.baseURL}/wallets/google-pay/${user?.id}`}
    target="_blank"
    className="btn-primary text-center"
  >
    🤖 Google Pay
  </a>
</div>
```

---

## 🧪 Pruebas Locales

### 1. Generar QR del Local
```bash
curl http://localhost:3000/api/locations/location-123/qr-code
```

**Response:**
```json
{
  "id": "qr-id",
  "code": "BUNDT_location123_XYZ",
  "registrationUrl": "http://localhost:5173/register?locationId=location-123",
  "qrImage": {
    "base64": "iVBORw0KGgo...",
    "mimeType": "image/png"
  }
}
```

### 2. Descargar Imagen QR
```bash
curl http://localhost:3000/api/qr/image/BUNDT_location123_XYZ > qr.png
# Abre qr.png para ver el código
```

### 3. Validar QR
```bash
curl http://localhost:3000/api/qr/validate/BUNDT_location123_XYZ
```

### 4. Obtener Wallets del Cliente
```bash
curl -H "Authorization: Bearer TOKEN" \
  http://localhost:3000/api/customers/customer-123/wallets
```

---

## 📱 Testeo en Dispositivos Reales

### iOS (Apple Wallet)
1. Registrarse en app
2. Ver botón "🍎 Apple Wallet"
3. Click en botón
4. Se descarga .pkpass
5. Se abre Apple Wallet automáticamente
6. Click en "Add" para agregar a wallet

### Android (Google Pay)
1. Registrarse en app
2. Ver botón "🤖 Google Pay"
3. Click en botón
4. Se abre Google Pay
5. Click en "Add to Google Pay"
6. Tarjeta aparece en Google Pay

### Escaneo de QR del Local
1. Imprimir QR del local
2. Escanear con teléfono (cámara o app)
3. Se abre formulario de registro
4. Completar datos
5. Crear wallet automáticamente

---

## 🐛 Troubleshooting

### Error: "Wallet pass not found"
- Verificar que el cliente se registró correctamente
- Verificar que el `customerId` es válido
- Revisar logs del backend

### Error: "QR Code is invalid or expired"
- Verificar que el código QR está activo en BD
- Reactivar con: `PUT /api/customers/:customerId/qr-code/reactivate`

### Los wallets no aparecen en la respuesta de registro
- Verificar que `WalletService.createWalletsForCustomer()` se llama en auth.service.ts
- Verificar que las tablas de base de datos existen
- Revisar logs de error

### No se puede descargar el .pkpass
- En desarrollo, retorna JSON con instrucciones
- Para producción, se necesita implementar generación de PKPass real
- Ver comentario TODO en wallet.routes.ts

---

## 🔒 Seguridad

### Certificados Apple (Producción)
Necesitas:
- Certificate Signing Request (CSR)
- Pass Type ID Certificate desde Apple Developer
- Archivo .p8 o .p12

### Claves Google (Producción)
Necesitas:
- Merchant ID
- Issuer ID
- Private key (archivo JSON)

---

## 📊 Resumen de Endpoints

| Método | Endpoint | Descripción |
|--------|----------|-------------|
| GET | `/api/qr/image/:code` | Descargar imagen QR (PNG) |
| GET | `/api/qr/image-svg/:code` | Descargar QR en SVG |
| GET | `/api/qr/validate/:code` | Validar QR |
| GET | `/api/locations/:locationId/qr-code` | Obtener QR del local |
| POST | `/api/locations/:locationId/qr-code` | Crear QR del local |
| GET | `/api/customers/:customerId/qr-code` | Obtener QR del cliente |
| PUT | `/api/customers/:customerId/qr-code/reactivate` | Reactivar QR |
| GET | `/api/customers/:customerId/wallets` | Obtener info de wallets |
| POST | `/api/customers/:customerId/wallets/regenerate` | Regenerar wallets |
| GET | `/api/wallets/pass/:customerId.pkpass` | Descargar Apple Wallet |
| GET | `/api/wallets/google-pay/:customerId` | Redirigir a Google Pay |

---

## ✅ Checklist de Implementación

- [ ] Actualizar Prisma schema
- [ ] Ejecutar migraciones: `npx prisma migrate dev`
- [ ] Instalar dependencias de NPM
- [ ] Copiar archivos de servicios
- [ ] Registrar rutas en index.ts
- [ ] Configurar variables de entorno
- [ ] Integrar en AuthService
- [ ] Crear página RegisterFromQr
- [ ] Agregar botones en Wallet.tsx
- [ ] Testear endpoints con curl
- [ ] Testear en iOS
- [ ] Testear en Android
- [ ] Documentar para clientes
- [ ] Implementar PKPass real (producción)
- [ ] Implementar Google Pay real (producción)

---

## 🚀 Próximos Pasos

1. **Desarrollo:** Seguir esta guía paso a paso
2. **Testing:** Probar en dispositivos reales iOS/Android
3. **Productivo:** Obtener certificados de Apple y Google
4. **Implementación Real:** Generar PKPass y JWT firmados
5. **Monitoreo:** Revisar logs de descargas de wallets

---

*Guía de Implementación v1.0*
*Creada: 2026-12-18*
