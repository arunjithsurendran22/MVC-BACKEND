import { Request, Response, NextFunction } from 'express';
import jwt from 'jsonwebtoken';
import ERROR from '../web_server/http-error';
import config from '../../config/config';
import { blockRepository, userRepository } from '../../repositories';

/**
 * @function verifyUser //verify header token and extract user ID
 * @param req
 * @param res
 * @param next
 */
export const verifyUser = async(req: Request, res: Response, next: NextFunction) => {
  try {
    const authHeader = req.headers['authorization'];
    const token = authHeader && authHeader.split(' ')[1];

    if (token == null) throw new ERROR.BadRequestError('Authorization Error: Token missing!');
    const payload: any = await new Promise((resolve, reject) => {
      jwt.verify(token, config.jwt.secret as string, (err, decoded) => {
        if (err) reject(new ERROR.AuthorizationError('Authorization Error: Token verification failed!'));
        resolve(decoded);
      });
    });
     // Check if the user exists and is not blocked
  const findUserData = await userRepository.findUserById(payload.sub);
  const isBlocked = await blockRepository.findAdminBlockedMe(payload.sub);
  
  if (!findUserData || isBlocked) {
    
    throw new ERROR.AuthorizationError('Authorization Error: User does not exist or account has been blocked!');
  }
    req.body.userId = payload.sub;
    next();
  } catch (e) {
    next(e);
  }
};

