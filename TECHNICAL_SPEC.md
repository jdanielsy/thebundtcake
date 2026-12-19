# The Bundt Cake - Especificación Técnica
**Sistema de Fidelización Dedicado**  
*Versión 1.0 - MVP*

---

## 1. Arquitectura del Sistema

### 1.1 Visión General

```
┌─────────────────────────────────────────────────────────────┐
│                      THE BUNDT CAKE                         │
│              Loyalty Wallet System - Architecture            │
└─────────────────────────────────────────────────────────────┘

┌──────────────────┐    ┌──────────────────┐    ┌──────────────────┐
│   WEB BROWSER    │    │   MOBILE BROWSER │    │   TABLET (PWA)   │
│  (Admin Panel)   │    │  (Customer App)  │    │  (Scanning App)  │
└────────┬─────────┘    └────────┬─────────┘    └────────┬─────────┘
         │                       │                       │
         └───────────────────────┼───────────────────────┘
                                 │
                    ┌────────────▼────────────┐
                    │   API REST (Node.js)    │
                    │      :3000/api          │
                    └────────────┬────────────┘
                                 │
                ┌────────────────┼────────────────┐
                │                │                │
        ┌───────▼────────┐  ┌────▼────────┐  ┌───▼─────────┐
        │  PostgreSQL    │  │   Redis     │  │  JWT Auth   │
        │      DB        │  │   Cache     │  │   Service   │
        └────────────────┘  └─────────────┘  └─────────────┘
```

### 1.2 Componentes Principales

| Componente | Tecnología | Propósito |
|---|---|---|
| **Frontend Admin** | React 18 + TypeScript | Dashboard para The Bundt Cake (gestión) |
| **Frontend Cliente** | React 18 + PWA | Wallet digital del consumidor final |
| **Frontend Escaneo** | React 18 + PWA | App de escaneo QR para empleados |
| **Backend API** | Node.js + Express | Lógica de negocio, BD, autenticación |
| **Base de Datos** | PostgreSQL | Almacenamiento de datos |
| **Cache** | Redis | Sesiones, QR codes, datos frecuentes |
| **Autenticación** | JWT + Bcrypt | Seguridad de acceso |
| **Hosting** | Vercel (frontend) + Render (backend) + Supabase (DB) | Deployment |

### 1.3 Flujo de Datos

```
Cliente Final (Consumidor):
1. Se registra en web/app → Backend crea usuario + wallet
2. Sistema genera QR único → guardado en Redis
3. Cliente ve QR en su wallet → compartible en Apple/Google Wallet

Empleado (Escaneo):
1. Abre PWA en tablet → autenticado con JWT
2. Escanea QR del cliente → envia QR a API
3. API valida QR → suma sello + notifica cliente
4. Confirmación inmediata en tablet

Dueño (Admin):
1. Accede a panel → JWT valida sesión
2. Ve dashboard con métricas
3. Gestiona tarjetas, cupones, clientes
4. Recibe reportes en tiempo real
```

---

## 2. Base de Datos

### 2.1 Esquema ER

