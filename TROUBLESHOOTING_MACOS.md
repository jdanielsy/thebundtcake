# Troubleshooting - Instalación en macOS
**Si Homebrew está instalado pero PostgreSQL/Node.js no**

---

## ✅ Verificar que Homebrew Funciona

```bash
brew --version
# Debe mostrar algo como: Homebrew 4.x.x

brew doctor
# Debe mostrar: Your system is ready to brew.
```

**Si `brew doctor` muestra errores:** Avísame cuál es.

---

## 🔧 Instalar PostgreSQL 15 (Paso a Paso)

### Opción A: PostgreSQL sin interfaz gráfica (Recomendado)

```bash
# Paso 1: Actualizar Homebrew
brew update

# Paso 2: Instalar PostgreSQL 15
brew install postgresql@15

# Paso 3: Esperar a que termine (puede tomar 2-5 minutos)
# Output debe mostrar: postgresql@15 X.X.X installed

# Paso 4: Iniciar PostgreSQL en background
brew services start postgresql@15

# Paso 5: Verificar que está corriendo
brew services list
# Debe mostrar postgresql@15 como "started"

# Paso 6: Verificar conexión a BD
psql --version
# Debe mostrar: psql (PostgreSQL) 15.X
```

**Si algo falla en algún paso, dime cuál y el error exacto.**

---

### Opción B: Si algo sale mal (Reset Completo)

```bash
# Desinstalar completamente
brew uninstall postgresql@15
brew uninstall postgresql

# Limpiar archivos residuales
rm -rf ~/Library/Application\ Support/Postgres
rm -rf ~/.psql_history
rm -rf ~/.pgpass

# Reinstalar
brew install postgresql@15
brew services start postgresql@15
```

---

## 🔧 Instalar Node.js 20 LTS (Paso a Paso)

```bash
# Paso 1: Actualizar Homebrew
brew update

# Paso 2: Instalar Node.js 20
brew install node@20

# Paso 3: Link (crear symlinks)
brew link node@20 --force

# Paso 4: Verificar instalación
node --version
# Debe mostrar: v20.X.X

npm --version
# Debe mostrar: 10.X.X
```

**Si algo falla, dime cuál y el error exacto.**

---

## 🗄️ Crear Base de Datos

Una vez que PostgreSQL está corriendo:

```bash
# Paso 1: Conectar a PostgreSQL como usuario por defecto
psql -U postgres

# Si pide contraseña, intenta sin contraseña (solo Enter)
# Si eso falla, prueba:
psql postgres

# Si aún falla, usa:
createdb bundt_cake_dev
# (Si esto funciona, salta al Paso 5)

# Si lograste entrar en psql (ves postgres=#):

# Paso 2: Dentro de psql, ejecuta:
CREATE DATABASE bundt_cake_dev;

# Paso 3: Crear usuario
CREATE USER bundt_dev WITH PASSWORD 'dev_password_123';

# Paso 4: Dar permisos
ALTER ROLE bundt_dev SET client_encoding TO 'utf8';
ALTER ROLE bundt_dev SET default_transaction_isolation TO 'read committed';
ALTER ROLE bundt_dev SET default_transaction_deferrable TO on;
GRANT ALL PRIVILEGES ON DATABASE bundt_cake_dev TO bundt_dev;

# Paso 5: Salir de psql
\q
```

---

## ✅ Verificar que Todo Funciona

```bash
# Verificar PostgreSQL corriendo
brew services list
# postgres@15 debe estar "started"

# Verificar Node.js
node --version    # v20.X.X
npm --version     # 10.X.X

# Verificar BD
psql -U bundt_dev -d bundt_cake_dev -h localhost
# (si pide contraseña: dev_password_123)

# Si conecta, verás: bundt_cake_dev=#
# Escribe: \q para salir
```

---

## ❌ Errores Comunes en macOS

### Error: "command not found: brew"
```
Problema: Homebrew no está en el PATH
Solución: Reinicia la terminal o ejecuta:
eval "$(/opt/homebrew/bin/brew shellenv)"
```

### Error: "Permission denied" o "sudo required"
```
Problema: Problemas de permisos
Solución: Usa este comando especial
brew install --cask postgresql@15
# (con --cask instala interfaz gráfica)
```

### Error: "postgresql@15 is already installed"
```
Problema: Ya está instalado pero no funciona
Solución:
brew uninstall postgresql@15
rm -rf /usr/local/var/postgres
brew install postgresql@15
brew services start postgresql@15
```

### Error: "psql: error: could not connect to server"
```
Problema: PostgreSQL no está corriendo
Solución:
brew services start postgresql@15
# Espera 5 segundos y vuelve a intentar psql
```

### Error: "npm ERR! code EACCES"
```
Problema: Problemas de permisos con npm
Solución:
npm install -g n
n 20
# Reinicia la terminal
npm --version
```

---

## 🆘 Si Nada Funciona

Ejecuta esto en la terminal y comparte el output:

```bash
echo "=== Sistema ===" && \
uname -a && \
echo "=== Homebrew ===" && \
brew --version && \
echo "=== PostgreSQL ===" && \
brew list | grep postgres && \
echo "=== Node ===" && \
node --version && \
npm --version && \
echo "=== Servicios ===" && \
brew services list
```

Este comando te dará toda la información que necesito para ayudarte.

---

## 📞 Próximos Pasos

Una vez que tengas:
- ✅ Homebrew funcionando
- ✅ PostgreSQL 15 instalado y corriendo (`brew services start postgresql@15`)
- ✅ Node.js 20 LTS instalado (`node --version` → v20.X.X)
- ✅ BD `bundt_cake_dev` creada

**Avísame y pasamos a:**
```bash
cd backend
npm install
npm run db:migrate
npm run db:seed
npm run dev
```

---

**¿Qué error específico recibiste? Comparte el output y lo resolvemos juntos.**
