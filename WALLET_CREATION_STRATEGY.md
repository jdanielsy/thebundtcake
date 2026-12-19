# 📱 Estrategia de Creación de Wallets - iOS & Android

## Descripción General

El sistema crea automáticamente wallets digitales para clientes en iOS y Android cuando se registran, usando Apple Wallet y Google Pay.

---

## 🏗️ Arquitectura de Wallets

### 1. **Wallets en iOS (Apple Wallet)**

#### Formato: PKPass
- Archivo `.pkpass` = archivo ZIP con estructura específica
- Contiene: `pass.json`, certificados, imágenes

#### Flujo de Creación:
```
Usuario se registra → QR generado → PKPass creado → URL de descarga proporcionada
```

#### Contenido del PKPass:
```json
{
  "formatVersion": 1,
  "passTypeIdentifier": "pass.com.bundt-cake.loyalty",
  "serialNumber": "unique-id",
  "teamIdentifier": "APPLE_TEAM_ID",
  "organizationName": "The Bundt Cake",
  "description": "Tarjeta de Lealtad",
  "logoText": "Bundt Cake",
  "barcodes": [{
    "format": "QR",
    "message": "THB_customerId",
    "messageEncoding": "iso-8859-1"
  }],
  "barcode": { ... }
}
```

---

### 2. **Wallets en Android (Google Pay)**

#### Formato: JWT Token
- JSON Web Token firmado que Google Pay lee
- Proporciona tarjeta digital con QR

#### Flujo de Creación:
```
Usuario se registra → QR generado → JWT creado → Google Pay URL proporcionada
```

#### Payload JWT:
```json
{
  "iss": "GOOGLE_MERCHANT_ID",
  "aud": "google",
  "origins": ["https://bundt.local"],
  "typ": "savetogooglepay",
  "payload": {
    "loyaltyObjects": [{
      "id": "MERCHANT_ID.customerId",
      "classId": "MERCHANT_ID.loyalty_class",
      "state": "ACTIVE",
      "barcodeValue": "THB_customerId",
      "accountId": "customerId"
    }]
  }
}
```

---

## 📊 Modelos de Base de Datos - Nuevas Tablas

### Tabla: `wallet_passes` (iOS)
```prisma
model WalletPass {
  id              String   @id @default(cuid())
  customerId      String
  passType        String   @default("loyalty")  // loyalty, event, boarding
  passData        Json     // Contenido del pass.json
  serialNumber    String   @unique
  signature       String   // Signature del PKPass
  passUrl         String   // URL para descargar
  isActive        Boolean  @default(true)
  expiresAt       DateTime?
  createdAt       DateTime @default(now())
  updatedAt       DateTime @updatedAt

  customer Customer @relation(fields: [customerId], references: [id], onDelete: Cascade)
  
  @@index([customerId])
  @@map("wallet_passes")
}
```

### Tabla: `wallet_tokens` (Android)
```prisma
model WalletToken {
  id              String   @id @default(cuid())
  customerId      String
  jwtToken        String   @unique // Token firmado
  classId         String   // Identificador de clase
  objectId        String   // Identificador del objeto
  walletUrl       String   // Deep link para Google Pay
  isActive        Boolean  @default(true)
  expiresAt       DateTime?
  createdAt       DateTime @default(now())
  updatedAt       DateTime @updatedAt

  customer Customer @relation(fields: [customerId], references: [id], onDelete: Cascade)
  
  @@index([customerId])
  @@map("wallet_tokens")
}
```

### Tabla: `location_qr_codes` (QR del Local)
```prisma
model LocationQrCode {
  id              String   @id @default(cuid())
  locationId      String
  code            String   @unique
  value           String   // URL encoded para registration
  registrationUrl String   // Link para nuevo registro
  isActive        Boolean  @default(true)
  createdAt       DateTime @default(now())
  updatedAt       DateTime @updatedAt

  location Location @relation(fields: [locationId], references: [id], onDelete: Cascade)
  
  @@index([locationId])
  @@map("location_qr_codes")
}
```

---

## 🔧 Servicios a Implementar

### 1. **WalletService** - Crear wallets

