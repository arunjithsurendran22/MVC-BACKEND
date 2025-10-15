import ApiResponse from '../utils/api-response';
import ERROR from '../middlewares/web_server/http-error';
import { RtcTokenBuilder, RtcRole, RtmTokenBuilder, RtmRole } from 'agora-access-token';
import { Request, Response } from 'express';

const APP_ID = process.env.APP_ID;
const APP_CERTIFICATE = process.env.APP_CERTIFICATE;

// RTC Token for audio/video
const generateRTCToken = (req: Request, resp: Response) => {
  resp.header('Access-Control-Allow-Origin', '*');
  const channelName = req.params.channelName;
  if (!channelName || channelName.trim() === '') {
    throw new ERROR.BadRequestError('Error: Channel name is required');
  }

  const uid = req.query.uid ? (req.query.uid as string) : '0';
  const role = RtcRole.PUBLISHER;
  const defaultExpireTime = 3600;
  const expireTime = req.query.expiry ? parseInt(req.query.expiry as string, 10) : defaultExpireTime;
  const currentTime = Math.floor(Date.now() / 1000);
  const privilegeExpireTime = currentTime + expireTime;

  try {
    const token = RtcTokenBuilder.buildTokenWithAccount(
      APP_ID as string,
      APP_CERTIFICATE as string,
      channelName,
      uid,
      role,
      privilegeExpireTime,
    );
    const apiResponse = new ApiResponse<{ rtcToken: string }>();
    apiResponse.message = 'RTC Token generated successfully';
    apiResponse.data = { rtcToken: token };
    apiResponse.statusCode = 200;
    resp.json(apiResponse);
  } catch (error) {
    throw new ERROR.BadRequestError('Failed to generate RTC Token');
  }
};

// RTM Token for text messaging
const generateRTMToken = (req: Request, resp: Response) => {
  resp.header('Access-Control-Allow-Origin', '*');
  const uid = req.params.uid;
  if (!uid || uid.trim() === '') {
    throw new ERROR.BadRequestError('Error: UID is required');
  }
  
  const role = RtmRole.Rtm_User;
  const defaultExpireTime = 3600;
  const expireTime = req.query.expiry ? parseInt(req.query.expiry as string, 10) : defaultExpireTime;
  const currentTime = Math.floor(Date.now() / 1000);
  const privilegeExpireTime = currentTime + expireTime;

  try {
    const token = RtmTokenBuilder.buildToken(APP_ID as string, APP_CERTIFICATE as string, uid, role, privilegeExpireTime);
    const apiResponse = new ApiResponse<{ rtcToken: string }>();
    apiResponse.message = 'RTC Token generated successfully';
    apiResponse.data = { rtcToken: token };
    apiResponse.statusCode = 200;
    resp.json(apiResponse);
  } catch (error) {
    throw new ERROR.BadRequestError('Failed to generate RTM Token');
  }
};

export default { generateRTCToken, generateRTMToken };