```
┌──────────────────┐
│   BUSINESSES     │ (Negocio: The Bundt Cake)
├──────────────────┤
│ id (PK)          │
│ name             │
│ slug             │
│ branding_color   │
│ logo_url         │
│ created_at       │
└────────┬─────────┘
         │
         ├─────────────────────┬─────────────────────┐
         │                     │                     │
    ┌────▼──────────┐    ┌─────▼──────────┐   ┌────▼──────────┐
    │  LOCATIONS    │    │  EMPLOYEES     │   │  ADMIN_USERS  │
    │  (Sucursal)   │    │  (Staff)       │   │  (Dueño)      │
    ├───────────────┤    ├────────────────┤   ├───────────────┤
    │ id (PK)       │    │ id (PK)        │   │ id (PK)       │
    │ business_id   │    │ business_id    │   │ business_id   │
    │ name          │    │ location_id    │   │ email         │
    │ address       │    │ email          │   │ password_hash │
    │ latitude      │    │ password_hash  │   │ role          │
    │ longitude     │    │ phone          │   │ created_at    │
    │ active        │    │ active         │   └───────────────┘
    └─────────────┬─┘    └────────────────┘
                  │
                  │
         ┌────────▼──────────┐
         │   CUSTOMERS       │
         │   (Clientes)      │
         ├───────────────────┤
         │ id (PK)           │
         │ location_id (FK)  │
         │ email             │
         │ phone             │
         │ name              │
         │ password_hash     │
         │ qr_code_id (FK)   │
         │ created_at        │
         └────────┬──────────┘
                  │
         ┌────────┴──────────────────┬──────────────────┐
         │                           │                  │
    ┌────▼──────────┐    ┌──────────▼─────┐    ┌───────▼────────┐
    │  LOYALTY_     │    │  TRANSACTIONS   │    │  QR_CODES      │
    │  CARDS        │    │                 │    │                │
    ├───────────────┤    ├─────────────────┤    ├────────────────┤
    │ id (PK)       │    │ id (PK)         │    │ id (PK)        │
    │ location_id   │    │ customer_id     │    │ customer_id    │
    │ name          │    │ loyalty_card_id │    │ code           │
    │ type          │    │ value_given     │    │ value          │
    │ rule_config   │    │ timestamp       │    │ expires_at     │
    │ active        │    │ employee_id     │    │ scanned_count  │
    └────────┬──────┘    └─────────────────┘    └────────────────┘
             │
             └───────────────┬────────────────┐
                             │                │
                   ┌─────────▼─────┐  ┌──────▼────────┐
                   │   COUPONS     │  │   REWARDS     │
                   ├───────────────┤  ├───────────────┤
                   │ id (PK)       │  │ id (PK)       │
                   │ loyalty_id    │  │ loyalty_id    │
                   │ title         │  │ title         │
                   │ description   │  │ description   │
                   │ discount_%    │  │ value         │
                   │ valid_until   │  │ condition     │
                   │ active        │  │ active        │
                   └───────────────┘  └───────────────┘
```

### 2.2 Tablas Detalladas

#### `businesses`
```sql
CREATE TABLE businesses (
  id UUID PRIMARY KEY DEFAULT gen_random_uuid(),
  name VARCHAR(100) NOT NULL UNIQUE,
  slug VARCHAR(50) NOT NULL UNIQUE,
  logo_url TEXT,
  branding_colors JSONB DEFAULT '{"primary":"#92c1e9","secondary":"#e9a2b2"}',
  subscription_tier VARCHAR(20) DEFAULT 'basic',
  created_at TIMESTAMP DEFAULT CURRENT_TIMESTAMP,
  updated_at TIMESTAMP DEFAULT CURRENT_TIMESTAMP
);
```

#### `locations`
```sql
CREATE TABLE locations (
  id UUID PRIMARY KEY DEFAULT gen_random_uuid(),
  business_id UUID NOT NULL REFERENCES businesses(id) ON DELETE CASCADE,
  name VARCHAR(100) NOT NULL,
  address TEXT NOT NULL,
  latitude FLOAT,
  longitude FLOAT,
  phone VARCHAR(20),
  email VARCHAR(100),
  active BOOLEAN DEFAULT true,
  created_at TIMESTAMP DEFAULT CURRENT_TIMESTAMP,
  UNIQUE(business_id, name)
);
```

#### `employees`
```sql
CREATE TABLE employees (
  id UUID PRIMARY KEY DEFAULT gen_random_uuid(),
  business_id UUID NOT NULL REFERENCES businesses(id) ON DELETE CASCADE,
  location_id UUID NOT NULL REFERENCES locations(id) ON DELETE CASCADE,
  email VARCHAR(100) NOT NULL,
  password_hash VARCHAR(255) NOT NULL,
  full_name VARCHAR(100),
  phone VARCHAR(20),
  role VARCHAR(20) DEFAULT 'scanner',
  active BOOLEAN DEFAULT true,
  last_login TIMESTAMP,
  created_at TIMESTAMP DEFAULT CURRENT_TIMESTAMP,
  UNIQUE(business_id, location_id, email)
);
```

#### `admin_users`
```sql
CREATE TABLE admin_users (
  id UUID PRIMARY KEY DEFAULT gen_random_uuid(),
  business_id UUID NOT NULL REFERENCES businesses(id) ON DELETE CASCADE,
  email VARCHAR(100) NOT NULL,
  password_hash VARCHAR(255) NOT NULL,
  full_name VARCHAR(100),
  role VARCHAR(20) DEFAULT 'admin',
  active BOOLEAN DEFAULT true,
  last_login TIMESTAMP,
  created_at TIMESTAMP DEFAULT CURRENT_TIMESTAMP,
  UNIQUE(business_id, email)
);
```

