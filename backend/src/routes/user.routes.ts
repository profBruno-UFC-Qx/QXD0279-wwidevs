import { Router } from "express";
import { UserController } from "../controllers/user.controller";
import { authMiddleware } from "../middlewares/auth.middleware";
import { authorizeRoles } from "../middlewares/role.middleware";

const userRouter = Router();
const userController = new UserController();

userRouter.get("/me", authMiddleware, userController.getMe);
userRouter.patch("/me", authMiddleware, userController.updateMe);

userRouter.use(authMiddleware, authorizeRoles("ADMIN"));
userRouter.post("/", userController.create);
userRouter.get("/", userController.list);
userRouter.get("/:id", userController.getById);
userRouter.patch("/:id", userController.update);
userRouter.delete("/:id", userController.delete);

export { userRouter };