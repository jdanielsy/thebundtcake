import { Router } from 'express';
import { CustomerController } from '../controllers/customer.controller';
import { authMiddleware } from '../middleware/auth.middleware';

const router = Router();

router.get('/me', authMiddleware, CustomerController.getProfile);
router.get('/me/wallet', authMiddleware, CustomerController.getWallet);
router.get('/me/transactions', authMiddleware, CustomerController.getTransactions);
router.post('/me/coupons/:couponId/redeem', authMiddleware, CustomerController.redeemCoupon);

export default router;