#### `customers`
```sql
CREATE TABLE customers (
  id UUID PRIMARY KEY DEFAULT gen_random_uuid(),
  location_id UUID NOT NULL REFERENCES locations(id) ON DELETE CASCADE,
  email VARCHAR(100),
  phone VARCHAR(20) NOT NULL,
  full_name VARCHAR(100) NOT NULL,
  password_hash VARCHAR(255),
  date_of_birth DATE,
  active BOOLEAN DEFAULT true,
  created_at TIMESTAMP DEFAULT CURRENT_TIMESTAMP,
  updated_at TIMESTAMP DEFAULT CURRENT_TIMESTAMP,
  UNIQUE(location_id, phone)
);
```

#### `loyalty_cards`
```sql
CREATE TABLE loyalty_cards (
  id UUID PRIMARY KEY DEFAULT gen_random_uuid(),
  location_id UUID NOT NULL REFERENCES locations(id) ON DELETE CASCADE,
  name VARCHAR(100) NOT NULL,
  description TEXT,
  type VARCHAR(20) NOT NULL, -- 'stamps', 'points', 'benefits', 'wallet'
  rule_config JSONB NOT NULL, -- {"stamps_per_purchase":1, "max_stamps":10, "reward_at":10}
  active BOOLEAN DEFAULT true,
  created_at TIMESTAMP DEFAULT CURRENT_TIMESTAMP,
  UNIQUE(location_id, name)
);
```

#### `customer_loyalty_progress`
```sql
CREATE TABLE customer_loyalty_progress (
  id UUID PRIMARY KEY DEFAULT gen_random_uuid(),
  customer_id UUID NOT NULL REFERENCES customers(id) ON DELETE CASCADE,
  loyalty_card_id UUID NOT NULL REFERENCES loyalty_cards(id) ON DELETE CASCADE,
  current_value INT DEFAULT 0,
  redeems_count INT DEFAULT 0,
  last_updated TIMESTAMP DEFAULT CURRENT_TIMESTAMP,
  UNIQUE(customer_id, loyalty_card_id)
);
```

#### `transactions`
```sql
CREATE TABLE transactions (
  id UUID PRIMARY KEY DEFAULT gen_random_uuid(),
  customer_id UUID NOT NULL REFERENCES customers(id) ON DELETE CASCADE,
  loyalty_card_id UUID NOT NULL REFERENCES loyalty_cards(id) ON DELETE CASCADE,
  employee_id UUID REFERENCES employees(id) ON DELETE SET NULL,
  value_given INT NOT NULL,
  transaction_type VARCHAR(20) DEFAULT 'earn', -- 'earn', 'redeem', 'admin'
  metadata JSONB,
  timestamp TIMESTAMP DEFAULT CURRENT_TIMESTAMP
);

CREATE INDEX idx_transactions_customer_id ON transactions(customer_id);
CREATE INDEX idx_transactions_timestamp ON transactions(timestamp);
```

#### `qr_codes`
```sql
CREATE TABLE qr_codes (
  id UUID PRIMARY KEY DEFAULT gen_random_uuid(),
  customer_id UUID NOT NULL REFERENCES customers(id) ON DELETE CASCADE,
  code VARCHAR(255) NOT NULL UNIQUE,
  value VARCHAR(255) NOT NULL, -- Encoded data
  is_active BOOLEAN DEFAULT true,
  expires_at TIMESTAMP,
  created_at TIMESTAMP DEFAULT CURRENT_TIMESTAMP,
  updated_at TIMESTAMP DEFAULT CURRENT_TIMESTAMP
);

CREATE INDEX idx_qr_codes_customer_id ON qr_codes(customer_id);
CREATE INDEX idx_qr_codes_code ON qr_codes(code);
```

#### `coupons`
```sql
CREATE TABLE coupons (
  id UUID PRIMARY KEY DEFAULT gen_random_uuid(),
  loyalty_card_id UUID NOT NULL REFERENCES loyalty_cards(id) ON DELETE CASCADE,
  title VARCHAR(100) NOT NULL,
  description TEXT,
  discount_percent INT,
  discount_fixed FLOAT,
  valid_from TIMESTAMP,
  valid_until TIMESTAMP,
  active BOOLEAN DEFAULT true,
  created_at TIMESTAMP DEFAULT CURRENT_TIMESTAMP
);
```

#### `customer_coupons`
```sql
CREATE TABLE customer_coupons (
  id UUID PRIMARY KEY DEFAULT gen_random_uuid(),
  customer_id UUID NOT NULL REFERENCES customers(id) ON DELETE CASCADE,
  coupon_id UUID NOT NULL REFERENCES coupons(id) ON DELETE CASCADE,
  status VARCHAR(20) DEFAULT 'available', -- 'available', 'redeemed', 'expired'
  redeemed_at TIMESTAMP,
  created_at TIMESTAMP DEFAULT CURRENT_TIMESTAMP,
  UNIQUE(customer_id, coupon_id)
);
```

