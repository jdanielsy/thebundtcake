import { Response } from 'express';
import { AdminService } from '../services/admin.service';
import { AuthRequest } from '../middleware/auth.middleware';

export class AdminController {
  static async getDashboard(req: AuthRequest, res: Response) {
    try {
      const businessId = (req.user as any).business_id;
      const locationId = req.query.locationId as string | undefined;

      if (!businessId) {
        return res.status(401).json({
          error: 'Unauthorized',
          message: 'Invalid token',
        });
      }

      const dashboard = await AdminService.getDashboard(businessId, locationId);

      return res.status(200).json(dashboard);
    } catch (error: any) {
      console.error('Get dashboard error:', error);
      return res.status(400).json({
        error: 'Bad Request',
        message: error.message,
      });
    }
  }

  static async getCustomers(req: AuthRequest, res: Response) {
    try {
      const businessId = (req.user as any).business_id;
      const locationId = req.query.locationId as string | undefined;
      const limit = parseInt(req.query.limit as string) || 20;
      const offset = parseInt(req.query.offset as string) || 0;
      const search = req.query.search as string | undefined;

      if (!businessId) {
        return res.status(401).json({
          error: 'Unauthorized',
          message: 'Invalid token',
        });
      }

      const customers = await AdminService.getCustomers(
        businessId,
        locationId,
        limit,
        offset,
        search
      );

      return res.status(200).json(customers);
    } catch (error: any) {
      console.error('Get customers error:', error);
      return res.status(400).json({
        error: 'Bad Request',
        message: error.message,
      });
    }
  }

  static async getCustomerDetail(req: AuthRequest, res: Response) {
    try {
      const { customerId } = req.params;

      if (!customerId) {
        return res.status(400).json({
          error: 'Bad Request',
          message: 'Missing customerId',
        });
      }

      const detail = await AdminService.getCustomerDetail(customerId);

      return res.status(200).json(detail);
    } catch (error: any) {
      console.error('Get customer detail error:', error);
      return res.status(400).json({
        error: 'Bad Request',
        message: error.message,
      });
    }
  }

  static async getLoyaltyCards(req: AuthRequest, res: Response) {
    try {
      const businessId = (req.user as any).business_id;
      const locationId = req.query.locationId as string | undefined;

      if (!businessId) {
        return res.status(401).json({
          error: 'Unauthorized',
          message: 'Invalid token',
        });
      }

      const cards = await AdminService.getLoyaltyCards(businessId, locationId);

      return res.status(200).json(cards);
    } catch (error: any) {
      console.error('Get loyalty cards error:', error);
      return res.status(400).json({
        error: 'Bad Request',
        message: error.message,
      });
    }
  }

  static async createCoupon(req: AuthRequest, res: Response) {
    try {
      const { loyaltyCardId, title, description, discountPercent, discountFixed, validUntil } =
        req.body;

      if (!loyaltyCardId || !title || !validUntil) {
        return res.status(400).json({
          error: 'Bad Request',
          message: 'Missing required fields: loyaltyCardId, title, validUntil',
        });
      }

      const coupon = await AdminService.createCoupon({
        loyaltyCardId,
        title,
        description,
        discountPercent,
        discountFixed,
        validUntil: new Date(validUntil),
      });

      return res.status(201).json(coupon);
    } catch (error: any) {
      console.error('Create coupon error:', error);
      return res.status(400).json({
        error: 'Bad Request',
        message: error.message,
      });
    }
  }

  static async getCoupons(req: AuthRequest, res: Response) {
    try {
      const businessId = (req.user as any).business_id;
      const locationId = req.query.locationId as string | undefined;

      if (!businessId) {
        return res.status(401).json({
          error: 'Unauthorized',
          message: 'Invalid token',
        });
      }

      const coupons = await AdminService.getCoupons(businessId, locationId);

      return res.status(200).json(coupons);
    } catch (error: any) {
      console.error('Get coupons error:', error);
      return res.status(400).json({
        error: 'Bad Request',
        message: error.message,
      });
    }
  }
}
