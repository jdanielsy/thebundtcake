# 📋 OPERATIONS GUIDE - Quick Reference

## 🔄 Development Workflow

### Local Development (3 terminals)

**Terminal 1 - Backend:**
```bash
cd backend
npm run dev
# API runs on http://localhost:3000
```

**Terminal 2 - Customer Wallet:**
```bash
cd frontend-customer
npm run dev
# Runs on http://localhost:5173
```

**Terminal 3 - Scanner:**
```bash
cd frontend-scanner
npm run dev
# Runs on http://localhost:5175
```

**Terminal 4 (Optional) - Admin:**
```bash
cd frontend-admin
npm run dev
# Runs on http://localhost:3001
```

---

## 🏗️ Building for Production

### Full Build
```bash
# Backend
cd backend && npm run build

# Customer Wallet
cd frontend-customer && npm run build

# Scanner
cd frontend-scanner && npm run build

# Admin Dashboard
cd frontend-admin && npm run build
```

### Verify Builds
```bash
ls -lh backend/dist/
ls -lh frontend-customer/dist/
ls -lh frontend-scanner/dist/
ls -lh frontend-admin/dist/
```

---

## 🧪 Testing

### Unit Tests (Backend)
```bash
cd backend
npm test                # Run once
npm run test:watch     # Watch mode
npm run test:coverage  # With coverage report
```

### Expected Result
```
Test Suites: 1 passed, 1 total
Tests:       4 passed, 4 total
Coverage:    > 70%
```

---

## 🗄️ Database Management

### Prisma Commands
```bash
npm run db:migrate    # Run migrations
npm run db:reset      # Reset database (dev only!)
npm run db:seed       # Seed test data
npm run db:studio     # Visual database explorer
```

### Manual Queries
```bash
npm run db:push       # Push schema to database
```

---

## 🔐 Secrets & Configuration

### Generate JWT Secret
```bash
node -e "console.log(require('crypto').randomBytes(32).toString('hex'))"
```

### Environment Files
```bash
# Backend
cp backend/.env.example backend/.env
# Edit backend/.env with real values

# Frontend Customer
cp frontend-customer/.env.example frontend-customer/.env

# Frontend Scanner
cp frontend-scanner/.env.example frontend-scanner/.env

# Frontend Admin
cp frontend-admin/.env.example frontend-admin/.env
```

---

## 🚀 Deployment Commands

### Production Database Setup
```bash
# Backup before migration
pg_dump production_db > backup_$(date +%Y%m%d).sql

# Run migrations
DATABASE_URL="postgresql://prod_user:pwd@host/db" npm run db:migrate

# Verify
npm run db:push
```

### Production Build & Deploy
```bash
# Build everything
npm run build --all

# Package for deployment
tar -czf bundt-cake-prod.tar.gz backend/dist frontend-*/dist

# Transfer to production server
scp bundt-cake-prod.tar.gz user@server:/opt/bundt-cake/

# On production server
cd /opt/bundt-cake
tar -xzf bundt-cake-prod.tar.gz
npm install --production
pm2 restart bundt-api
```

---

## 🔍 Troubleshooting

### API Not Responding
```bash
# Check if running
curl http://localhost:3000/health

# Check logs
npm run dev  # Run with output visible

# Restart
pm2 restart bundt-api
```

### Frontend Not Loading
```bash
# Clear cache
rm -rf frontend-*/node_modules/.vite
npm run dev

# Check port conflicts
lsof -i :5173  # Customer Wallet
lsof -i :5175  # Scanner
lsof -i :3001  # Admin
```

### Database Connection Issues
```bash
# Test connection
psql $DATABASE_URL -c "SELECT NOW();"

# Check credentials
grep DATABASE_URL .env

# Verify PostgreSQL is running
sudo systemctl status postgresql
```

---

## 📊 Performance Monitoring

### Check API Performance
```bash
# Response time
time curl http://localhost:3000/api/health

# Load testing (apache-bench)
ab -n 100 -c 10 http://localhost:3000/api/health
```

### Database Monitoring
```bash
# Active queries
psql bundt_cake_prod -c "SELECT pid, query FROM pg_stat_statements;"

# Table sizes
psql bundt_cake_prod -c "SELECT schemaname, tablename, pg_size_pretty(pg_total_relation_size(schemaname||'.'||tablename)) FROM pg_tables;"
```

---

## 🔄 Git Workflow

### Create Feature Branch
```bash
git checkout -b feature/wallet-improvements
# Make changes...
git add .
git commit -m "feat: improve wallet UI"
git push origin feature/wallet-improvements
```

### Merge to Main
```bash
git checkout main
git pull origin main
git merge feature/wallet-improvements
git push origin main
```

### Deployment from Main
```bash
git checkout main
git pull origin main
npm run build --all
# Deploy...
```

---

## 📱 Testing Environments

### Local (Development)
- API: http://localhost:3000
- Wallet: http://localhost:5173
- Scanner: http://localhost:5175
- Admin: http://localhost:3001

### Staging
- API: https://api-staging.bundt.local
- Wallet: https://wallet-staging.bundt.local
- Scanner: https://scanner-staging.bundt.local
- Admin: https://admin-staging.bundt.local

### Production
- API: https://api.bundt.local
- Wallet: https://wallet.bundt.local
- Scanner: https://scanner.bundt.local
- Admin: https://admin.bundt.local

---

## 🚨 Emergency Procedures

### Kill Stuck Process
```bash
# Find process
lsof -i :3000
# Kill it
kill -9 <PID>
```

### Emergency Rollback
```bash
git revert <commit-hash>
npm run build
pm2 restart all
```

### Database Emergency Restore
```bash
# Stop application
pm2 stop bundt-api

# Restore from backup
psql bundt_cake_prod < backup_20261218.sql

# Start application
pm2 start bundt-api
```

---

## 📞 Quick Links

- Production Guide: `PRODUCTION_GUIDE.md`
- Production Summary: `PRODUCTION_SUMMARY.md`
- Deployment Checklist: `PRODUCTION_SUMMARY.md#deployment-checklist`
- README: `README.md`

---

*Last Updated: December 18, 2026*