---

## 3. APIs REST

### 3.1 Autenticación

#### `POST /api/auth/register`
**Registro de Usuario (Customer)**
```json
Request:
{
  "phone": "+56912345678",
  "full_name": "María González",
  "email": "maria@email.com",
  "location_id": "uuid",
  "password": "SecurePass123!"
}

Response (201):
{
  "id": "uuid",
  "phone": "+56912345678",
  "full_name": "María González",
  "token": "eyJhbGc...",
  "refreshToken": "eyJhbGc..."
}
```

#### `POST /api/auth/login`
**Login (Customer, Employee, Admin)**
```json
Request:
{
  "email": "maria@email.com",
  "password": "SecurePass123!",
  "user_type": "customer" // 'customer', 'employee', 'admin'
}

Response (200):
{
  "id": "uuid",
  "email": "maria@email.com",
  "user_type": "customer",
  "location_id": "uuid", // si aplica
  "token": "eyJhbGc...",
  "refreshToken": "eyJhbGc..."
}
```

#### `POST /api/auth/refresh`
**Refresh Token**
```json
Request:
{
  "refreshToken": "eyJhbGc..."
}

Response (200):
{
  "token": "eyJhbGc...",
  "refreshToken": "eyJhbGc..."
}
```

---

### 3.2 Customer (Wallet)

#### `GET /api/customers/me`
**Mi Perfil**
```json
Response (200):
{
  "id": "uuid",
  "phone": "+56912345678",
  "full_name": "María González",
  "email": "maria@email.com",
  "date_of_birth": "1990-05-15",
  "loyalty_cards": [
    {
      "id": "uuid",
      "name": "Sellos por Compra",
      "type": "stamps",
      "current_value": 8,
      "max_value": 10,
      "progress_percent": 80
    }
  ]
}
```

#### `GET /api/customers/me/wallet`
**Mi Wallet Completo**
```json
Response (200):
{
  "customer_id": "uuid",
  "loyalty_cards": [
    {
      "id": "uuid",
      "name": "Sellos por Compra",
      "type": "stamps",
      "current_value": 8,
      "max_value": 10,
      "qr_code": {
        "id": "uuid",
        "code": "THB_12345...",
        "image_url": "data:image/png;base64,..."
      }
    }
  ],
  "available_coupons": [
    {
      "id": "uuid",
      "title": "Descuento 15%",
      "description": "15% OFF en tu próxima compra",
      "discount_percent": 15,
      "valid_until": "2026-12-31",
      "status": "available"
    }
  ],
  "redeemed_coupons": [
    {
      "id": "uuid",
      "title": "Postre Gratis",
      "redeemed_at": "2026-12-15T14:30:00Z"
    }
  ],
  "transaction_history": [
    {
      "id": "uuid",
      "loyalty_card_name": "Sellos por Compra",
      "value_given": 1,
      "transaction_type": "earn",
      "timestamp": "2026-12-15T14:00:00Z"
    }
  ]
}
```

#### `GET /api/customers/me/qr-code`
**Mi QR (para actualizar en tiempo real)**
```json
Response (200):
{
  "qr_code": "THB_12345...",
  "image_url": "data:image/png;base64,...",
  "expires_at": "2027-12-18"
}
```

#### `GET /api/customers/me/transactions`
**Mi Historial de Transacciones**
```json
Query Params: ?limit=50&offset=0&sort=desc

Response (200):
{
  "data": [
    {
      "id": "uuid",
      "loyalty_card": "Sellos por Compra",
      "value": 1,
      "type": "earn",
      "timestamp": "2026-12-15T14:00:00Z"
    }
  ],
  "total": 150,
  "limit": 50,
  "offset": 0
}
```

#### `POST /api/customers/me/coupons/:coupon_id/redeem`
**Canjear Cupón**
```json
Response (200):
{
  "id": "uuid",
  "coupon_id": "uuid",
  "status": "redeemed",
  "redeemed_at": "2026-12-15T14:30:00Z",
  "message": "¡Cupón canjeado! Presenta este código en tienda: ABC123"
}
```

---

### 3.3 Scanner (PWA - Employee)

