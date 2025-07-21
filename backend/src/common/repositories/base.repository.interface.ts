// src/common/repositories/base.repository.interface.ts
import { ObjectLiteral } from 'typeorm';

export interface IBaseRepository<T extends ObjectLiteral> {
    findAll(): Promise<T[]>;
    findById(id: string): Promise<T | null>;
    findOne(options: any): Promise<T | null>;
    findMany(filter: Partial<T>): Promise<T[]>;
    create(data: Partial<T>): Promise<T>;
    update(id: string, data: Partial<T>): Promise<T | null>;
    delete(id: string): Promise<boolean>;
    save(entity: T): Promise<T>;
}

import { Repository, FindOptionsWhere } from 'typeorm';

export class BaseRepository<T extends ObjectLiteral> implements IBaseRepository<T> {
    constructor(private readonly repository: Repository<T>) {}

    async findAll(): Promise<T[]> {
        return this.repository.find();
    }

    async findById(id: string): Promise<T | null> {
        return this.repository.findOne({ where: { id } as unknown as FindOptionsWhere<T> });
    }

    async findOne(filter: Partial<T>): Promise<T | null> {
        return this.repository.findOne({ where: filter as FindOptionsWhere<T> });
    }

    async findMany(filter: Partial<T>): Promise<T[]> {
        return this.repository.find({ where: filter as FindOptionsWhere<T> });
    }

    async create(data: Partial<T>): Promise<T> {
        const entity = this.repository.create(data as any);
        const result = await this.repository.save(entity);
        return Array.isArray(result) ? result[0] : result;
    }

    async update(id: string, data: Partial<T>): Promise<T | null> {
        await this.repository.update(id, data as any);
        return this.findById(id);
    }

    async delete(id: string): Promise<boolean> {
        const result = await this.repository.delete(id);
        return (result.affected ?? 0) > 0;
    }

    async save(entity: T): Promise<T> {
        const result = await this.repository.save(entity);
        return Array.isArray(result) ? result[0] : result;
    }
}