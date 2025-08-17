import { Test, TestingModule } from '@nestjs/testing';
import { getRepositoryToken } from '@nestjs/typeorm';
import { Repository } from 'typeorm';
import { ProgressService } from './progress.service';
import { LearningProgress } from '../../entities/learning-progress.entity';
import { LearningSession } from '../../entities/learning-session.entity';
import { CourseEnrollment } from '../../entities/course-enrollment.entity';
import { createMockRepository, createMockUser } from '../../../test/utils/test-utils';

describe('ProgressService', () => {
  let service: ProgressService;
  let progressRepository: jest.Mocked<Repository<LearningProgress>>;
  let sessionRepository: jest.Mocked<Repository<LearningSession>>;
  let enrollmentRepository: jest.Mocked<Repository<CourseEnrollment>>;

  beforeEach(async () => {
    const module: TestingModule = await Test.createTestingModule({
      providers: [
        ProgressService,
        {
          provide: getRepositoryToken(LearningProgress),
          useValue: createMockRepository(),
        },
        {
          provide: getRepositoryToken(LearningSession),
          useValue: createMockRepository(),
        },
        {
          provide: getRepositoryToken(CourseEnrollment),
          useValue: createMockRepository(),
        },
      ],
    }).compile();

    service = module.get<ProgressService>(ProgressService);
    progressRepository = module.get(getRepositoryToken(LearningProgress));
    sessionRepository = module.get(getRepositoryToken(LearningSession));
    enrollmentRepository = module.get(getRepositoryToken(CourseEnrollment));
  });

  it('should be defined', () => {
    expect(service).toBeDefined();
  });

  describe('trackLearningSession', () => {
    it('should track a new learning session', async () => {
      const userId = '1';
      const sessionData = {
        duration: 30,
        topic: 'anatomy',
        materialId: '1',
        completed: true,
      };

      const mockSession = {
        id: '1',
        userId,
        ...sessionData,
        started_at: new Date(),
        completed_at: new Date(),
      };

      sessionRepository.create.mockReturnValue(mockSession);
      sessionRepository.save.mockResolvedValue(mockSession);

      const result = await service.trackLearningSession(userId, sessionData);
      expect(result).toEqual(mockSession);
      expect(sessionRepository.create).toHaveBeenCalledWith({
        userId,
        ...sessionData,
        started_at: expect.any(Date),
        completed_at: expect.any(Date),
      });
    });
  });

  describe('updateProgress', () => {
    it('should update learning progress for a user', async () => {
      const userId = '1';
      const topic = 'anatomy';
      const progressData = {
        timeSpent: 120,
        questionsAnswered: 25,
        correctAnswers: 20,
        lastStudied: new Date(),
      };

      const mockProgress = {
        id: '1',
        userId,
        topic,
        ...progressData,
        updated_at: new Date(),
      };

      progressRepository.findOne.mockResolvedValue(mockProgress);
      progressRepository.save.mockResolvedValue(mockProgress);

      const result = await service.updateProgress(userId, topic, progressData);
      expect(result).toEqual(mockProgress);
      expect(progressRepository.findOne).toHaveBeenCalledWith({
        where: { userId, topic },
      });
      expect(progressRepository.save).toHaveBeenCalledWith(mockProgress);
    });

    it('should create new progress record if none exists', async () => {
      const userId = '1';
      const topic = 'physiology';
      const progressData = {
        timeSpent: 90,
        questionsAnswered: 15,
        correctAnswers: 12,
        lastStudied: new Date(),
      };

      const mockProgress = {
        id: '1',
        userId,
        topic,
        ...progressData,
        created_at: new Date(),
        updated_at: new Date(),
      };

      progressRepository.findOne.mockResolvedValue(null);
      progressRepository.create.mockReturnValue(mockProgress);
      progressRepository.save.mockResolvedValue(mockProgress);

      const result = await service.updateProgress(userId, topic, progressData);
      expect(result).toEqual(mockProgress);
      expect(progressRepository.create).toHaveBeenCalledWith({
        userId,
        topic,
        ...progressData,
      });
    });
  });

  describe('getUserProgress', () => {
    it('should return user progress for all topics', async () => {
      const userId = '1';
      const mockProgress = [
        { id: '1', topic: 'anatomy', timeSpent: 120, accuracy: 80 },
        { id: '2', topic: 'physiology', timeSpent: 90, accuracy: 75 },
      ];

      progressRepository.find.mockResolvedValue(mockProgress);

      const result = await service.getUserProgress(userId);
      expect(result).toEqual(mockProgress);
      expect(progressRepository.find).toHaveBeenCalledWith({
        where: { userId },
        order: { lastStudied: 'DESC' },
      });
    });

    it('should return empty array when no progress exists', async () => {
      const userId = '1';
      progressRepository.find.mockResolvedValue([]);

      const result = await service.getUserProgress(userId);
      expect(result).toEqual([]);
    });
  });

  describe('getTopicProgress', () => {
    it('should return progress for a specific topic', async () => {
      const userId = '1';
      const topic = 'anatomy';
      const mockProgress = {
        id: '1',
        userId,
        topic,
        timeSpent: 120,
        questionsAnswered: 25,
        correctAnswers: 20,
        accuracy: 80,
      };

      progressRepository.findOne.mockResolvedValue(mockProgress);

      const result = await service.getTopicProgress(userId, topic);
      expect(result).toEqual(mockProgress);
      expect(progressRepository.findOne).toHaveBeenCalledWith({
        where: { userId, topic },
      });
    });

    it('should return null when no progress exists for topic', async () => {
      const userId = '1';
      const topic = 'nonexistent';
      progressRepository.findOne.mockResolvedValue(null);

      const result = await service.getTopicProgress(userId, topic);
      expect(result).toBeNull();
    });
  });

  describe('getLearningStats', () => {
    it('should return comprehensive learning statistics', async () => {
      const userId = '1';
      const mockProgress = [
        { topic: 'anatomy', timeSpent: 120, accuracy: 80 },
        { topic: 'physiology', timeSpent: 90, accuracy: 75 },
      ];

      const mockSessions = [
        { duration: 30, completed: true },
        { duration: 45, completed: true },
        { duration: 60, completed: false },
      ];

      progressRepository.find.mockResolvedValue(mockProgress);
      sessionRepository.find.mockResolvedValue(mockSessions);

      const result = await service.getLearningStats(userId);
      expect(result).toBeDefined();
      expect(result.totalTimeSpent).toBe(210);
      expect(result.averageAccuracy).toBe(77.5);
      expect(result.totalSessions).toBe(3);
      expect(result.completedSessions).toBe(2);
    });
  });

  describe('getStreakData', () => {
    it('should return learning streak information', async () => {
      const userId = '1';
      const mockSessions = [
        { completed_at: new Date('2024-01-01') },
        { completed_at: new Date('2024-01-02') },
        { completed_at: new Date('2024-01-03') },
        { completed_at: new Date('2024-01-05') },
      ];

      sessionRepository.find.mockResolvedValue(mockSessions);

      const result = await service.getStreakData(userId);
      expect(result).toBeDefined();
      expect(result.currentStreak).toBe(1);
      expect(result.longestStreak).toBe(3);
      expect(result.totalDaysStudied).toBe(4);
    });
  });

  describe('getCourseProgress', () => {
    it('should return course enrollment progress', async () => {
      const userId = '1';
      const courseId = '1';
      const mockEnrollment = {
        id: '1',
        userId,
        courseId,
        progress: 75,
        completedModules: 3,
        totalModules: 4,
        lastAccessed: new Date(),
      };

      enrollmentRepository.findOne.mockResolvedValue(mockEnrollment);

      const result = await service.getCourseProgress(userId, courseId);
      expect(result).toEqual(mockEnrollment);
      expect(enrollmentRepository.findOne).toHaveBeenCalledWith({
        where: { userId, courseId },
      });
    });
  });

  describe('updateCourseProgress', () => {
    it('should update course enrollment progress', async () => {
      const userId = '1';
      const courseId = '1';
      const progressData = {
        progress: 80,
        completedModules: 4,
        lastAccessed: new Date(),
      };

      const mockEnrollment = {
        id: '1',
        userId,
        courseId,
        ...progressData,
        updated_at: new Date(),
      };

      enrollmentRepository.findOne.mockResolvedValue(mockEnrollment);
      enrollmentRepository.save.mockResolvedValue(mockEnrollment);

      const result = await service.updateCourseProgress(userId, courseId, progressData);
      expect(result).toEqual(mockEnrollment);
      expect(enrollmentRepository.findOne).toHaveBeenCalledWith({
        where: { userId, courseId },
      });
      expect(enrollmentRepository.save).toHaveBeenCalledWith(mockEnrollment);
    });
  });

  describe('getProgressReport', () => {
    it('should generate comprehensive progress report', async () => {
      const userId = '1';
      const mockProgress = [
        { topic: 'anatomy', timeSpent: 120, accuracy: 80 },
      ];
      const mockSessions = [
        { duration: 30, completed: true },
      ];
      const mockEnrollments = [
        { courseId: '1', progress: 75, completedModules: 3, totalModules: 4 },
      ];

      progressRepository.find.mockResolvedValue(mockProgress);
      sessionRepository.find.mockResolvedValue(mockSessions);
      enrollmentRepository.find.mockResolvedValue(mockEnrollments);

      const result = await service.getProgressReport(userId);
      expect(result).toBeDefined();
      expect(result.userId).toBe(userId);
      expect(result.topicProgress).toBeDefined();
      expect(result.sessionStats).toBeDefined();
      expect(result.courseProgress).toBeDefined();
      expect(result.recommendations).toBeDefined();
    });
  });
});