#### `POST /api/scanner/authenticate`
**Login Empleado (con validación por location)**
```json
Request:
{
  "email": "empleado@thebundtcake.com",
  "password": "SecurePass123!"
}

Response (200):
{
  "id": "uuid",
  "employee_id": "uuid",
  "location_id": "uuid",
  "location_name": "The Bundt Cake - Matriz",
  "token": "eyJhbGc..."
}
```

#### `POST /api/scanner/scan`
**Escanear QR del Cliente**
```json
Request:
{
  "qr_code": "THB_12345...",
  "employee_id": "uuid"
}

Response (200):
{
  "success": true,
  "customer": {
    "id": "uuid",
    "name": "María González",
    "phone": "+56912345678"
  },
  "loyalty_card": {
    "id": "uuid",
    "name": "Sellos por Compra",
    "type": "stamps",
    "previous_value": 7,
    "new_value": 8,
    "max_value": 10
  },
  "message": "✓ Sello sumado (8/10)",
  "reward_unlocked": false
}
```

#### `POST /api/scanner/undo`
**Deshacer Último Movimiento**
```json
Request:
{
  "transaction_id": "uuid"
}

Response (200):
{
  "success": true,
  "message": "Transacción deshecha"
}
```

#### `GET /api/scanner/session`
**Validar Sesión (heartbeat)**
```json
Response (200):
{
  "valid": true,
  "employee_name": "Juan",
  "location_name": "The Bundt Cake - Matriz",
  "time_remaining_minutes": 480
}
```

---

### 3.4 Admin (Dashboard)

#### `GET /api/admin/dashboard`
**Dashboard Overview**
```json
Response (200):
{
  "summary": {
    "new_customers_30d": 24,
    "stamps_given_30d": 187,
    "redemptions_30d": 12,
    "active_customers": 156
  },
  "loyalty_cards": [
    {
      "id": "uuid",
      "name": "Sellos por Compra",
      "type": "stamps",
      "active_customers": 156,
      "status": "active",
      "config": {"stamps_per_purchase": 1, "max_stamps": 10}
    }
  ],
  "top_customers": [
    {
      "id": "uuid",
      "name": "María González",
      "stamps_earned": 45,
      "last_visit": "2026-12-15"
    }
  ],
  "recent_transactions": [...]
}
```

#### `GET /api/admin/customers`
**Listado de Clientes**
```json
Query Params: ?search=maria&sort=last_visit&order=desc&limit=20&offset=0

Response (200):
{
  "data": [
    {
      "id": "uuid",
      "name": "María González",
      "phone": "+56912345678",
      "email": "maria@email.com",
      "loyalty_cards": [
        {
          "card_id": "uuid",
          "card_name": "Sellos por Compra",
          "current_value": 8,
          "max_value": 10
        }
      ],
      "joined": "2026-10-15",
      "last_visit": "2026-12-15"
    }
  ],
  "total": 156,
  "limit": 20,
  "offset": 0
}
```

#### `GET /api/admin/customers/:customer_id`
**Detalle de Cliente**
```json
Response (200):
{
  "id": "uuid",
  "name": "María González",
  "phone": "+56912345678",
  "email": "maria@email.com",
  "date_of_birth": "1990-05-15",
  "joined": "2026-10-15",
  "loyalty_progress": [
    {
      "card_id": "uuid",
      "card_name": "Sellos por Compra",
      "current_value": 8,
      "max_value": 10,
      "redeems_count": 2
    }
  ],
  "transaction_history": [
    {
      "id": "uuid",
      "card": "Sellos por Compra",
      "value": 1,
      "type": "earn",
      "timestamp": "2026-12-15T14:00:00Z",
      "employee": "Juan García"
    }
  ],
  "coupons_redeemed": 2,
  "total_visits": 15
}
```

#### `POST /api/admin/loyalty-cards`
**Crear Tarjeta de Lealtad**
```json
Request:
{
  "name": "Sellos por Compra",
  "description": "Acumula 1 sello por cada compra",
  "type": "stamps",
  "rule_config": {
    "stamps_per_purchase": 1,
    "max_stamps": 10,
    "reward_at": 10
  }
}

Response (201):
{
  "id": "uuid",
  "name": "Sellos por Compra",
  "type": "stamps",
  "active": true,
  "created_at": "2026-12-18T10:00:00Z"
}
```

#### `GET /api/admin/loyalty-cards`
**Listado de Tarjetas**
```json
Response (200):
{
  "data": [
    {
      "id": "uuid",
      "name": "Sellos por Compra",
      "type": "stamps",
      "active_customers": 156,
      "status": "active",
      "config": {"stamps_per_purchase": 1, "max_stamps": 10}
    }
  ]
}
```

