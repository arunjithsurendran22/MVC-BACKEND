import { Types } from "mongoose";
import DisconnectionLogEntity from "../entities/disconnection-log-entity";
import DISCONNECTION_LOG from "../models/disconection-log-model.ts/disconnection-log";
import { Event, IDisconnectionLog } from "../models/disconection-log-model.ts/disconnection-log-model";

/**
 * Add disconnection log
 * @param disconnectionLogEntity 
 * @returns 
 */
const addConnectionLog = async (disconnectionLogEntity: DisconnectionLogEntity): Promise<IDisconnectionLog> => {
    const connectionLog = new DISCONNECTION_LOG(disconnectionLogEntity);
    return await connectionLog.save();
};

/**
 * find last disconnection log of a participant
 * @param participant 
 * @returns 
 */
const findLastDisconnectionLog = async (participant: string) => {
    return await DISCONNECTION_LOG.findOne({ participantId: new Types.ObjectId(participant), event: Event.disconection }).sort({ disconnectedOn: -1 })
}

/**
 * Update a disconnection log record by id
 * @param id 
 * @param updateData 
 * @returns 
 */
const updateConnectionLog = async (id: Types.ObjectId, updateData: any)=> {
    return await DISCONNECTION_LOG.findByIdAndUpdate(id, updateData, {new: true})
}

/**
 * Find all disconnection logs under a call
 * @param callId 
 * @returns 
 */
const findDisconnectionLogs = async (callId: string) => {
    return await DISCONNECTION_LOG.find({callId :new Types.ObjectId(callId), documentStatus :true}).sort({ disconnectedOn: 1 })
}

export default {
    addConnectionLog,
    findLastDisconnectionLog,
    updateConnectionLog,
    findDisconnectionLogs
}