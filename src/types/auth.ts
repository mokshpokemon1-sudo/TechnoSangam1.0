export type UserRole = 'admin' | 'customer';

export interface UserProfile {
  id: string;
  name: string;
  email: string;
  avatar: string;
  role: UserRole;
  authProvider: 'google' | 'password';
  facilityAccess?: string[];
}

export interface CaptchaChallenge {
  code: string;
  canvasDataUrl?: string;
}