#### `POST /api/admin/coupons`
**Crear Cupón/Recompensa**
```json
Request:
{
  "loyalty_card_id": "uuid",
  "title": "Descuento 15% OFF",
  "description": "15% de descuento en tu próxima compra",
  "discount_percent": 15,
  "discount_fixed": null,
  "valid_from": "2026-12-18",
  "valid_until": "2026-12-31"
}

Response (201):
{
  "id": "uuid",
  "loyalty_card_id": "uuid",
  "title": "Descuento 15% OFF",
  "discount_percent": 15,
  "valid_until": "2026-12-31",
  "active": true
}
```

#### `GET /api/admin/coupons`
**Listado de Cupones**
```json
Response (200):
{
  "data": [
    {
      "id": "uuid",
      "title": "Descuento 15% OFF",
      "description": "15% de descuento en tu próxima compra",
      "discount_percent": 15,
      "valid_until": "2026-12-31",
      "active": true,
      "redeemed_count": 5,
      "total_available": 100
    }
  ]
}
```

#### `GET /api/admin/reports`
**Reportes (Analytics)**
```json
Query Params: ?start_date=2026-11-18&end_date=2026-12-18&metric=daily

Response (200):
{
  "summary": {
    "new_customers": 24,
    "total_stamps_given": 187,
    "total_redemptions": 12,
    "avg_visits_per_customer": 3.2
  },
  "daily_data": [
    {
      "date": "2026-12-15",
      "new_customers": 2,
      "stamps_given": 15,
      "redemptions": 1
    }
  ],
  "top_performing_hours": ["10:00-11:00", "14:00-15:00"]
}
```

---

## 4. Autenticación y Seguridad

### 4.1 JWT Strategy

```javascript
// Header
{
  "alg": "HS256",
  "typ": "JWT"
}

// Payload
{
  "sub": "user_id_uuid",
  "user_type": "customer|employee|admin",
  "location_id": "uuid", // si aplica
  "email": "user@email.com",
  "iat": 1702911600,
  "exp": 1702915200, // 1 hora
  "aud": "the-bundt-cake"
}

// Secret: Almacenado en .env como JWT_SECRET
```

### 4.2 Refresh Token Strategy

```
1. User login → recibe token (1h) + refreshToken (7d)
2. Token expira → frontend envía refreshToken
3. Backend valida refreshToken y emite nuevo token + refreshToken
4. RefreshToken se rota en cada uso
5. Si refreshToken expira → user debe hacer login de nuevo
```

### 4.3 Password Security

```
- Bcrypt con salt rounds: 10
- Mínimo 8 caracteres
- Password reset vía email (no implementado en MVP, solo admin)
```

### 4.4 CORS & Rate Limiting

```
CORS:
- Origin: thebundtcake.com (en producción)
- Methods: GET, POST, PUT, DELETE
- Credentials: true

Rate Limiting:
- 100 requests por IP cada 15 minutos
- 5 intentos fallidos de login → bloqueo 15 min
```

---

## 5. Flujos de Negocio Críticos

### 5.1 Flujo de Registro y Onboarding

```
1. Cliente accede a /register
2. Ingresa: teléfono, nombre, email, contraseña
3. Sistema valida datos + crea usuario
4. Genera QR único y lo almacena en Redis
5. Cliente ve su wallet con QR
6. Sistema genera invitación a Apple/Google Wallet (optional en MVP)
7. ✓ Listo para escanear en tienda
```

### 5.2 Flujo de Escaneo y Suma de Sellos

```
Empleado en Tablet (PWA):
1. Abre app → login con email/contraseña
2. Pantalla de cámara
3. Apunta a QR del cliente

Backend:
1. Valida QR code
2. Busca customer por QR
3. Busca loyalty_card activa de la location
4. Suma 1 sello en customer_loyalty_progress
5. Crea transaction record
6. Verifica si se alcanzó max_stamps (reward)
7. Retorna confirmación

Cliente (opcional - no en MVP):
1. Recibe notificación push (si está registrado)
2. Puede ver actualización en tiempo real si tiene wallet abierta
```

### 5.3 Flujo de Canje de Cupón

