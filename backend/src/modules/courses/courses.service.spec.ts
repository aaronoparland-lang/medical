import { Test, TestingModule } from '@nestjs/testing';
import { getRepositoryToken } from '@nestjs/typeorm';
import { Repository } from 'typeorm';
import { CoursesService } from './courses.service';
import { Course } from '../../entities/course.entity';
import { CourseModule } from '../../entities/course-module.entity';
import { CourseEnrollment } from '../../entities/course-enrollment.entity';
import { createMockRepository, createMockUser } from '../../../test/utils/test-utils';

describe('CoursesService', () => {
  let service: CoursesService;
  let courseRepository: jest.Mocked<Repository<Course>>;
  let moduleRepository: jest.Mocked<Repository<CourseModule>>;
  let enrollmentRepository: jest.Mocked<Repository<CourseEnrollment>>;

  beforeEach(async () => {
    const module: TestingModule = await Test.createTestingModule({
      providers: [
        CoursesService,
        {
          provide: getRepositoryToken(Course),
          useValue: createMockRepository(),
        },
        {
          provide: getRepositoryToken(CourseModule),
          useValue: createMockRepository(),
        },
        {
          provide: getRepositoryToken(CourseEnrollment),
          useValue: createMockRepository(),
        },
      ],
    }).compile();

    service = module.get<CoursesService>(CoursesService);
    courseRepository = module.get(getRepositoryToken(Course));
    moduleRepository = module.get(getRepositoryToken(CourseModule));
    enrollmentRepository = module.get(getRepositoryToken(CourseEnrollment));
  });

  it('should be defined', () => {
    expect(service).toBeDefined();
  });

  describe('createCourse', () => {
    it('should create a new course', async () => {
      const createCourseDto = {
        title: 'Test Course',
        description: 'A test course',
        duration: 30,
        difficulty: 'intermediate',
        category: 'anatomy',
        price: 99.99,
        instructorId: '1',
      };

      const mockCourse = {
        id: '1',
        ...createCourseDto,
        created_at: new Date(),
        updated_at: new Date(),
      };

      courseRepository.create.mockReturnValue(mockCourse);
      courseRepository.save.mockResolvedValue(mockCourse);

      const result = await service.createCourse(createCourseDto);
      expect(result).toEqual(mockCourse);
      expect(courseRepository.create).toHaveBeenCalledWith(createCourseDto);
      expect(courseRepository.save).toHaveBeenCalledWith(mockCourse);
    });
  });

  describe('findAllCourses', () => {
    it('should return all courses with pagination', async () => {
      const mockCourses = [
        { id: '1', title: 'Course 1', description: 'First course' },
        { id: '2', title: 'Course 2', description: 'Second course' },
      ];

      courseRepository.find.mockResolvedValue(mockCourses);
      courseRepository.count.mockResolvedValue(2);

      const result = await service.findAllCourses({ page: 1, limit: 10 });
      expect(result.data).toEqual(mockCourses);
      expect(result.total).toBe(2);
      expect(result.page).toBe(1);
      expect(result.limit).toBe(10);
    });

    it('should filter courses by category', async () => {
      const mockCourses = [
        { id: '1', title: 'Anatomy Course', category: 'anatomy' },
      ];

      courseRepository.find.mockResolvedValue(mockCourses);
      courseRepository.count.mockResolvedValue(1);

      const result = await service.findAllCourses({ 
        page: 1, 
        limit: 10, 
        category: 'anatomy' 
      });
      expect(result.data).toEqual(mockCourses);
      expect(courseRepository.find).toHaveBeenCalledWith(
        expect.objectContaining({
          where: expect.objectContaining({ category: 'anatomy' }),
        })
      );
    });
  });

  describe('findCourseById', () => {
    it('should return a course by id with modules', async () => {
      const mockCourse = { 
        id: '1', 
        title: 'Test Course', 
        description: 'A test course' 
      };
      courseRepository.findOne.mockResolvedValue(mockCourse);

      const result = await service.findCourseById('1');
      expect(result).toEqual(mockCourse);
      expect(courseRepository.findOne).toHaveBeenCalledWith({ 
        where: { id: '1' },
        relations: ['modules', 'instructor', 'enrollments'],
      });
    });

    it('should return null when course not found', async () => {
      courseRepository.findOne.mockResolvedValue(null);

      const result = await service.findCourseById('999');
      expect(result).toBeNull();
    });
  });

  describe('updateCourse', () => {
    it('should update an existing course', async () => {
      const updateCourseDto = {
        title: 'Updated Course',
        description: 'Updated description',
      };

      const mockCourse = { id: '1', ...updateCourseDto };
      courseRepository.findOne.mockResolvedValue(mockCourse);
      courseRepository.save.mockResolvedValue(mockCourse);

      const result = await service.updateCourse('1', updateCourseDto);
      expect(result).toEqual(mockCourse);
      expect(courseRepository.findOne).toHaveBeenCalledWith({ where: { id: '1' } });
      expect(courseRepository.save).toHaveBeenCalledWith(mockCourse);
    });

    it('should throw error when course not found', async () => {
      courseRepository.findOne.mockResolvedValue(null);

      await expect(service.updateCourse('999', { title: 'Updated' })).rejects.toThrow();
    });
  });

  describe('deleteCourse', () => {
    it('should delete a course', async () => {
      const mockCourse = { id: '1', title: 'Test Course' };
      courseRepository.findOne.mockResolvedValue(mockCourse);
      courseRepository.remove.mockResolvedValue(mockCourse);

      const result = await service.deleteCourse('1');
      expect(result).toEqual(mockCourse);
      expect(courseRepository.findOne).toHaveBeenCalledWith({ where: { id: '1' } });
      expect(courseRepository.remove).toHaveBeenCalledWith(mockCourse);
    });

    it('should throw error when course not found', async () => {
      courseRepository.findOne.mockResolvedValue(null);

      await expect(service.deleteCourse('999')).rejects.toThrow();
    });
  });

  describe('enrollUser', () => {
    it('should enroll a user in a course', async () => {
      const userId = '1';
      const courseId = '1';
      const mockCourse = { id: '1', title: 'Test Course' };
      const mockEnrollment = {
        id: '1',
        userId,
        courseId,
        enrolled_at: new Date(),
        status: 'active',
      };

      courseRepository.findOne.mockResolvedValue(mockCourse);
      enrollmentRepository.findOne.mockResolvedValue(null);
      enrollmentRepository.create.mockReturnValue(mockEnrollment);
      enrollmentRepository.save.mockResolvedValue(mockEnrollment);

      const result = await service.enrollUser(userId, courseId);
      expect(result).toEqual(mockEnrollment);
      expect(enrollmentRepository.create).toHaveBeenCalledWith({
        userId,
        courseId,
        enrolled_at: expect.any(Date),
        status: 'active',
      });
    });

    it('should throw error when course not found', async () => {
      const userId = '1';
      const courseId = '999';
      courseRepository.findOne.mockResolvedValue(null);

      await expect(service.enrollUser(userId, courseId)).rejects.toThrow();
    });

    it('should throw error when user already enrolled', async () => {
      const userId = '1';
      const courseId = '1';
      const mockCourse = { id: '1', title: 'Test Course' };
      const mockEnrollment = { id: '1', userId, courseId };

      courseRepository.findOne.mockResolvedValue(mockCourse);
      enrollmentRepository.findOne.mockResolvedValue(mockEnrollment);

      await expect(service.enrollUser(userId, courseId)).rejects.toThrow();
    });
  });

  describe('getUserEnrollments', () => {
    it('should return user enrollments', async () => {
      const userId = '1';
      const mockEnrollments = [
        { id: '1', courseId: '1', status: 'active' },
        { id: '2', courseId: '2', status: 'completed' },
      ];

      enrollmentRepository.find.mockResolvedValue(mockEnrollments);

      const result = await service.getUserEnrollments(userId);
      expect(result).toEqual(mockEnrollments);
      expect(enrollmentRepository.find).toHaveBeenCalledWith({
        where: { userId },
        relations: ['course'],
      });
    });
  });

  describe('addModuleToCourse', () => {
    it('should add a module to a course', async () => {
      const courseId = '1';
      const createModuleDto = {
        title: 'Test Module',
        description: 'A test module',
        order: 1,
        content: 'Module content',
      };

      const mockCourse = { id: '1', title: 'Test Course' };
      const mockModule = { id: '1', courseId, ...createModuleDto };

      courseRepository.findOne.mockResolvedValue(mockCourse);
      moduleRepository.create.mockReturnValue(mockModule);
      moduleRepository.save.mockResolvedValue(mockModule);

      const result = await service.addModuleToCourse(courseId, createModuleDto);
      expect(result).toEqual(mockModule);
      expect(moduleRepository.create).toHaveBeenCalledWith({
        ...createModuleDto,
        courseId,
      });
    });
  });

  describe('getCourseProgress', () => {
    it('should return course progress for a user', async () => {
      const userId = '1';
      const courseId = '1';
      const mockEnrollment = {
        id: '1',
        userId,
        courseId,
        progress: 75,
        completedModules: 3,
        totalModules: 4,
      };

      enrollmentRepository.findOne.mockResolvedValue(mockEnrollment);

      const result = await service.getCourseProgress(userId, courseId);
      expect(result).toEqual(mockEnrollment);
      expect(enrollmentRepository.findOne).toHaveBeenCalledWith({
        where: { userId, courseId },
      });
    });
  });
});
