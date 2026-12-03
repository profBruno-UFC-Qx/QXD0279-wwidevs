import { AppDataSource } from "../database/data-source";
import { Category } from "../models/Category";
import { ConflictError, NotFoundError } from "../shared/errors";
import { NovaCategoria } from "../schemas/category.schema";

interface updateCategoryDTO {
    name?: string;
}

export class CategoryService {
    private categoryRepository = AppDataSource.getRepository(Category);

    async findAll() {
        return await this.categoryRepository.find({
            order: {
                name: 'ASC',
            },
        });
    }

    async findById(id: number) {
        const category = await this.categoryRepository.findOneBy({ id });
        if (!category) {
            throw new NotFoundError('Categoria não encontrada');
        }
        return category;
    }

    async create({ name }: NovaCategoria) {
        const existing = await this.categoryRepository.findOneBy({ name });
        if (existing) {
            throw new ConflictError('Categoria já existe');
        }
        const newCategory = this.categoryRepository.create({ name });
        return this.categoryRepository.save(newCategory);
    }

    async update(id: number, { name }: Partial<NovaCategoria>) {
        const category = await this.findById(id);

        if (name) {
            const existing = await this.categoryRepository.findOneBy({ name });
            if (existing && existing.id !== id) {
                throw new ConflictError('Categoria já existe');
            }
            category.name = name;
        }

        return this.categoryRepository.save(category);
    }

    async delete(id: number) {
        const existing = await this.findById(id);
        return await this.categoryRepository.remove(existing);
    }
}