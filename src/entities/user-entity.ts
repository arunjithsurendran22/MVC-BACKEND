class UserEntity {
  documentStatus: boolean;
  userName: string;
  name: string;
  email: string;
  countryCode: string;
  mobileNumber: string;
  profileImageUrl: string;
  gender: string;
  country: string;
  state: string;
  coinBalance: number;
  freeCoinBalance: number;
  fcmTokens: string[];
  createdUser: string | null;
  createdAt: Date | null;
  updatedUser: string | null;
  updatedAt: Date | null;

  constructor(
    documentStatus: boolean,
    userName: string,
    name: string,
    email: string,
    countryCode: string,
    mobileNumber: string,
    profileImageUrl: string,
    gender: string,
    country: string,
    state: string,
    coinBalance: number,
    freeCoinBalance: number,
    fcmTokens: string[],
    createdUser: string | null,
    createdAt: Date | null,
    updatedUser: string | null,
    updatedAt: Date | null,
  ) {
    this.documentStatus = documentStatus;
    this.userName = userName;
    this.name = name;
    this.email = email;
    this.countryCode = countryCode;
    this.mobileNumber = mobileNumber;
    this.profileImageUrl = profileImageUrl;
    this.gender = gender;
    this.country = country;
    this.state = state;
    this.coinBalance = coinBalance;
    this.freeCoinBalance = freeCoinBalance;
    this.fcmTokens = fcmTokens;
    this.createdUser = createdUser;
    this.createdAt = createdAt;
    this.updatedUser = updatedUser;
    this.updatedAt = updatedAt;
  }
}

export default UserEntity;
