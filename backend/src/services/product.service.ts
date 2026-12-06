import { AppDataSource } from "../database/data-source";
import { Product } from "../models/Product";
import { Category } from "../models/Category";
import { NovoProduto } from "../schemas/product.schema";
import { ConflictError, NotFoundError } from '../shared/errors';

export class ProductService {
    private productRepository = AppDataSource.getRepository(Product);
    private categoryRepository = AppDataSource.getRepository(Category);

    async findAll() {
        return this.productRepository.find({
            relations: { category: true, },
            order: { name: 'ASC' }
        });
    }

    async findPaginated(page: number, limit: number, activeOnly = false) {
        const activeFilter = activeOnly ? { where: { active: true } } : {};
        const findOptions = {
            ...activeFilter,
            relations: { category: true },
            order: { name: 'ASC' as const },
        };
        const [data, total] = await this.productRepository.findAndCount({
            ...findOptions,
            skip: (page - 1) * limit,
            take: limit,
        });
        const totalPages = Math.ceil(total / limit);
        const currentPage = totalPages === 0 ? 1 : Math.min(page, totalPages);

        if (currentPage !== page) {
            const lastPageData = await this.productRepository.find({
                ...findOptions,
                skip: (currentPage - 1) * limit,
                take: limit,
            });
            return { data: lastPageData, page: currentPage, limit, total, totalPages };
        }

        return { data, page: currentPage, limit, total, totalPages };
    }

    async findById(id: number) {
        const product = await this.productRepository.findOne({
            where: { id },
            relations: { category: true },
        });

        if (!product) {
            throw new NotFoundError('Produto não encontrado');
        }

        return product;
    }

    async create(dados: NovoProduto) {
        const category = await this.categoryRepository.findOneBy({ id: dados.categoryId });

        if (!category) {
            throw new NotFoundError('Categoria informada não encontrada');
        }

        const existing = await this.productRepository.findOneBy({ name: dados.name });
        if (existing) {
            throw new ConflictError('Já existe um produto com esse nome');
        }

        const { categoryId, ...productData } = dados;

        const product = this.productRepository.create({ ...productData, category, });

        return this.productRepository.save(product);
    }

    async update(id: number, dados: Partial<NovoProduto>) {
        const product = await this.findById(id);

        if (dados.name && dados.name !== product.name) {
            const existing = await this.productRepository.findOneBy({ name: dados.name });
            if (existing && existing.id !== id) {
                throw new ConflictError('Já existe outro produto com esse nome');
            }
        }

        if (dados.categoryId !== undefined) {
            const category = await this.categoryRepository.findOneBy({ id: dados.categoryId });
            if (!category) {
                throw new NotFoundError('Categoria informada não encontrada');
            }
            product.category = category;
        }

        const { categoryId, ...rest } = dados;
        Object.assign(product, rest);

        return this.productRepository.save(product);
    }

    async delete(id: number) {
        const product = await this.findById(id);
        await this.productRepository.remove(product);
    }
}