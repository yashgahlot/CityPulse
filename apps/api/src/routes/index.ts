import { Router } from "express";
import { adminRouter } from "./admin.routes.js";
import { authRouter } from "./auth.routes.js";
import { notificationRouter } from "./notification.routes.js";
import { publicRouter } from "./public.routes.js";
import { requestRouter } from "./request.routes.js";

export const apiRouter = Router();

apiRouter.use("/auth", authRouter);
apiRouter.use("/public", publicRouter);
apiRouter.use("/requests", requestRouter);
apiRouter.use("/admin", adminRouter);
apiRouter.use("/notifications", notificationRouter);
