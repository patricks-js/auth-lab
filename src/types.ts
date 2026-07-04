export type RefreshToken = {
  tokenId: string;
  userId: string;
  familyId: string;
  revoked: boolean;
  expiresAt: number;
};
