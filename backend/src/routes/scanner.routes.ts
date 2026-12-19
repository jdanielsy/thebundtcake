import { Router } from 'express';
import { ScannerController } from '../controllers/scanner.controller';
import { authMiddleware } from '../middleware/auth.middleware';

const router = Router();

router.post('/authenticate', ScannerController.authenticate);
router.post('/scan', authMiddleware, ScannerController.scan);
router.post('/undo', authMiddleware, ScannerController.undo);
router.get('/session', authMiddleware, ScannerController.session);
router.get('/history', authMiddleware, ScannerController.history);

export default router;

