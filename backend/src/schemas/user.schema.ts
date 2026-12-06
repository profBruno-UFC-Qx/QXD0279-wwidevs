import { z } from "zod";

const managedRoleSchema = z.enum(["CUSTOMER", "EMPLOYEE"]);
const nameSchema = z.string("Nome é obrigatório").trim().min(1, "Nome é obrigatório");
const emailSchema = z.email("E-mail inválido").trim();

export const userIdParamsSchema = z.object({
    id: z.coerce.number().int().positive("ID do usuário inválido."),
});

export const createUserSchema = z.object({
    name: nameSchema,
    email: emailSchema,
    password: z.string("Senha é obrigatória").min(6, "A senha deve ter pelo menos 6 caracteres."),
    role: managedRoleSchema,
});

export const updateUserSchema = z.object({
    name: nameSchema.optional(),
    email: emailSchema.optional(),
    password: z.string().min(6, "A senha deve ter pelo menos 6 caracteres.").optional(),
    role: managedRoleSchema.optional(),
}).refine((data) => Object.keys(data).length > 0, "Informe ao menos um campo para atualizar.");

export const updateOwnProfileSchema = z.object({
    name: nameSchema.optional(),
    email: emailSchema.optional(),
    currentPassword: z.string().min(1, "Informe a senha atual.").optional(),
    newPassword: z.string().min(6, "A nova senha deve ter pelo menos 6 caracteres.").optional(),
}).refine(
    (data) => data.name !== undefined || data.email !== undefined || data.newPassword !== undefined,
    "Informe ao menos um campo para atualizar.",
).refine(
    (data) => data.newPassword === undefined || data.currentPassword !== undefined,
    { message: "Informe a senha atual para definir uma nova senha.", path: ["currentPassword"] },
).refine(
    (data) => data.currentPassword === undefined || data.newPassword !== undefined,
    { message: "Informe a nova senha para alterar a senha atual.", path: ["newPassword"] },
);

export type CreateUserInput = z.infer<typeof createUserSchema>;
export type UpdateUserInput = z.infer<typeof updateUserSchema>;
export type UpdateOwnProfileInput = z.infer<typeof updateOwnProfileSchema>;
