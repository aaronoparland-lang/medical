import { Test, TestingModule } from '@nestjs/testing';
import { getRepositoryToken } from '@nestjs/typeorm';
import { Repository } from 'typeorm';
import { MaterialsService } from './materials.service';
import { Material } from '../../entities/material.entity';
import { MaterialCategory } from '../../entities/material-category.entity';
import { createMockRepository, createMockUser } from '../../../test/utils/test-utils';

describe('MaterialsService', () => {
  let service: MaterialsService;
  let materialRepository: jest.Mocked<Repository<Material>>;
  let categoryRepository: jest.Mocked<Repository<MaterialCategory>>;

  beforeEach(async () => {
    const module: TestingModule = await Test.createTestingModule({
      providers: [
        MaterialsService,
        {
          provide: getRepositoryToken(Material),
          useValue: createMockRepository(),
        },
        {
          provide: getRepositoryToken(MaterialCategory),
          useValue: createMockRepository(),
        },
      ],
    }).compile();

    service = module.get<MaterialsService>(MaterialsService);
    materialRepository = module.get(getRepositoryToken(Material));
    categoryRepository = module.get(getRepositoryToken(MaterialCategory));
  });

  it('should be defined', () => {
    expect(service).toBeDefined();
  });

  describe('createMaterial', () => {
    it('should create a new material', async () => {
      const createMaterialDto = {
        title: 'Test Material',
        description: 'A test material',
        content: 'Test content',
        type: 'article',
        difficulty: 'intermediate',
        categoryId: '1',
        tags: ['test', 'material'],
      };

      const mockMaterial = {
        id: '1',
        ...createMaterialDto,
        created_at: new Date(),
        updated_at: new Date(),
      };

      materialRepository.create.mockReturnValue(mockMaterial);
      materialRepository.save.mockResolvedValue(mockMaterial);

      const result = await service.createMaterial(createMaterialDto);
      expect(result).toEqual(mockMaterial);
      expect(materialRepository.create).toHaveBeenCalledWith(createMaterialDto);
      expect(materialRepository.save).toHaveBeenCalledWith(mockMaterial);
    });
  });

  describe('findAllMaterials', () => {
    it('should return all materials with pagination', async () => {
      const mockMaterials = [
        { id: '1', title: 'Material 1', description: 'First material' },
        { id: '2', title: 'Material 2', description: 'Second material' },
      ];

      materialRepository.find.mockResolvedValue(mockMaterials);
      materialRepository.count.mockResolvedValue(2);

      const result = await service.findAllMaterials({ page: 1, limit: 10 });
      expect(result.data).toEqual(mockMaterials);
      expect(result.total).toBe(2);
      expect(result.page).toBe(1);
      expect(result.limit).toBe(10);
    });

    it('should filter materials by category', async () => {
      const mockMaterials = [
        { id: '1', title: 'Anatomy Material', categoryId: '1' },
      ];

      materialRepository.find.mockResolvedValue(mockMaterials);
      materialRepository.count.mockResolvedValue(1);

      const result = await service.findAllMaterials({ 
        page: 1, 
        limit: 10, 
        categoryId: '1' 
      });
      expect(result.data).toEqual(mockMaterials);
      expect(materialRepository.find).toHaveBeenCalledWith(
        expect.objectContaining({
          where: expect.objectContaining({ categoryId: '1' }),
        })
      );
    });
  });

  describe('findMaterialById', () => {
    it('should return a material by id', async () => {
      const mockMaterial = { 
        id: '1', 
        title: 'Test Material', 
        description: 'A test material' 
      };
      materialRepository.findOne.mockResolvedValue(mockMaterial);

      const result = await service.findMaterialById('1');
      expect(result).toEqual(mockMaterial);
      expect(materialRepository.findOne).toHaveBeenCalledWith({ 
        where: { id: '1' },
        relations: ['category', 'tags'],
      });
    });

    it('should return null when material not found', async () => {
      materialRepository.findOne.mockResolvedValue(null);

      const result = await service.findMaterialById('999');
      expect(result).toBeNull();
    });
  });

  describe('updateMaterial', () => {
    it('should update an existing material', async () => {
      const updateMaterialDto = {
        title: 'Updated Material',
        description: 'Updated description',
      };

      const mockMaterial = { id: '1', ...updateMaterialDto };
      materialRepository.findOne.mockResolvedValue(mockMaterial);
      materialRepository.save.mockResolvedValue(mockMaterial);

      const result = await service.updateMaterial('1', updateMaterialDto);
      expect(result).toEqual(mockMaterial);
      expect(materialRepository.findOne).toHaveBeenCalledWith({ where: { id: '1' } });
      expect(materialRepository.save).toHaveBeenCalledWith(mockMaterial);
    });

    it('should throw error when material not found', async () => {
      materialRepository.findOne.mockResolvedValue(null);

      await expect(service.updateMaterial('999', { title: 'Updated' })).rejects.toThrow();
    });
  });

  describe('deleteMaterial', () => {
    it('should delete a material', async () => {
      const mockMaterial = { id: '1', title: 'Test Material' };
      materialRepository.findOne.mockResolvedValue(mockMaterial);
      materialRepository.remove.mockResolvedValue(mockMaterial);

      const result = await service.deleteMaterial('1');
      expect(result).toEqual(mockMaterial);
      expect(materialRepository.findOne).toHaveBeenCalledWith({ where: { id: '1' } });
      expect(materialRepository.remove).toHaveBeenCalledWith(mockMaterial);
    });

    it('should throw error when material not found', async () => {
      materialRepository.findOne.mockResolvedValue(null);

      await expect(service.deleteMaterial('999')).rejects.toThrow();
    });
  });

  describe('searchMaterials', () => {
    it('should search materials by query', async () => {
      const searchQuery = 'anatomy';
      const mockMaterials = [
        { id: '1', title: 'Human Anatomy', description: 'Study of human body structure' },
      ];

      materialRepository.find.mockResolvedValue(mockMaterials);

      const result = await service.searchMaterials(searchQuery);
      expect(result).toEqual(mockMaterials);
      expect(materialRepository.find).toHaveBeenCalledWith(
        expect.objectContaining({
          where: expect.arrayContaining([
            expect.objectContaining({ title: expect.any(Object) }),
            expect.objectContaining({ description: expect.any(Object) }),
          ]),
        })
      );
    });

    it('should return empty array when no matches found', async () => {
      const searchQuery = 'nonexistent';
      materialRepository.find.mockResolvedValue([]);

      const result = await service.searchMaterials(searchQuery);
      expect(result).toEqual([]);
    });
  });

  describe('getMaterialsByCategory', () => {
    it('should return materials filtered by category', async () => {
      const categoryId = '1';
      const mockMaterials = [
        { id: '1', title: 'Anatomy Material', categoryId: '1' },
        { id: '2', title: 'Physiology Material', categoryId: '1' },
      ];

      materialRepository.find.mockResolvedValue(mockMaterials);

      const result = await service.getMaterialsByCategory(categoryId);
      expect(result).toEqual(mockMaterials);
      expect(materialRepository.find).toHaveBeenCalledWith({
        where: { categoryId },
        relations: ['category'],
      });
    });
  });

  describe('getPopularMaterials', () => {
    it('should return popular materials based on views', async () => {
      const mockMaterials = [
        { id: '1', title: 'Popular Material 1', viewCount: 100 },
        { id: '2', title: 'Popular Material 2', viewCount: 85 },
      ];

      materialRepository.find.mockResolvedValue(mockMaterials);

      const result = await service.getPopularMaterials(5);
      expect(result).toEqual(mockMaterials);
      expect(materialRepository.find).toHaveBeenCalledWith({
        order: { viewCount: 'DESC' },
        take: 5,
      });
    });
  });

  describe('incrementViewCount', () => {
    it('should increment material view count', async () => {
      const materialId = '1';
      const mockMaterial = { id: '1', title: 'Test Material', viewCount: 5 };
      
      materialRepository.findOne.mockResolvedValue(mockMaterial);
      materialRepository.save.mockResolvedValue({ ...mockMaterial, viewCount: 6 });

      await service.incrementViewCount(materialId);
      expect(materialRepository.save).toHaveBeenCalledWith(
        expect.objectContaining({ viewCount: 6 })
      );
    });
  });
});
