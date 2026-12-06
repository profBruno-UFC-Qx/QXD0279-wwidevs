import { Router } from "express";
import { OrderController } from "../controllers/order.controller";
import { authMiddleware } from "../middlewares/auth.middleware";
import { authorizeRoles } from "../middlewares/role.middleware";

const orderRouter = Router();
const orderController = new OrderController();

orderRouter.use(authMiddleware);

orderRouter.post("/", authorizeRoles("CUSTOMER"), orderController.create);
orderRouter.get("/my", authorizeRoles("CUSTOMER"), orderController.list);
orderRouter.get("/", authorizeRoles("EMPLOYEE", "ADMIN"), orderController.listAll);
orderRouter.get("/:id", authorizeRoles("CUSTOMER", "EMPLOYEE", "ADMIN"), orderController.getById);
orderRouter.patch("/:id/status", authorizeRoles("EMPLOYEE", "ADMIN"), orderController.updateStatus);
orderRouter.patch("/:id/cancel", authorizeRoles("CUSTOMER"), orderController.cancel);


export { orderRouter };