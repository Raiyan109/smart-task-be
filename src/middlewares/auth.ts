import { NextFunction, Request, RequestHandler, Response } from 'express';
import httpStatus from 'http-status';
import jwt, { JwtPayload } from 'jsonwebtoken';
import config from '../config';
import { TUserRole } from '../modules/User/user.interface';
import catchAsync from '../utils/catchAsync';
import userModel from '../modules/User/user.model';
import AdminModel from '../modules/Admin/admin.model';
import { IAdminInterface } from '../modules/Admin/admin.interface';

export const auth = (...requiredRole: TUserRole[]) => {
  return async (req: Request, res: Response, next: NextFunction): Promise<void> => {
    try {
      // const token = req.headers.authorization?.split(' ')[1] || req.cookies?.token;
      // Check for token in multiple locations
      const token =
        req.headers.authorization?.split(' ')[1] ||
        req.cookies?.['next-auth.session-token'] ||
        req.cookies?.token;

      console.log('req.headers >>>>>>>>>', req.headers);
      console.log('token >>>>>>>>>', token);
      if (!token) {
        res.status(httpStatus.UNAUTHORIZED).json({
          success: false,
          statusCode: 401,
          message: 'You have no access to this route',
        });
        return;
      }

      const decoded = jwt.verify(
        token,
        config.jwt_access_secret as string,
      ) as JwtPayload;

      console.log('decoded >>>>>>>>>', decoded);

      const { role, user_phone, admin_phone, _id } = decoded;

      let userData;
      if (role === 'user') {
        userData = await userModel.findOne({
          _id,
          $or: [
            { user_phone: user_phone ?? null },
            { user_email: decoded.user_email ?? null },
          ],
        });
      }

      // if (role === 'admin') {
      //   userData = await AdminModel.findOne({ admin_phone });
      // }
      if (role !== 'user') {
        userData = await AdminModel.findOne({ admin_phone })
      }

      console.log('userData >>>>>>>>>', userData);

      if (!userData) {
        res.status(httpStatus.UNAUTHORIZED).json({
          success: false,
          statusCode: 401,
          message: 'You have no access to this route',
        });
        return;
      }

      // if (requiredRole && !requiredRole.includes(role)) {
      //   res.status(httpStatus.UNAUTHORIZED).json({
      //     success: false,
      //     statusCode: 401,
      //     message: 'You have no access to this route',
      //   });
      //   return;
      // }

      // req.user = decoded;
      req.user = {
        ...decoded,
        _id: userData._id,
        // permissions: role !== 'user' ? (userData as IAdminInterface).admin_role_id : null
      };
      next();
    } catch (error) {
      next(error);
    }
  };
};

