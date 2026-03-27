declare global {
  namespace Express {
    interface AuthUser {
      id: number;
      email: string;
      role: "admin" | "staff" | "citizen";
      departmentId: number | null;
    }

    interface Request {
      user?: AuthUser;
    }
  }
}

export {};
