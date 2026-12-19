import { Router } from 'express';
import { AdminController } from '../controllers/admin.controller';
import { authMiddleware } from '../middleware/auth.middleware';

const router = Router();

router.get('/dashboard', authMiddleware, AdminController.getDashboard);
router.get('/customers', authMiddleware, AdminController.getCustomers);
router.get('/customers/:customerId', authMiddleware, AdminController.getCustomerDetail);
router.get('/loyalty-cards', authMiddleware, AdminController.getLoyaltyCards);
router.post('/coupons', authMiddleware, AdminController.createCoupon);
router.get('/coupons', authMiddleware, AdminController.getCoupons);

export default router;
