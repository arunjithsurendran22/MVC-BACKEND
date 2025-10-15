import { Document, Types } from 'mongoose';
// Enum for Participant Type
export enum ParticipantType {
    Host = 'Host',
    User = 'User',
  }

  export enum Event {
    disconection = 'disconnection',
    reconnection = 'reconnection',
  }

export interface IDisconnectionLog extends Document {
    _id: Types.ObjectId;
    documentStatus: boolean;
    callId: Types.ObjectId;
    participantId: Types.ObjectId;
    participantType: ParticipantType;
    disconnectedOn: Number;
    reconnectedOn: Number | null;
}
