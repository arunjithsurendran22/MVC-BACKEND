class HostEntity {
    documentStatus: boolean;
    userName: string;
    name: string;
    countryCode: string;
    mobileNumber: string;
    password: string;
    profileImageUrl: string;
    gender: string;
    age:number;
    languages: string[];
    coinBalance: number;
    freeCoinBalance: number;
    fcmTokens: string[];
    isOnline: boolean;
    rating: number;
    ratingCount: number;
    bio: string;
    callSetting: string;
    accountType: string;
    email: string;
    approvalStatus: string;
    isBusy: boolean;
    accountStatus: string;
    state: string;
    createdUser: string | null;
    createdAt: Date | null;
    updatedUser: string | null;
    updatedAt: Date | null;
  
    constructor(
      documentStatus: boolean,
      userName: string,
      name: string,
      countryCode: string,
      mobileNumber: string,
      password: string,
      profileImageUrl: string,
      gender: string,
      age:number,
      languages: string[],
      coinBalance: number,
      freeCoinBalance: number,
      fcmTokens: string[],
      isOnline: boolean,
      rating: number,
      ratingCount: number,
      bio: string,
      callSetting: string,
      accountType: string,
      email: string,
      approvalStatus: string,
      isBusy: boolean,
      accountStatus :string,
      state: string,
      createdUser: string | null,
      createdAt: Date | null,
      updatedUser: string | null,
      updatedAt: Date | null,
    ) {
      this.documentStatus = documentStatus;
      this.userName = userName;
      this.name = name;
      this.countryCode = countryCode;
      this.mobileNumber = mobileNumber;
      this.password = password;
      this.profileImageUrl = profileImageUrl;
      this.gender = gender;
      this.age = age;
      this.languages = languages;
      this.coinBalance = coinBalance;
      this.freeCoinBalance = freeCoinBalance;
      this.fcmTokens = fcmTokens;
      this.isOnline = isOnline;
      this.rating = rating;
      this.ratingCount = ratingCount;
      this.bio = bio;
      this.callSetting = callSetting;
      this.accountType = accountType;
      this.email = email;
      this.approvalStatus = approvalStatus;
      this.isBusy = isBusy;
      this.accountStatus = accountStatus;
      this.state = state
      this.createdUser = createdUser;
      this.createdAt = createdAt;
      this.updatedUser = updatedUser;
      this.updatedAt = updatedAt;
    }
  }
  
  export default HostEntity;
  