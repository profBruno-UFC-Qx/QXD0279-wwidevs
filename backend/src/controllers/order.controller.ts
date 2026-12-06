import { Request, Response } from "express";
import { OrderService } from "../services/order.service";
import { parse } from "../shared/validation";
import {
    idParamsSchema,
    createOrderSchema,
    listAllOrdersQuerySchema,
    updateOrderStatusSchema,
} from "../schemas/order.schema";

export class OrderController {
    private orderService = new OrderService();

    create = async (req: Request, res: Response) => {
        const { items } = parse(createOrderSchema, req.body);
        const order = await this.orderService.create(req.user!.id, items);
        res.status(201).json(order);
    };


    // lista pedidos do cliente
    list = async (req: Request, res: Response) => {
        const orders = await this.orderService.listByUser(req.user!.id);
        res.status(200).json(orders);
    };

    // lista todos os pedidos para admin e funcionário
    listAll = async (req: Request, res: Response) => {
        const { status } = parse(listAllOrdersQuerySchema, req.query);
        const orders = await this.orderService.listAll(status);
        res.status(200).json(orders);
    };

    // para order details
    getById = async (req: Request, res: Response) => {
        const { id } = parse(idParamsSchema, req.params);
        const order = await this.orderService.getById(
            id,
            req.user!.id,
            req.user!.role
        );
        res.status(200).json(order);
    };

    updateStatus = async (req: Request, res: Response) => {
        const { id } = parse(idParamsSchema, req.params);
        const { status } = parse(updateOrderStatusSchema, req.body);
        const order = await this.orderService.updateStatus(id, status);
        res.status(200).json(order);
    };

    cancel = async (req: Request, res: Response) => {
        const { id } = parse(idParamsSchema, req.params);
        const order = await this.orderService.cancel(id, req.user!.id);
        res.status(200).json(order);
    };
}