import { Response } from 'express';
import { CustomerService } from '../services/customer.service';
import { AuthRequest } from '../middleware/auth.middleware';

export class CustomerController {
  static async getProfile(req: AuthRequest, res: Response) {
    try {
      const customerId = (req.user as any).sub;

      if (!customerId) {
        return res.status(401).json({
          error: 'Unauthorized',
          message: 'Invalid token',
        });
      }

      const profile = await CustomerService.getProfile(customerId);

      return res.status(200).json(profile);
    } catch (error: any) {
      console.error('Get profile error:', error);
      return res.status(400).json({
        error: 'Bad Request',
        message: error.message,
      });
    }
  }

  static async getWallet(req: AuthRequest, res: Response) {
    try {
      const customerId = (req.user as any).sub;

      if (!customerId) {
        return res.status(401).json({
          error: 'Unauthorized',
          message: 'Invalid token',
        });
      }

      const wallet = await CustomerService.getWallet(customerId);

      return res.status(200).json(wallet);
    } catch (error: any) {
      console.error('Get wallet error:', error);
      return res.status(400).json({
        error: 'Bad Request',
        message: error.message,
      });
    }
  }

  static async getTransactions(req: AuthRequest, res: Response) {
    try {
      const customerId = (req.user as any).sub;
      const limit = parseInt(req.query.limit as string) || 50;
      const offset = parseInt(req.query.offset as string) || 0;

      if (!customerId) {
        return res.status(401).json({
          error: 'Unauthorized',
          message: 'Invalid token',
        });
      }

      const history = await CustomerService.getTransactionHistory(customerId, limit, offset);

      return res.status(200).json(history);
    } catch (error: any) {
      console.error('Get transactions error:', error);
      return res.status(400).json({
        error: 'Bad Request',
        message: error.message,
      });
    }
  }

  static async redeemCoupon(req: AuthRequest, res: Response) {
    try {
      const customerId = (req.user as any).sub;
      const { couponId } = req.params;

      if (!customerId) {
        return res.status(401).json({
          error: 'Unauthorized',
          message: 'Invalid token',
        });
      }

      if (!couponId) {
        return res.status(400).json({
          error: 'Bad Request',
          message: 'Missing couponId',
        });
      }

      const result = await CustomerService.redeemCoupon(customerId, couponId);

      return res.status(200).json(result);
    } catch (error: any) {
      console.error('Redeem coupon error:', error);
      return res.status(400).json({
        error: 'Bad Request',
        message: error.message,
      });
    }
  }
}
