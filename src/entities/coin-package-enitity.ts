class CoinPackageEntity {
    documentStatus: boolean;
    coins: number;
    price: number;
    packageName: string
    createdUser: string | null;
    createdAt: Date | null;
    updatedUser: string | null;
    updatedAt: Date | null;
  
    constructor(
      documentStatus: boolean,
      coins: number,
      price: number,
      packageName: string,
      createdUser: string | null,
      createdAt: Date | null,
      updatedUser: string | null,
      updatedAt: Date | null,
    ) {
      this.documentStatus = documentStatus;
      this.coins = coins;
      this.price = price;
      this.packageName = packageName;
      this.createdUser = createdUser;
      this.createdAt = createdAt;
      this.updatedUser = updatedUser;
      this.updatedAt = updatedAt;
    }
  }
  
  export default CoinPackageEntity;
  