```
Cliente en Wallet:
1. Ve cupón disponible
2. Toca "Usar Cupón"
3. Sistema marca como redeemed

Backend:
1. Valida que el cupón sea válido (no expirado)
2. Valida que el cliente sea elegible (ej: si es por sellos acumulados)
3. Marca customer_coupon.status = 'redeemed'
4. Registra timestamp
5. Retorna código para mostrar en tienda (si aplica)

Empleado en Tienda:
1. Escanea código del cupón
2. Sistema confirma validez
3. Aplica descuento en caja
```

### 5.4 Flujo de Admin - Crear Recompensa

```
Admin en Dashboard:
1. Accede a Cupones
2. Click "Nuevo Cupón"
3. Rellena: título, descripción, % descuento, vigencia
4. Selecciona a qué tarjeta aplica
5. Publica

Backend:
1. Valida datos
2. Crea coupon record
3. Automáticamente crea customer_coupons para clientes elegibles
4. Registra en audit log
5. Notifica clientes (opcional - no en MVP)
```

---

## 6. Stack Tecnológico Confirmado

### Frontend

| Componente | Tecnología | Razón |
|---|---|---|
| **Framework** | React 18 | Componentización, performance, comunidad grande |
| **Lenguaje** | TypeScript | Type-safety, mejor DX, menores bugs |
| **Styling** | Tailwind CSS | Utility-first, responsive, rápido |
| **UI Components** | Shadcn/ui | Accesible, customizable, sin dependencies pesadas |
| **State Management** | React Context + Custom Hooks | Suficiente para MVP, evita Redux complexity |
| **HTTP Client** | Axios | Simple, interceptores built-in para JWT |
| **QR Generation** | qrcode.react | Generar QR en cliente |
| **QR Scanning** | jsqr + navigator.mediaDevices | Leer QR desde cámara (PWA) |
| **Build & Deploy** | Vite + Vercel | Desarrollo rápido, deploy automático |
| **PWA** | Workbox + Vite PWA plugin | Offline capability, instalable |

### Backend

| Componente | Tecnología | Razón |
|---|---|---|
| **Runtime** | Node.js 20 LTS | Performance, async/await, npm ecosystem |
| **Framework** | Express.js | Ligero, flexible, middleware pattern |
| **Lenguaje** | TypeScript | Type-safety, mejor DX |
| **Database** | PostgreSQL 15 | Relacional, transacciones, JSONB for configs |
| **ORM** | Prisma | Type-safe, migraciones automáticas, dev experience |
| **Cache** | Redis | Sesiones, QR codes, rate limiting |
| **Auth** | jsonwebtoken + bcryptjs | JWT, password hashing |
| **Validation** | Zod | Type-safe schema validation |
| **Logging** | Winston | Structured logging, file rotation |
| **Email** | Nodemailer | Email notifications (future) |
| **Testing** | Jest + Supertest | Unit y E2E tests |
| **Deploy** | Docker + Render/Railway | Containerización, easy deployment |

### Infrastructure

| Componente | Servicio | Razón |
|---|---|---|
| **Hosting Frontend** | Vercel | Auto-deploy from git, edge functions, free tier |
| **Hosting Backend** | Render.com / Railway | Easy Node.js deployment, good free tier |
| **Database** | Supabase / AWS RDS | Managed PostgreSQL, backups, monitoring |
| **Cache** | Redis Cloud / Render | Managed Redis, free tier available |
| **DNS** | Cloudflare | CDN, free SSL, security features |
| **Monitoring** | Sentry | Error tracking, performance monitoring |
| **CI/CD** | GitHub Actions | Free, integrado con repo |

---

## 7. Plan de Desarrollo - Fases

### MVP (Fase 1) - 8 semanas

**Semana 1-2: Setup + Backend Core**
- [ ] Configurar proyecto Node.js + PostgreSQL
- [ ] Implementar autenticación (JWT, Bcrypt)
- [ ] Crear tablas de BD (businesses, locations, customers, loyalty_cards, etc)
- [ ] Endpoints de auth (/register, /login, /refresh)
- [ ] Sistema de QR (generar, almacenar, validar)

**Semana 3: APIs Core**
- [ ] Endpoints de customer (GET /me, GET /wallet, GET /transactions)
- [ ] Endpoints de scanner (POST /scan, POST /undo)
- [ ] Endpoints de admin básicos (GET /dashboard, GET /customers)
- [ ] Testing de APIs

**Semana 4: Admin Dashboard Frontend**
- [ ] Setup React + TypeScript + Vite
- [ ] Componentes base (header, sidebar, cards, tables)
- [ ] Dashboard overview
- [ ] Clientes list + detail
- [ ] Tarjetas de lealtad
- [ ] Cupones CRUD
- [ ] Autenticación de admin

