import os from "node:os";
import path from "node:path";
import dotenv from "dotenv";

dotenv.config();

const resolveUploadDir = () => {
  const configuredDir = process.env.UPLOAD_DIR ?? "uploads";

  if (path.isAbsolute(configuredDir)) {
    return configuredDir;
  }

  if (process.env.VERCEL) {
    return path.join(os.tmpdir(), configuredDir);
  }

  return path.resolve(process.cwd(), configuredDir);
};

export const env = {
  nodeEnv: process.env.NODE_ENV ?? "development",
  port: Number(process.env.PORT ?? 4000),
  databaseUrl:
    process.env.DATABASE_URL ??
    "postgresql://moms_user:moms_password@localhost:5432/moms",
  jwtSecret: process.env.JWT_SECRET ?? "change-this-secret",
  jwtExpiresIn: process.env.JWT_EXPIRES_IN ?? "8h",
  frontendUrl: process.env.FRONTEND_URL ?? "http://localhost:3000",
  uploadDir: resolveUploadDir(),
};
