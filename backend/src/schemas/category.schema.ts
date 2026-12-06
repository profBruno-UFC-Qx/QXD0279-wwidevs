import { z } from 'zod';

export const categorySchema = z.object({
  name: z.string('Nome é obrigatório').trim().min(1, 'Nome da categoria é obrigatório'),
  icon: z.string().trim().min(1, 'Ícone da categoria é obrigatório').optional(),
});

export const idParamsSchema = z.object({
  id: z.coerce.number().int().positive('id inválido'),
});

export type NovaCategoria = z.infer<typeof categorySchema>;