**Semana 5: Customer Wallet Frontend**
- [ ] Setup React (mismo repo o separado)
- [ ] Wallet view con QR
- [ ] Histórico de transacciones
- [ ] Cupones disponibles
- [ ] Responsive design
- [ ] Autenticación de customer

**Semana 6: Scanner PWA**
- [ ] Setup React PWA
- [ ] Pantalla de cámara + QR scan
- [ ] Confirmación de sellos
- [ ] Historial de escaneos
- [ ] Offline functionality
- [ ] Autenticación de empleado

**Semana 7: Integración + Testing**
- [ ] Conectar frontends a backend
- [ ] Testing end-to-end
- [ ] Validación de flujos críticos
- [ ] Bug fixes

**Semana 8: Deploy + Docs**
- [ ] Deploy a Vercel (frontends) + Render (backend)
- [ ] Configurar DB en Supabase
- [ ] Documentación de API (Postman/Swagger)
- [ ] Manual de usuario
- [ ] Capacitación de cliente

### V1 (Fase 2) - 4-6 semanas después

- [ ] Mensajes de cumpleaños (integración email/SMS)
- [ ] Dashboard analytics mejorado
- [ ] Integración Apple Wallet / Google Wallet
- [ ] Admin: gestión de empleados
- [ ] Admin: permisos y roles
- [ ] Reportes descargar PDF/CSV
- [ ] Encuestas post-compra integradas
- [ ] Automatizaciones básicas

### V2 (Fase 3) - después

- [ ] Integrar Bizcochería en mismo dashboard
- [ ] Automatizaciones avanzadas (flujos por comportamiento)
- [ ] SMS/WhatsApp para notificaciones
- [ ] Mobile app nativa (React Native)
- [ ] Integración con POS (si es posible)
- [ ] Programa de referidos

---

## 8. Variables de Entorno

### Backend (.env)

```bash
# Node
NODE_ENV=development
PORT=3000

# Database
DATABASE_URL=postgresql://user:password@localhost:5432/bundt_cake
DATABASE_POOL_MAX=20

# Redis
REDIS_URL=redis://localhost:6379

# JWT
JWT_SECRET=your-super-secret-key-min-32-chars
JWT_EXPIRY=1h
REFRESH_TOKEN_SECRET=your-refresh-secret-key
REFRESH_TOKEN_EXPIRY=7d

# CORS
CORS_ORIGIN=http://localhost:3001,http://localhost:3002

# Email (future)
SMTP_HOST=smtp.gmail.com
SMTP_PORT=587
SMTP_USER=your-email@gmail.com
SMTP_PASS=your-app-password

# Logging
LOG_LEVEL=info
LOG_FILE=./logs/app.log

# Sentry (error tracking)
SENTRY_DSN=https://your-sentry-dsn

# Business Config
BUSINESS_ID=uuid-of-the-bundt-cake
```

### Frontend (.env.local)

```bash
# React
VITE_API_URL=http://localhost:3000/api
VITE_APP_NAME=The Bundt Cake
VITE_APP_VERSION=0.1.0
```

---

## 9. Puntos Críticos de Implementación

1. **QR Uniqueness** - Asegurar que cada QR sea único y no colisione
2. **Concurrency** - Manejar múltiples empleados escaneando en simultáneo
3. **Offline Scanning** - PWA debe funcionar sin internet
4. **Data Consistency** - Transacciones atómicas en BD (Stamps no duplicarse)
5. **Rate Limiting** - Prevenir abuse (escaneos repetidos, brute force)
6. **Performance** - Queries optimizados, índices de BD
7. **Security** - JWT validation en cada request, HTTPS en producción
8. **Multi-Location Readiness** - Preparado para agregar Bizcochería sin refactoring

---

## 10. Métricas y KPIs a Trackear

```
Customer Metrics:
- New customers per week
- Customer retention rate (30, 60, 90 días)
- Average stamps earned per customer
- Coupon redemption rate
- Repeat visit rate

Business Metrics:
- Total active customers
- Stamps issued vs redeemed
- Revenue per customer (if integrated with POS)
- Employee scan accuracy
- System uptime %

Technical Metrics:
- API response time (target: <200ms)
- Database query time (target: <100ms)
- Error rate (target: <0.1%)
- Cache hit rate (target: >80%)
- Deployment frequency (continuous)
```

---

**Versión:** 1.0  
**Fecha:** 2026-12-18  
**Estado:** Aprobado para desarrollo MVP
