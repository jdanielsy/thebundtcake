# 🚀 PRODUCTION DEPLOYMENT GUIDE - The Bundt Cake Loyalty System

## 📋 Pre-Deployment Checklist

### Environment Setup
- [ ] Server preparado (Node.js 20 LTS, PostgreSQL 15)
- [ ] SSL/HTTPS certificates listos
- [ ] Dominio configurado
- [ ] Firewall rules establecidas

### Code Ready
- [ ] Todos los tests pasando ✅
- [ ] No hay console.logs en producción
- [ ] Variables de entorno configuradas
- [ ] API secrets generados (JWT, DB passwords)

### Database
- [ ] Backup de base de datos actual
- [ ] Migraciones completadas
- [ ] Usuario PostgreSQL para producción creado
- [ ] Connection pool configurado

---

## 🔧 Build Step-by-Step

### 1. Backend Build
```bash
cd backend
npm run build
# Output: dist/ directory created
```

### 2. Frontend Builds
```bash
# Customer Wallet
cd ../frontend-customer
npm run build
# Output: dist/ directory

# Scanner PWA
cd ../frontend-scanner
npm run build
# Output: dist/ directory

# Admin Dashboard
cd ../frontend-admin
npm run build
# Output: dist/ directory
```

### 3. Verify Builds
```bash
ls -la backend/dist/
ls -la frontend-customer/dist/
ls -la frontend-scanner/dist/
ls -la frontend-admin/dist/
```

---

## 🌐 Server Configuration

### Nginx Configuration Example

```nginx
# /etc/nginx/sites-available/bundt-cake

upstream api {
    server localhost:3000;
}

upstream wallet {
    server localhost:5173;
}

upstream scanner {
    server localhost:5175;
}

upstream admin {
    server localhost:3001;
}

# API Server
server {
    listen 443 ssl http2;
    server_name api.bundt.local;

    ssl_certificate /etc/ssl/certs/bundt-cake.crt;
    ssl_certificate_key /etc/ssl/private/bundt-cake.key;

    location / {
        proxy_pass http://api;
        proxy_http_version 1.1;
        proxy_set_header Upgrade $http_upgrade;
        proxy_set_header Connection 'upgrade';
        proxy_set_header Host $host;
        proxy_cache_bypass $http_upgrade;
    }
}

# Customer Wallet
server {
    listen 443 ssl http2;
    server_name wallet.bundt.local;

    ssl_certificate /etc/ssl/certs/bundt-cake.crt;
    ssl_certificate_key /etc/ssl/private/bundt-cake.key;

    location / {
        proxy_pass http://wallet;
        proxy_http_version 1.1;
        proxy_set_header Host $host;
    }
}

# Scanner PWA
server {
    listen 443 ssl http2;
    server_name scanner.bundt.local;

    ssl_certificate /etc/ssl/certs/bundt-cake.crt;
    ssl_certificate_key /etc/ssl/private/bundt-cake.key;

    location / {
        proxy_pass http://scanner;
        proxy_http_version 1.1;
        proxy_set_header Host $host;
    }
}

# Admin Dashboard
server {
    listen 443 ssl http2;
    server_name admin.bundt.local;

    ssl_certificate /etc/ssl/certs/bundt-cake.crt;
    ssl_certificate_key /etc/ssl/private/bundt-cake.key;

    location / {
        proxy_pass http://admin;
        proxy_http_version 1.1;
        proxy_set_header Host $host;
    }
}
```

---

## 🔄 Process Management with PM2

### Install PM2
```bash
npm install -g pm2
```

### Create PM2 Ecosystem File
```javascript
// ecosystem.config.js
module.exports = {
  apps: [
    {
      name: 'bundt-api',
      script: 'npm start',
      cwd: '/home/bundt/loyalty/backend',
      instances: 2,
      exec_mode: 'cluster',
      env: {
        NODE_ENV: 'production',
        PORT: 3000
      }
    },
    {
      name: 'bundt-wallet',
      script: 'npx serve -s dist -l 5173',
      cwd: '/home/bundt/loyalty/frontend-customer',
      instances: 1
    },
    {
      name: 'bundt-scanner',
      script: 'npx serve -s dist -l 5175',
      cwd: '/home/bundt/loyalty/frontend-scanner',
      instances: 1
    },
    {
      name: 'bundt-admin',
      script: 'npx serve -s dist -l 3001',
      cwd: '/home/bundt/loyalty/frontend-admin',
      instances: 1
    }
  ]
};
```

### Start Services
```bash
pm2 start ecosystem.config.js
pm2 save
pm2 startup
```

---

## 🔐 Production Secrets

### Generate New JWT Secrets
```bash
# Generate 32+ character random string
node -e "console.log(require('crypto').randomBytes(32).toString('hex'))"
```

### Update Backend .env
```env
NODE_ENV=production
PORT=3000
DATABASE_URL="postgresql://prod_user:SECURE_PASSWORD@db.server.com:5432/bundt_cake_prod"

JWT_SECRET=<NEW_RANDOM_SECRET>
JWT_EXPIRY=24h
REFRESH_TOKEN_SECRET=<NEW_RANDOM_SECRET>
REFRESH_TOKEN_EXPIRY=30d

CORS_ORIGIN=https://wallet.bundt.local,https://scanner.bundt.local,https://admin.bundt.local

BUSINESS_ID=bundt-cake-main
LOG_LEVEL=info
```

---

## 📊 Monitoring & Logging

### PM2 Monitoring
```bash
pm2 monit              # Real-time monitoring
pm2 logs               # View all logs
pm2 logs bundt-api     # View specific app logs
```

### Database Backups
```bash
# Daily backup script
#!/bin/bash
BACKUP_DIR="/home/bundt/backups"
TIMESTAMP=$(date +%Y%m%d_%H%M%S)
pg_dump -U prod_user -h db.server.com bundt_cake_prod | \
  gzip > $BACKUP_DIR/bundt_cake_$TIMESTAMP.sql.gz

# Keep last 30 days
find $BACKUP_DIR -name "*.sql.gz" -mtime +30 -delete
```

---

## ✅ Production Checklist

### Before Going Live
- [ ] All 4 apps built successfully
- [ ] Nginx reverse proxy configured
- [ ] SSL certificates installed
- [ ] PM2 running all services
- [ ] Database backup working
- [ ] Monitoring dashboard set up
- [ ] Alerting configured

### Post-Deployment Tests
- [ ] Customer Wallet: https://wallet.bundt.local
- [ ] Scanner: https://scanner.bundt.local
- [ ] Admin: https://admin.bundt.local
- [ ] API: https://api.bundt.local/api/health
- [ ] Login flow working
- [ ] Scan functionality tested
- [ ] Database persisting data

### Monitoring
- [ ] Check PM2 services running
- [ ] Monitor CPU/Memory usage
- [ ] Watch application logs
- [ ] Verify backups executing

---

## 🚨 Emergency Procedures

### Restart Application
```bash
pm2 restart bundt-api
pm2 restart all
```

### View Logs
```bash
pm2 logs bundt-api --lines 100
tail -f /path/to/logs/app.log
```

### Database Restore
```bash
gunzip < backups/bundt_cake_<timestamp>.sql.gz | \
  psql -U prod_user -h db.server.com bundt_cake_prod
```

---

## 📞 Support Contacts

- DevOps: ops@bundt.local
- Database: dba@bundt.local
- Security: security@bundt.local

---

**Last Updated:** December 2026
