export interface AuthenticatedUser {
  id?: string;
  sub?: string;
  email?: string;
  roles?: string[];
  [key: string]: unknown;
}

declare global {
  namespace Express {
    interface Request {
      user?: AuthenticatedUser;
    }
  }
}
