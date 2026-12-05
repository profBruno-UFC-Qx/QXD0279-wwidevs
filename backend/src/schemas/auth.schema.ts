import { z } from 'zod';

export const registerSchema = z.object({
  name: z.string('Nome é obrigatório').trim().min(1, 'Nome é obrigatório'),
  email: z.email('E-mail inválido').trim(),
  password: z.string('Senha é obrigatória').min(6, 'A senha deve ter pelo menos 6 caracteres'),
});

export const loginSchema = z.object({
  email: z.email('E-mail inválido').trim(),
  password: z.string('Senha é obrigatória').min(1, 'Senha é obrigatória'),
});

export type RegisterInput = z.infer<typeof registerSchema>;
export type LoginInput = z.infer<typeof loginSchema>;