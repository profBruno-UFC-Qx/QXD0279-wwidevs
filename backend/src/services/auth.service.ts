import bcrypt from 'bcryptjs';
import jwt from 'jsonwebtoken';
import { AppDataSource } from '../database/data-source';
import { User } from '../models/User';
import { LoginInput, RegisterInput } from '../schemas/auth.schema';
import { ConflictError, UnauthorizedError } from '../shared/errors';

export class AuthService {
  private userRepository = AppDataSource.getRepository(User);

  async register(dados: RegisterInput) {
    const existing = await this.userRepository.findOneBy({ email: dados.email });
    if (existing) {
      throw new ConflictError('E-mail já cadastrado');
    }

    const hashedPassword = await bcrypt.hash(dados.password, 10);
    const user = this.userRepository.create({
      name: dados.name,
      email: dados.email,
      password: hashedPassword,
    });

    const saved = await this.userRepository.save(user);
    const { password, ...userWithoutPassword } = saved;
    return userWithoutPassword;
  }

  async login(dados: LoginInput) {
    const user = await this.userRepository.findOneBy({ email: dados.email });
    if (!user) {
      throw new UnauthorizedError('E-mail ou senha inválidos');
    }

    const validPassword = await bcrypt.compare(dados.password, user.password);
    if (!validPassword) {
      throw new UnauthorizedError('E-mail ou senha inválidos');
    }

    const secret = process.env.JWT_SECRET;
    if (!secret) {
      throw new Error('JWT_SECRET não configurado.');
    }

    const token = jwt.sign(
      { id: user.id, role: user.role },
      secret,
      { expiresIn: '1d' }
    );

    const { password, ...userWithoutPassword } = user;
    return { token, user: userWithoutPassword };
  }
}