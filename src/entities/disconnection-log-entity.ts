class DisconnectionLogEntity {
    documentStatus: boolean;
    callId: string;
    participantId: string;
    participantType: string;
    disconnectedOn: number;
    reconnectedOn: number | null;
  
    constructor(
      documentStatus: boolean,
      callId: string,
      participantId: string,
      participantType: string,
      disconnectedOn: number,
      reconnectedOn: number | null
    ) {
      this.documentStatus = documentStatus;
      this.callId = callId;
      this.participantId = participantId;
      this.participantType = participantType;
      this.disconnectedOn = disconnectedOn;
      this.reconnectedOn = reconnectedOn;
    }
  }
  
  export default DisconnectionLogEntity;