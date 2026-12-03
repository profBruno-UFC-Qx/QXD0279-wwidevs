import { z } from 'zod';

export const productSchema = z.object({
  name: z.string('Nome é obrigatório').trim().min(1, 'Nome do produto é obrigatório'),
  price: z.number('Preço é obrigatório').positive('O preço deve ser positivo'),
  description: z.string().trim().optional(),
  active: z.boolean().optional(),
  imageUrl: z.url('URL da imagem inválida').optional(),
  categoryId: z.number('Categoria é obrigatória').int().positive('id da categoria inválido'),
});

export const idParamsSchema = z.object({
  id: z.coerce.number().int().positive('id inválido'),
});

export type NovoProduto = z.infer<typeof productSchema>;