```typescript
class WalletService {
  // Crear Apple Wallet Pass
  static async createAppleWalletPass(customerId: string): Promise<WalletPassData>
  
  // Crear Google Pay Token
  static async createGoogleWalletToken(customerId: string): Promise<WalletTokenData>
  
  // Generar PKPass ZIP
  private static async generatePKPass(customer: Customer): Promise<Buffer>
  
  // Firmar PKPass
  private static async signPKPass(pkpass: Buffer): Promise<Buffer>
}
```

### 2. **QrCodeService** - Gestionar QR

```typescript
class QrCodeService {
  // Generar QR del local
  static async createLocationQrCode(locationId: string): Promise<LocationQrCode>
  
  // Obtener QR del usuario
  static async getCustomerQrCode(customerId: string): Promise<QrCode>
  
  // Generar imágenes QR
  static async generateQrImage(code: string): Promise<Buffer>
}
```

### 3. **RegistrationService** - Registro desde QR

```typescript
class RegistrationService {
  // Registrar usuario desde QR del local
  static async registerFromLocationQr(locationId: string, userData: any): Promise<Customer>
}
```

---

## 🔄 Flujos de Creación

### Flujo 1: Registro Manual de Cliente

```
1. Cliente ingresa a app/web
   ↓
2. Llena formulario (nombre, teléfono, email)
   ↓
3. POST /auth/register
   ↓
4. Se crea Customer record
   ↓
5. Se genera QR único (THB_customerId)
   ↓
6. Se crea Apple Wallet Pass (.pkpass)
   ↓
7. Se crea Google Pay Token (JWT)
   ↓
8. Se devuelven URLs para descargar wallets
   ↓
9. Cliente abre wallet en su teléfono
```

**Response:**
```json
{
  "id": "customer-123",
  "fullName": "Juan Pérez",
  "phone": "+56987654321",
  "qrCode": {
    "code": "THB_customer123",
    "value": "..."
  },
  "wallets": {
    "ios": {
      "url": "https://api.bundt.local/wallets/pass/customer-123",
      "type": "pkpass",
      "downloadText": "Agregar a Apple Wallet"
    },
    "android": {
      "url": "https://pay.google.com/gp/w/u/0/issuers/...",
      "type": "googlepay",
      "downloadText": "Agregar a Google Pay"
    }
  },
  "token": "jwt-token",
  "refreshToken": "refresh-token"
}
```

---

### Flujo 2: Escaneo del QR del Local

```
1. Cliente ve cartel con QR del local en mostrador
   ↓
2. Escanea QR con cámara/app
   ↓
3. Se abre: https://bundt.local/register?locationId=location-123
   ↓
4. Se muestra formulario de registro
   ↓
5. Cliente ingresa: nombre, teléfono, crea password
   ↓
6. POST /auth/register-from-location-qr
   ↓
7. Se sigue el Flujo 1 (creación de wallets)
   ↓
8. Cliente obtiene su wallet instantáneamente
```

**QR Code Content:**
```
https://bundt.local/register?locationId=location-123&business=bundt-cake

O versionado:
bundt://register?location=location-123
```

---

## 🎯 API Endpoints Nuevos

### 1. Descargar Apple Wallet Pass
```
GET /wallets/pass/:customerId
Response: application/pkpass (Binary)
```

### 2. Google Pay Deep Link
```
GET /wallets/google-pay/:customerId
Response: Redirect a pay.google.com
```

### 3. Generar Imagen QR
```
GET /qr/image/:code
Response: image/png (QR PNG)
```

### 4. Obtener QR del Local
```
GET /locations/:locationId/qr-code
Response:
{
  "code": "BUNDT_location123",
  "url": "https://bundt.local/register?locationId=location-123",
  "imageUrl": "https://api.bundt.local/qr/image/BUNDT_location123"
}
```

### 5. Registrar desde QR del Local
```
POST /auth/register-from-location-qr
Body: { locationId, phone, fullName, email, password }
Response: { customer, wallets, token }
```

---

## 🔐 Configuración Requerida

### Variables de Entorno Necesarias:

```env
# Apple Wallet (iOS)
APPLE_TEAM_ID=your-team-id
APPLE_PASS_TYPE_ID=pass.com.bundt-cake.loyalty
APPLE_CERTIFICATE_PATH=/path/to/certificate.p8
APPLE_CERTIFICATE_PASSWORD=password

# Google Pay (Android)
GOOGLE_MERCHANT_ID=your-merchant-id
GOOGLE_MERCHANT_SECRET=your-secret-key
GOOGLE_ISSUER_ID=issuer-id

# General
WALLET_DOWNLOAD_URL=https://api.bundt.local/wallets
QR_CODE_SIZE=512  # píxeles
```

