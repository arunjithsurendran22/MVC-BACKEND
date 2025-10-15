class CallLogEntity {
    documentStatus: boolean;
    userId: string;
    userName: string;
    userProfileImage: string;
    hostId: string;
    callType: string;
    totalDuration: number;
    earnedCoins: number;
    earnedFreeCoins: number;
    startedOn: Date | null;
    endedOn: Date | null;
    createdUser: string | null;
    createdAt: Date | null;
    updatedUser: string | null;
    updatedAt: Date | null;
  
    constructor(
      documentStatus: boolean,
      userId: string,
      userName: string,
      userProfileImage: string,
      hostId: string,
      callType: string,
      totalDuration: number,
      earnedCoins: number,
      earnedFreeCoins: number,
      startedOn: Date | null,
      endedOn: Date | null,
      createdUser: string | null,
      createdAt: Date | null,
      updatedUser: string | null,
      updatedAt: Date | null,
    ) {
      this.documentStatus = documentStatus;
      this.userId = userId;
      this.userName = userName;
      this.userProfileImage = userProfileImage;
      this.hostId = hostId;
      this.callType = callType;
      this.totalDuration = totalDuration;
      this.earnedCoins = earnedCoins;
      this.earnedFreeCoins = earnedFreeCoins;
      this.startedOn = startedOn;
      this.endedOn = endedOn;
      this.createdUser = createdUser;
      this.createdAt = createdAt;
      this.updatedUser = updatedUser;
      this.updatedAt = updatedAt;
    }
}

export default CallLogEntity;
