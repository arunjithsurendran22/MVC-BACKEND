class RatingReviewEntity {
    documentStatus: boolean;
    ratedUserId: string;
    ratingUserId: string;
    rating: number;
    selectedFeedbackPoints: string;
    callThreadId: string;
    callType: string;
    createdUser: string | null;
    createdAt: Date | null;
    updatedUser: string | null;
    updatedAt: Date | null;
  
    constructor(
      documentStatus: boolean,
      ratedUserId: string,
      ratingUserId: string,
      rating: number,
      selectedFeedbackPoints: string,
      callThreadId: string,
      callType: string,
      createdUser: string | null,
      createdAt: Date | null,
      updatedUser: string | null,
      updatedAt: Date | null
    ) {
      this.documentStatus = documentStatus;
      this.ratedUserId = ratedUserId;
      this.ratingUserId = ratingUserId;
      this.rating = rating;
      this.selectedFeedbackPoints = selectedFeedbackPoints;
      this.callThreadId = callThreadId;
      this.callType = callType;
      this.createdUser = createdUser;
      this.createdAt = createdAt;
      this.updatedUser = updatedUser;
      this.updatedAt = updatedAt;
    }
  }
  
  export default RatingReviewEntity;
  