---

## 📦 Dependencias NPM Necesarias

```bash
npm install qrcode          # Para generar QR en PNG/SVG
npm install jszip           # Para crear archivos ZIP (.pkpass)
npm install crypto-js       # Para firmar certificados
npm install openssl         # Para manejo de certificados SSL
```

---

## 🚀 Implementación Paso a Paso

### Fase 1: Setup Básico
1. Agregar tablas a schema.prisma
2. Instalar dependencias
3. Crear WalletService básico

### Fase 2: Apple Wallet
1. Implementar `createAppleWalletPass()`
2. Generar estructura PKPass
3. Firmar y comprimir
4. Crear endpoint `/wallets/pass/:customerId`

### Fase 3: Google Pay
1. Implementar `createGoogleWalletToken()`
2. Crear JWT con payload correcto
3. Crear redirect a Google Pay
4. Crear endpoint `/wallets/google-pay/:customerId`

### Fase 4: QR del Local
1. Crear LocationQrCode en BD
2. Implementar `createLocationQrCode()`
3. Generar endpoint `/locations/:locationId/qr-code`
4. Crear endpoint de registro desde QR

### Fase 5: Frontend Integration
1. Mostrar botones de descarga de wallet
2. Mostrar QR en wallet
3. Crear página de registro desde QR
4. Agregar links a Apple Wallet y Google Pay

---

## 🎨 Interfaz de Usuario

### Mobile Wallet Screen (Después del Registro):

```
┌─────────────────────────────────┐
│  ✅ ¡Wallet Creado!            │
│                                 │
│  🏪 The Bundt Cake              │
│  Juan Pérez                     │
│                                 │
│  ┌─────────────────────────────┐│
│  │                             ││  
│  │   [QR Code Image]           ││
│  │   THB_customer123           ││
│  │                             ││
│  └─────────────────────────────┘│
│                                 │
│  Saldo: 0 / 10 puntos           │
│  Cupones disponibles: 2         │
│                                 │
│  [🍎 Agregar a Apple Wallet]   │
│  [🤖 Agregar a Google Pay]      │
│                                 │
│  Otros cupones                  │
│  Historial                      │
│  Configuración                  │
│                                 │
└─────────────────────────────────┘
```

---

## 📊 Diagrama de Flujo Completo

```
┌─── REGISTRO USUARIO ───┐
│                        │
│  1. Formulario         │  ← Cliente
│  2. POST /auth/register
│  3. Crear Customer     │  ← Base Datos
│  4. Generar QR Code    │  ← QrCode table
│  5. Crear Apple Pass   │  ← WalletPass table
│  6. Crear Google Token │  ← WalletToken table
│  7. Response con URLs  │  → Cliente
│                        │
└───────────────────────┘

┌─── QR DEL LOCAL ───┐
│                    │
│  1. Admin/Setup    │  ← Administrador
│  2. Create Loc QR  │  ← LocationQrCode
│  3. Imprimir QR    │  → Mostrador
│  4. Cliente escanea
│  5. Abre formulario  │  ← Frontend
│  6. POST registro
│  7. → (igual a arriba)
│
└────────────────────┘
```

---

## ✅ Checklist de Implementación

- [ ] Agregar tablas a Prisma schema
- [ ] Instalar dependencias de wallets
- [ ] Crear WalletService
- [ ] Crear QrCodeService  
- [ ] Implementar Apple Wallet (.pkpass)
- [ ] Implementar Google Pay (JWT)
- [ ] Crear endpoints de descarga
- [ ] Crear LocationQrCode logic
- [ ] Crear página de registro desde QR
- [ ] Agregar UI de descarga de wallets
- [ ] Testear en dispositivos reales iOS/Android
- [ ] Documentar para clientes

---

## 🧪 Testing

### iOS Testing:
1. Registrarse en app
2. Descargar Apple Wallet pass
3. Verificar que aparece en Wallet app
4. Escanear QR en mostrador

### Android Testing:
1. Registrarse en app
2. Click en Google Pay
3. Verificar que se abre Google Pay
4. Verificar que se agrega tarjeta

---

*Estrategia de Wallets - Versión 1.0*
*Documento de referencia para implementación*
