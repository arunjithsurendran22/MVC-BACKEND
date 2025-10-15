class FollowerEntity {
    documentStatus: boolean;
    followerId: string;
    followingId: string;
    dateFollowed: Date | null;
    createdUser: string | null;
    createdAt: Date | null;
    updatedUser: string | null;
    updatedAt: Date | null;
  
    constructor(
      documentStatus: boolean,
      followerId: string,
      followingId: string,
      dateFollowed: Date | null,
      createdUser: string | null,
      createdAt: Date | null,
      updatedUser: string | null,
      updatedAt: Date | null,
    ) {
      this.documentStatus = documentStatus;
      this.followerId = followerId;
      this.followingId = followingId;
      this.dateFollowed = dateFollowed;
      this.createdUser = createdUser;
      this.createdAt = createdAt;
      this.updatedUser = updatedUser;
      this.updatedAt = updatedAt;
    }
  }
  
  export default FollowerEntity;
  