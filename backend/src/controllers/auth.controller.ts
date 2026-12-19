import { Request, Response } from 'express';
import { AuthService } from '../services/auth.service';

export class AuthController {
  static async register(req: Request, res: Response) {
    try {
      const { phone, fullName, email, password, locationId, userType } = req.body;

      // Validate required fields
      if (!phone || !fullName || !password || !locationId) {
        return res.status(400).json({
          error: 'Bad Request',
          message: 'Missing required fields: phone, fullName, password, locationId',
        });
      }

      if (userType === 'customer') {
        const result = await AuthService.registerCustomer({
          phone,
          fullName,
          email,
          password,
          locationId,
        });

        return res.status(201).json(result);
      }

      return res.status(400).json({
        error: 'Bad Request',
        message: 'Invalid user type',
      });
    } catch (error: any) {
      console.error('Register error:', error);
      return res.status(400).json({
        error: 'Bad Request',
        message: error.message,
      });
    }
  }

  static async login(req: Request, res: Response) {
    try {
      const { email, phone, password, userType, locationId } = req.body;

      // Validate required fields
      if (!password || !userType) {
        return res.status(400).json({
          error: 'Bad Request',
          message: 'Missing required fields: password, userType',
        });
      }

      let result;

      switch (userType) {
        case 'customer':
          if (!phone && !email) {
            return res.status(400).json({
              error: 'Bad Request',
              message: 'Missing email or phone for customer login',
            });
          }
          result = await AuthService.loginCustomer({
            email,
            phone,
            password,
            locationId,
          });
          break;

        case 'employee':
          if (!email) {
            return res.status(400).json({
              error: 'Bad Request',
              message: 'Missing email for employee login',
            });
          }
          result = await AuthService.loginEmployee({ email, password });
          break;

        case 'admin':
          if (!email) {
            return res.status(400).json({
              error: 'Bad Request',
              message: 'Missing email for admin login',
            });
          }
          result = await AuthService.loginAdmin({ email, password });
          break;

        default:
          return res.status(400).json({
            error: 'Bad Request',
            message: 'Invalid user type',
          });
      }

      return res.status(200).json(result);
    } catch (error: any) {
      console.error('Login error:', error);
      return res.status(401).json({
        error: 'Unauthorized',
        message: error.message,
      });
    }
  }

  static async refresh(req: Request, res: Response) {
    try {
      const { refreshToken } = req.body;

      if (!refreshToken) {
        return res.status(400).json({
          error: 'Bad Request',
          message: 'Missing refreshToken',
        });
      }

      const result = await AuthService.refreshToken(refreshToken);

      return res.status(200).json(result);
    } catch (error: any) {
      console.error('Refresh error:', error);
      return res.status(401).json({
        error: 'Unauthorized',
        message: error.message,
      });
    }
  }
}
