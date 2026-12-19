import { Request, Response } from 'express';
import { AuthService } from '../services/auth.service';
import { ScannerService } from '../services/scanner.service';
import { AuthRequest } from '../middleware/auth.middleware';

export class ScannerController {
  static async authenticate(req: Request, res: Response) {
    try {
      const { email, password } = req.body;

      if (!email || !password) {
        return res.status(400).json({
          error: 'Bad Request',
          message: 'Missing email or password',
        });
      }

      const result = await AuthService.loginEmployee({ email, password });

      return res.status(200).json(result);
    } catch (error: any) {
      console.error('Scanner authenticate error:', error);
      return res.status(401).json({
        error: 'Unauthorized',
        message: error.message,
      });
    }
  }

  static async scan(req: AuthRequest, res: Response) {
    try {
      const { qrCode } = req.body;

      if (!qrCode) {
        return res.status(400).json({
          error: 'Bad Request',
          message: 'Missing qrCode',
        });
      }

      // Get employee from token
      const employeeId = (req.user as any).sub;
      const locationId = (req.user as any).location_id;

      if (!employeeId || !locationId) {
        return res.status(401).json({
          error: 'Unauthorized',
          message: 'Invalid token - missing employeeId or locationId',
        });
      }

      const result = await ScannerService.scanQR({
        qrCode,
        employeeId,
        locationId,
      });

      return res.status(200).json(result);
    } catch (error: any) {
      console.error('Scanner scan error:', error);
      return res.status(400).json({
        error: 'Bad Request',
        message: error.message,
      });
    }
  }

  static async undo(req: AuthRequest, res: Response) {
    try {
      const { transactionId } = req.body;

      if (!transactionId) {
        return res.status(400).json({
          error: 'Bad Request',
          message: 'Missing transactionId',
        });
      }

      const employeeId = (req.user as any).sub;

      const result = await ScannerService.undoTransaction({
        transactionId,
        employeeId,
      });

      return res.status(200).json(result);
    } catch (error: any) {
      console.error('Scanner undo error:', error);
      return res.status(400).json({
        error: 'Bad Request',
        message: error.message,
      });
    }
  }

  static async session(req: AuthRequest, res: Response) {
    try {
      const employeeId = (req.user as any).sub;

      if (!employeeId) {
        return res.status(401).json({
          error: 'Unauthorized',
          message: 'Invalid token',
        });
      }

      const result = await ScannerService.getSessionInfo(employeeId);

      return res.status(200).json(result);
    } catch (error: any) {
      console.error('Scanner session error:', error);
      return res.status(400).json({
        error: 'Bad Request',
        message: error.message,
      });
    }
  }

  static async history(req: AuthRequest, res: Response) {
    try {
      const employeeId = (req.user as any).sub;
      const limit = parseInt(req.query.limit as string) || 10;

      if (!employeeId) {
        return res.status(401).json({
          error: 'Unauthorized',
          message: 'Invalid token',
        });
      }

      const result = await ScannerService.getTransactionHistory(employeeId, limit);

      return res.status(200).json(result);
    } catch (error: any) {
      console.error('Scanner history error:', error);
      return res.status(400).json({
        error: 'Bad Request',
        message: error.message,
      });
    }
  }
}
