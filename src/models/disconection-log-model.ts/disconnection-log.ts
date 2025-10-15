import { Schema, model, Model } from 'mongoose';
import { IDisconnectionLog, ParticipantType } from './disconnection-log-model';

const disconnectionLogSchema = new Schema<IDisconnectionLog>({
  documentStatus: { type: Boolean, required: true, default: true },
  callId: { type: Schema.Types.ObjectId, required: true },
  participantId: { type: Schema.Types.ObjectId, required: true },
  participantType: { type: String, enum: ParticipantType },
  disconnectedOn: { type: Number, default: null },
  reconnectedOn: { type: Number, default: null },
});

const DISCONNECTION_LOG: Model<IDisconnectionLog> = model<IDisconnectionLog>('DisconnectionLog', disconnectionLogSchema);

export default DISCONNECTION_LOG;
