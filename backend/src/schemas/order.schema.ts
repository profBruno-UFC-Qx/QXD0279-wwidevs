import { z } from "zod";

export const orderStatusEnum = z.enum([
    "PENDING",
    "PREPARING",
    "READY",
    "COMPLETED",
    "CANCELLED",
]);

export const idParamsSchema = z.object({
    id: z.coerce.number().int().positive("ID do pedido inválido."),
});

export const createOrderSchema = z.object({
    items: z
        .array(
            z.object({
                productId: z.number().int().positive("ID do produto inválido."),
                quantity: z
                    .number()
                    .int()
                    .positive("A quantidade deve ser maior que zero."),
            })
        )
        .min(1, "O pedido precisa ter pelo menos um item."),
});

export const listAllOrdersQuerySchema = z.object({
    status: orderStatusEnum.optional(),
});

export const updateOrderStatusSchema = z.object({
    status: orderStatusEnum,
});