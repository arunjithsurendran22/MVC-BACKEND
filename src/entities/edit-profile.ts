class EditProfileEntity {
  documentStatus: boolean;
  userHostId: string;
  name: string;
  age:number;
  profileImageUrl: string;
  languages: string[];
  bio: string;
  callSetting: string;
  state: string;
  email: string;
  approvalStatus: string; // New approvalStatus field
  createdUser: string | null;
  createdAt: Date | null;
  updatedUser: string | null;
  updatedAt: Date | null;

  constructor(
    documentStatus: boolean,
    userHostId: string,
    name: string,
    age:number,
    profileImageUrl: string,
    languages: string[],
    bio: string,
    callSetting: string,
    state: string,
    email: string,
    approvalStatus: string, // Include in the constructor
    createdUser: string | null,
    createdAt: Date | null,
    updatedUser: string | null,
    updatedAt: Date | null,
  ) {
    this.documentStatus = documentStatus;
    this.userHostId = userHostId;
    this.name = name;
    this.age = age;
    this.profileImageUrl = profileImageUrl;
    this.languages = languages;
    this.bio = bio;
    this.callSetting = callSetting;
    this.state = state;
    this.email = email;
    this.approvalStatus = approvalStatus; // Assign the value
    this.createdUser = createdUser;
    this.createdAt = createdAt;
    this.updatedUser = updatedUser;
    this.updatedAt = updatedAt;
  }
}

export default EditProfileEntity;
