import { Request, Response, NextFunction } from 'express';
import ApiResponse from '../utils/api-response';
import { callEstimateService } from '../services';
import { IDisconnectionLog, ParticipantType } from '../models/disconection-log-model.ts/disconnection-log-model';

const updateUserConnectionLog = async (req: Request, res: Response, next: NextFunction) => {
    try {

        const callId = req.params.callId as string || '';
        const participant = req.body.userId;
        const participantType = ParticipantType.User;
        const { event, time } = req.body;

        // Call the service to block the user
        const connectionLog: IDisconnectionLog | null = await callEstimateService.updateConnectionLog(callId, participant, participantType, event, time);

        const apiResponse: ApiResponse<{ connectionLog: IDisconnectionLog | null }> = new ApiResponse<{ connectionLog: IDisconnectionLog | null }>();
        apiResponse.message = 'Success! Connection log updated';
        apiResponse.data = { connectionLog };
        apiResponse.statusCode = 200;
        res.json(apiResponse);

    } catch (e) {
        next(e);
    }

}

export default {
    updateUserConnectionLog
};
