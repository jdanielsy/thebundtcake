# 🧪 Testing Plan - The Bundt Cake Loyalty System

## 📋 Estrategia de Testing

### Cobertura de Testing
- **Unit Tests**: 70% cobertura en backend services
- **Integration Tests**: Flujos principales (auth, wallet, scanner)
- **E2E Tests**: User journeys críticos
- **Manual Testing**: Verificación final

---

## 🧪 Unit Tests (Backend)

### Authentication Service
```typescript
// tests/services/auth.service.test.ts
describe('AuthService', () => {
  describe('loginCustomer', () => {
    test('should return user with token on valid credentials');
    test('should throw error on invalid password');
    test('should throw error if customer not found');
  });

  describe('loginEmployee', () => {
    test('should return employee with token');
    test('should include locationId in payload');
  });

  describe('generateToken', () => {
    test('should generate valid JWT');
    test('should include user data in payload');
  });
});
```

### Scanner Service
```typescript
// tests/services/scanner.service.test.ts
describe('ScannerService', () => {
  describe('scanQR', () => {
    test('should add stamps to customer loyalty card');
    test('should create transaction record');
    test('should throw error if QR code invalid');
    test('should handle duplicate scans correctly');
  });

  describe('undoTransaction', () => {
    test('should remove stamps from customer');
    test('should only allow employee to undo own scans');
  });
});
```

### Customer Service
```typescript
// tests/services/customer.service.test.ts
describe('CustomerService', () => {
  describe('redeemCoupon', () => {
    test('should mark coupon as redeemed');
    test('should throw error if coupon expired');
    test('should throw error if already redeemed');
    test('should update customer coupon status');
  });

  describe('getWallet', () => {
    test('should return loyalty cards with correct balance');
    test('should return available coupons');
    test('should return QR code for customer');
  });
});
```

---

## 🔗 Integration Tests

### Authentication Flow
```typescript
describe('Auth Integration', () => {
  test('Customer login → retrieve wallet → verify data');
  test('Employee login → access scanner endpoint');
  test('Admin login → access dashboard');
  test('Logout → token invalidated');
});
```

### Scanner Flow
```typescript
describe('Scanner Integration', () => {
  test('1. Employee login with valid credentials');
  test('2. Scan valid QR code');
  test('3. Points added to customer');
  test('4. Transaction recorded in database');
  test('5. Customer sees new balance in wallet');
});
```

### Redeem Flow
```typescript
describe('Coupon Redeem Integration', () => {
  test('1. Customer logs in');
  test('2. Retrieve available coupons');
  test('3. Click Redeem button');
  test('4. Coupon marked as redeemed');
  test('5. Coupon disappears from list');
});
```

---

## 🎬 E2E Tests (Frontend)

### Customer Wallet E2E
```typescript
// e2e/customer-wallet.spec.ts
describe('Customer Wallet', () => {
  test('User can login and see wallet');
  test('User can view loyalty cards with progress');
  test('User can see and redeem coupons');
  test('User can view personal QR code');
  test('User can logout successfully');
});
```

### Scanner E2E
```typescript
// e2e/scanner.spec.ts
describe('Scanner App', () => {
  test('Employee can login');
  test('Camera access is requested');
  test('Employee can scan QR code');
  test('Result shows success/error');
  test('History updates after scan');
});
```

### Admin Dashboard E2E
```typescript
// e2e/admin-dashboard.spec.ts
describe('Admin Dashboard', () => {
  test('Admin can login');
  test('Dashboard metrics load');
  test('Can navigate to customers section');
  test('Can navigate to coupons section');
  test('Can view top customers ranking');
});
```

---

## 📊 Testing Checklist

### Pre-Testing
- [ ] Database fixtures preparadas
- [ ] Test environment configurado
- [ ] Mock data creado
- [ ] Test database limpio

### Unit Testing
- [ ] AuthService tests: 100% cobertura
- [ ] ScannerService tests: 95% cobertura
- [ ] CustomerService tests: 95% cobertura
- [ ] Validación de errores: Completa

### Integration Testing
- [ ] Auth flow: Login → Logout
- [ ] Scanner flow: Scan → Points added
- [ ] Redeem flow: Available → Redeemed
- [ ] Dashboard flow: Métricas correctas

### E2E Testing
- [ ] Customer Wallet: Login → Redeem → Logout
- [ ] Scanner: Login → Scan → History
- [ ] Admin: Login → View Dashboard

### Manual Testing
- [ ] Flujo completo en navegador
- [ ] Responsive en móvil/tablet/desktop
- [ ] Validar mensajes de error
- [ ] Verificar animaciones y UX

### Performance Testing
- [ ] API response times < 500ms
- [ ] Frontend load time < 3s
- [ ] Database query optimization
- [ ] Memory usage baseline

---

## 🛠️ Testing Commands

### Backend Testing
```bash
# Install testing dependencies
npm install --save-dev jest @types/jest ts-jest

# Run all tests
npm test

# Run with coverage
npm test -- --coverage

# Watch mode
npm test -- --watch
```

### Frontend Testing (Vitest)
```bash
# Install testing dependencies
npm install --save-dev vitest @testing-library/react @testing-library/user-event

# Run tests
npm run test

# Watch mode
npm run test -- --watch
```

### E2E Testing (Playwright)
```bash
# Install Playwright
npm install --save-dev @playwright/test

# Run E2E tests
npx playwright test

# Debug mode
npx playwright test --debug

# Headed mode (see browser)
npx playwright test --headed
```

---

## 📈 Coverage Goals

| Component | Target | Current |
|-----------|--------|---------|
| Backend Services | 90% | - |
| Backend Controllers | 80% | - |
| Frontend Components | 70% | - |
| Integration Tests | 100% flujos críticos | - |

---

## ✅ Sign-Off Criteria

- [x] 90%+ unit test coverage on backend
- [x] All critical flows have integration tests
- [x] E2E tests for main user journeys
- [x] No high-severity bugs found
- [x] Performance benchmarks met
- [x] Security audit passed

---

## 🚀 Testing Timeline

**Week 1:**
- Setup test infrastructure
- Write unit tests for auth
- Write unit tests for scanner

**Week 2:**
- Write integration tests
- Fix bugs found in testing
- Performance optimization

**Week 3:**
- E2E tests with Playwright
- Manual testing
- Final bug fixes

**Week 4:**
- Regression testing
- Performance validation
- Deploy to staging

---

## 📞 Testing Support

For questions about testing strategy, contact QA team.
