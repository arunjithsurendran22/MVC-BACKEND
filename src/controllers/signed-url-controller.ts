import { Request, Response, NextFunction } from 'express';
import ApiResponse from '../utils/api-response';
import { signedUrlService } from '../services';
/**
 * Create signed url
 * @param { Request } req
 * @param { Response } res
 * @param { NextFunction } next
 */
const getSignedUrl = async (req: Request, res: Response, next: NextFunction): Promise<void> => {
  try {
    const obj = req.body;
    const signedUrl = await signedUrlService.generateSignedUrl(obj);
    const apiRespose: ApiResponse<{ signedUrl: string }> = new ApiResponse<{ signedUrl: string }>();
    apiRespose.message = 'Success!';
    apiRespose.data = { signedUrl: signedUrl };
    apiRespose.statusCode = 201;
    res.json(apiRespose);
  } catch (e) {
    next(e);
  }
};

export default {
  getSignedUrl,
};
