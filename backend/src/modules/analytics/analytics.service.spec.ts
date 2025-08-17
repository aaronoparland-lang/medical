import { Test, TestingModule } from '@nestjs/testing';
import { getRepositoryToken } from '@nestjs/typeorm';
import { Repository } from 'typeorm';
import { AnalyticsService } from './analytics.service';
import { User } from '../../entities/user.entity';
import { QuizAttempt } from '../../entities/quiz-attempt.entity';
import { LearningSession } from '../../entities/learning-session.entity';
import { createMockRepository, createMockUser } from '../../../test/utils/test-utils';

describe('AnalyticsService', () => {
  let service: AnalyticsService;
  let userRepository: jest.Mocked<Repository<User>>;
  let quizAttemptRepository: jest.Mocked<Repository<QuizAttempt>>;
  let learningSessionRepository: jest.Mocked<Repository<LearningSession>>;

  beforeEach(async () => {
    const module: TestingModule = await Test.createTestingModule({
      providers: [
        AnalyticsService,
        {
          provide: getRepositoryToken(User),
          useValue: createMockRepository(),
        },
        {
          provide: getRepositoryToken(QuizAttempt),
          useValue: createMockRepository(),
        },
        {
          provide: getRepositoryToken(LearningSession),
          useValue: createMockRepository(),
        },
      ],
    }).compile();

    service = module.get<AnalyticsService>(AnalyticsService);
    userRepository = module.get(getRepositoryToken(User));
    quizAttemptRepository = module.get(getRepositoryToken(QuizAttempt));
    learningSessionRepository = module.get(getRepositoryToken(LearningSession));
  });

  it('should be defined', () => {
    expect(service).toBeDefined();
  });

  describe('getUserPerformanceMetrics', () => {
    it('should return user performance metrics', async () => {
      const userId = '1';
      const mockQuizAttempts = [
        { id: '1', score: 85, passed: true, submitted_at: new Date() },
        { id: '2', score: 92, passed: true, submitted_at: new Date() },
        { id: '3', score: 78, passed: false, submitted_at: new Date() },
      ];

      quizAttemptRepository.find.mockResolvedValue(mockQuizAttempts);

      const result = await service.getUserPerformanceMetrics(userId);
      
      expect(result).toBeDefined();
      expect(result.totalAttempts).toBe(3);
      expect(result.passRate).toBe(66.67);
      expect(result.averageScore).toBe(85);
      expect(quizAttemptRepository.find).toHaveBeenCalledWith({
        where: { userId },
        order: { submitted_at: 'DESC' },
      });
    });

    it('should return zero metrics for user with no attempts', async () => {
      const userId = '1';
      quizAttemptRepository.find.mockResolvedValue([]);

      const result = await service.getUserPerformanceMetrics(userId);
      
      expect(result.totalAttempts).toBe(0);
      expect(result.passRate).toBe(0);
      expect(result.averageScore).toBe(0);
    });
  });

  describe('getLearningProgress', () => {
    it('should return learning progress data', async () => {
      const userId = '1';
      const mockSessions = [
        { id: '1', duration: 30, completed_at: new Date() },
        { id: '2', duration: 45, completed_at: new Date() },
        { id: '3', duration: 60, completed_at: new Date() },
      ];

      learningSessionRepository.find.mockResolvedValue(mockSessions);

      const result = await service.getLearningProgress(userId);
      
      expect(result).toBeDefined();
      expect(result.totalSessions).toBe(3);
      expect(result.totalTimeSpent).toBe(135);
      expect(result.averageSessionDuration).toBe(45);
    });

    it('should return zero progress for user with no sessions', async () => {
      const userId = '1';
      learningSessionRepository.find.mockResolvedValue([]);

      const result = await service.getLearningProgress(userId);
      
      expect(result.totalSessions).toBe(0);
      expect(result.totalTimeSpent).toBe(0);
      expect(result.averageSessionDuration).toBe(0);
    });
  });

  describe('getStreakData', () => {
    it('should return streak information', async () => {
      const userId = '1';
      const mockSessions = [
        { id: '1', completed_at: new Date('2024-01-01') },
        { id: '2', completed_at: new Date('2024-01-02') },
        { id: '3', completed_at: new Date('2024-01-03') },
        { id: '4', completed_at: new Date('2024-01-05') },
      ];

      learningSessionRepository.find.mockResolvedValue(mockSessions);

      const result = await service.getStreakData(userId);
      
      expect(result).toBeDefined();
      expect(result.currentStreak).toBe(1);
      expect(result.longestStreak).toBe(3);
      expect(result.totalDaysStudied).toBe(4);
    });
  });

  describe('getSubjectPerformance', () => {
    it('should return performance by subject', async () => {
      const userId = '1';
      const mockAttempts = [
        { id: '1', score: 85, subject: 'anatomy', passed: true },
        { id: '2', score: 92, subject: 'anatomy', passed: true },
        { id: '3', score: 78, subject: 'physiology', passed: false },
        { id: '4', score: 88, subject: 'physiology', passed: true },
      ];

      quizAttemptRepository.find.mockResolvedValue(mockAttempts);

      const result = await service.getSubjectPerformance(userId);
      
      expect(result).toBeDefined();
      expect(result.anatomy.averageScore).toBe(88.5);
      expect(result.anatomy.passRate).toBe(100);
      expect(result.physiology.averageScore).toBe(83);
      expect(result.physiology.passRate).toBe(50);
    });
  });

  describe('getRecommendations', () => {
    it('should return personalized recommendations', async () => {
      const userId = '1';
      const mockUser = createMockUser();
      const mockAttempts = [
        { id: '1', score: 65, subject: 'anatomy', passed: false },
        { id: '2', score: 88, subject: 'physiology', passed: true },
      ];

      userRepository.findOne.mockResolvedValue(mockUser);
      quizAttemptRepository.find.mockResolvedValue(mockAttempts);

      const result = await service.getRecommendations(userId);
      
      expect(result).toBeDefined();
      expect(result.weakAreas).toContain('anatomy');
      expect(result.strengthAreas).toContain('physiology');
      expect(result.suggestedTopics).toBeDefined();
    });
  });

  describe('generateReport', () => {
    it('should generate comprehensive analytics report', async () => {
      const userId = '1';
      const mockUser = createMockUser();
      const mockAttempts = [
        { id: '1', score: 85, passed: true, submitted_at: new Date() },
      ];
      const mockSessions = [
        { id: '1', duration: 30, completed_at: new Date() },
      ];

      userRepository.findOne.mockResolvedValue(mockUser);
      quizAttemptRepository.find.mockResolvedValue(mockAttempts);
      learningSessionRepository.find.mockResolvedValue(mockSessions);

      const result = await service.generateReport(userId);
      
      expect(result).toBeDefined();
      expect(result.userId).toBe(userId);
      expect(result.performance).toBeDefined();
      expect(result.progress).toBeDefined();
      expect(result.recommendations).toBeDefined();
    });
  });
});
