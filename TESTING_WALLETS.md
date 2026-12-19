# 🧪 Plan de Pruebas - Wallets iOS/Android

## Requisitos Previos
- Backend corriendo en puerto 3000
- Customer Wallet corriendo en puerto 5173
- Base de datos PostgreSQL actualizada

---

## ✅ PRUEBA 1: Crear QR del Local

### Paso 1: Obtener Location ID
```bash
# Primero, necesitas un location ID válido
# En el DB deberías tener una location, si no:
psql bundt_cake_dev
SELECT id, name FROM locations LIMIT 1;
# Copiar el ID
```

### Paso 2: Crear QR del Local
```bash
curl -X POST http://localhost:3000/api/locations/{LOCATION_ID}/qr-code
```

**Respuesta esperada:**
```json
{
  "id": "qr-id-123",
  "code": "BUNDT_location123_XYZ",
  "registrationUrl": "http://localhost:5173/register?locationId=location-123",
  "qrImage": {
    "base64": "iVBORw0KGgo...",
    "mimeType": "image/png"
  }
}
```

### Paso 3: Descargar Imagen QR
```bash
# Descargar la imagen PNG
curl http://localhost:3000/api/qr/image/BUNDT_location123_XYZ > qr.png
# Abre qr.png para ver el código
```

---

## ✅ PRUEBA 2: Registrarse Manual

### En el navegador:
1. Abre http://localhost:5173 (Customer Wallet)
2. Verás pantalla de Login
3. Rellena:
   - Nombre: "Juan Pérez"
   - Teléfono: "+56987654321"
   - Email: "juan@test.com"
   - Password: "password123"
4. Click "Crear Cuenta"

### Respuesta esperada en Console:
```json
{
  "id": "customer-123",
  "phone": "+56987654321",
  "fullName": "Juan Pérez",
  "qrCode": {
    "code": "THB_customer123",
    "imageUrl": "http://localhost:3000/api/qr/image/THB_customer123"
  },
  "wallets": {
    "ios": {
      "passUrl": "http://localhost:3000/api/wallets/pass/customer-123.pkpass",
      "downloadText": "🍎 Agregar a Apple Wallet"
    },
    "android": {
      "googlePayUrl": "https://pay.google.com/...",
      "downloadText": "🤖 Agregar a Google Pay"
    }
  }
}
```

---

## ✅ PRUEBA 3: Ver Wallet Creado

### Si el registro fue exitoso:
1. Deberías ver la pantalla de Wallet
2. Verás tu nombre: "Juan Pérez"
3. Verás botones:
   - "✨ Show My QR Code" (Mostrar tu QR único)
   - "🍎 Apple Wallet" (Descargar pass)
   - "🤖 Google Pay" (Agregar tarjeta)

### Ver tu QR:
1. Click en "✨ Show My QR Code"
2. Deberías ver un código QR con tu ID: `THB_customer123`

---

## ✅ PRUEBA 4: Registrarse desde QR del Local

### Obtener URL del Local QR:
```bash
# El LocationId debe ser el mismo que creaste en Prueba 1
http://localhost:5173/register?locationId=LOCATION_ID
```

### En el navegador:
1. Abre esa URL
2. Verás formulario de registro
3. Rellena:
   - Nombre: "María García"
   - Teléfono: "+56988888888"
   - Email: "maria@test.com"
   - Password: "password123"
4. Click "Crear Wallet"

### Resultado esperado:
1. Pantalla de éxito: "¡Bienvenido! Tu cuenta ha sido creada"
2. Se redirige automáticamente a /wallet
3. Verás wallet con nombre "María García"
4. Verás tu QR único
5. Verás botones para descargar wallets

---

## ✅ PRUEBA 5: Descargar Wallets

### Apple Wallet:
```bash
# Descargar el pass
curl -o wallet.pkpass http://localhost:3000/api/wallets/pass/{CUSTOMER_ID}.pkpass
# En desarrollo, retorna JSON con la estructura
```

