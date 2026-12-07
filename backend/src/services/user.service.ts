import bcrypt from "bcryptjs";
import { AppDataSource } from "../database/data-source";
import { Order } from "../models/Order";
import { User } from "../models/User";
import type { CreateUserInput, UpdateOwnProfileInput, UpdateUserInput } from "../schemas/user.schema";
import { ConflictError, NotFoundError, UnauthorizedError } from "../shared/errors";

type ManagedUser = Pick<User, "id" | "name" | "email" | "role">;

function toManagedUser(user: User): ManagedUser {
    return {
        id: user.id,
        name: user.name,
        email: user.email,
        role: user.role,
    };
}

export class UserService {
    private userRepository = AppDataSource.getRepository(User);
    private orderRepository = AppDataSource.getRepository(Order);

    async findAll(): Promise<ManagedUser[]> {
        const users = await this.userRepository.find({
            select: { id: true, name: true, email: true, role: true },
            order: { name: "ASC" },
        });

        return users.map(toManagedUser);
    }

    async findById(id: number): Promise<ManagedUser> {
        const user = await this.userRepository.findOne({
            where: { id },
            select: { id: true, name: true, email: true, role: true },
        });
        if (!user) {
            throw new NotFoundError("Usuário não encontrado.");
        }

        return toManagedUser(user);
    }

    async updateOwnProfile(id: number, data: UpdateOwnProfileInput): Promise<ManagedUser> {
        const user = await this.userRepository.findOneBy({ id });
        if (!user) {
            throw new NotFoundError("Usuário não encontrado.");
        }

        if (data.email && data.email !== user.email) {
            const existingUser = await this.userRepository.findOneBy({ email: data.email });
            if (existingUser && existingUser.id !== id) {
                throw new ConflictError("E-mail já cadastrado.");
            }
        }

        const { currentPassword, newPassword, ...userData } = data;
        if (newPassword !== undefined) {
            if (!currentPassword || !(await bcrypt.compare(currentPassword, user.password))) {
                throw new UnauthorizedError("A senha atual está incorreta.");
            }
            user.password = await bcrypt.hash(newPassword, 10);
        }

        Object.assign(user, userData);
        return toManagedUser(await this.userRepository.save(user));
    }

    async create(data: CreateUserInput): Promise<ManagedUser> {
        const existingUser = await this.userRepository.findOneBy({ email: data.email });
        if (existingUser) {
            throw new ConflictError("E-mail já cadastrado.");
        }

        const user = this.userRepository.create({
            name: data.name,
            email: data.email,
            password: await bcrypt.hash(data.password, 10),
            role: data.role,
        });

        return toManagedUser(await this.userRepository.save(user));
    }

    async update(id: number, data: UpdateUserInput): Promise<ManagedUser> {
        const user = await this.userRepository.findOneBy({ id });
        if (!user) {
            throw new NotFoundError("Usuário não encontrado.");
        }

        if (user.role === "ADMIN") {
            throw new ConflictError("O papel de administrador não pode ser alterado por esta operação.");
        }

        if (data.email && data.email !== user.email) {
            const existingUser = await this.userRepository.findOneBy({ email: data.email });
            if (existingUser && existingUser.id !== id) {
                throw new ConflictError("E-mail já cadastrado.");
            }
        }

        const { password, ...userData } = data;
        Object.assign(user, userData);
        if (password !== undefined) {
            user.password = await bcrypt.hash(password, 10);
        }

        return toManagedUser(await this.userRepository.save(user));
    }

    async delete(id: number): Promise<void> {
        const user = await this.userRepository.findOneBy({ id });
        if (!user) {
            throw new NotFoundError("Usuário não encontrado.");
        }

        if (user.role === "ADMIN") {
            throw new ConflictError("Usuários administradores não podem ser excluídos por esta operação.");
        }

        const orderCount = await this.orderRepository.count({ where: { userId: id } });
        if (orderCount > 0) {
            throw new ConflictError("Este usuário possui pedidos registrados e não pode ser excluído.");
        }

        await this.userRepository.remove(user);
    }
}