### Google Pay:
```bash
# Obtener la URL de Google Pay
curl http://localhost:3000/api/wallets/google-pay/{CUSTOMER_ID}
# Retorna redirect a pay.google.com
```

---

## ✅ PRUEBA 6: Validar QR Code

### Validar QR del Cliente:
```bash
curl http://localhost:3000/api/qr/validate/THB_customer123
```

**Respuesta:**
```json
{
  "type": "customer",
  "isValid": true,
  "data": {
    "customerId": "customer-123",
    "customerName": "Juan Pérez",
    "phone": "+56987654321"
  }
}
```

### Validar QR del Local:
```bash
curl http://localhost:3000/api/qr/validate/BUNDT_location123_XYZ
```

**Respuesta:**
```json
{
  "type": "location",
  "isValid": true,
  "data": {
    "locationId": "location-123",
    "locationName": "Bundt Cake Downtown",
    "registrationUrl": "http://localhost:5173/register?locationId=location-123"
  }
}
```

---

## ✅ PRUEBA 7: Obtener Información de Wallets

```bash
# Para un cliente registrado
curl -H "Authorization: Bearer {JWT_TOKEN}" \
  http://localhost:3000/api/customers/{CUSTOMER_ID}/wallets
```

**Respuesta:**
```json
{
  "ios": {
    "passUrl": "http://localhost:3000/api/wallets/pass/customer-123.pkpass",
    "passTypeId": "pass.com.bundt-cake.loyalty",
    "downloadText": "🍎 Agregar a Apple Wallet"
  },
  "android": {
    "googlePayUrl": "https://pay.google.com/gp/w/u/0/issuers/merchant-id/...",
    "downloadText": "🤖 Agregar a Google Pay"
  }
}
```

---

## 🔍 Verificación de Base de Datos

### Ver Wallets Creados:
```sql
SELECT id, customerId, passType, isActive FROM wallet_passes;
SELECT id, customerId, isActive FROM wallet_tokens;
SELECT id, locationId, code FROM location_qr_codes;
```

### Ver QR Codes:
```sql
SELECT id, customerId, code, isActive FROM qr_codes;
```

---

## 📊 Checklist de Validación

- [ ] QR del local creado exitosamente
- [ ] Imagen PNG del QR descargable
- [ ] Registro manual funciona
- [ ] Respuesta incluye wallets
- [ ] Wallet muestra correctamente
- [ ] QR único del cliente visible
- [ ] Botones Apple Wallet y Google Pay presentes
- [ ] Registro desde QR funciona
- [ ] Validación de QR funciona
- [ ] Información de wallets recuperable
- [ ] Base de datos tiene registros correctos

---

## 🐛 Troubleshooting

### "Could not find location"
- Verifica que el locationId sea válido
- Consulta la BD: `SELECT id FROM locations;`

### "Cannot find module 'react-router-dom'"
- Ejecuta en frontend-customer: `npm install react-router-dom`

### "CORS error"
- Verifica que CORS_ORIGIN en .env incluya localhost:5173

### "Wallet not found"
- Verificar que el customerId sea válido
- Revisar logs del backend

### QR no muestra imagen
- Verificar que qrcode esté instalado: `npm list qrcode`
- Revisar logs del servidor

---

## 📱 Próximos Pasos (Opcional)

1. **Descargar e Instalar en iPhone Real**
   - Generar PKPass real (requiere certificados)
   - Descargar en dispositivo
   - Verificar en Apple Wallet

2. **Descargar e Instalar en Android Real**
   - Generar JWT real (requiere claves Google)
   - Instalar en dispositivo
   - Verificar en Google Pay

3. **Testear Flujo de Pago**
   - Empleado escanea QR en mostrador
   - Verifica puntos/cupones
   - Procesa transacción

---

**¡Listo! Sigue este plan de pruebas paso a paso. 🎯**
