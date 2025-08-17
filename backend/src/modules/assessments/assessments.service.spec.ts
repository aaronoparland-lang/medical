import { Test, TestingModule } from '@nestjs/testing';
import { getRepositoryToken } from '@nestjs/typeorm';
import { Repository } from 'typeorm';
import { AssessmentsService } from './assessments.service';
import { Assessment } from '../../entities/assessment.entity';
import { AssessmentQuestion } from '../../entities/assessment-question.entity';
import { AssessmentAttempt } from '../../entities/assessment-attempt.entity';
import { createMockRepository, createMockUser } from '../../../test/utils/test-utils';

describe('AssessmentsService', () => {
  let service: AssessmentsService;
  let assessmentRepository: jest.Mocked<Repository<Assessment>>;
  let questionRepository: jest.Mocked<Repository<AssessmentQuestion>>;
  let attemptRepository: jest.Mocked<Repository<AssessmentAttempt>>;

  beforeEach(async () => {
    const module: TestingModule = await Test.createTestingModule({
      providers: [
        AssessmentsService,
        {
          provide: getRepositoryToken(Assessment),
          useValue: createMockRepository(),
        },
        {
          provide: getRepositoryToken(AssessmentQuestion),
          useValue: createMockRepository(),
        },
        {
          provide: getRepositoryToken(AssessmentAttempt),
          useValue: createMockRepository(),
        },
      ],
    }).compile();

    service = module.get<AssessmentsService>(AssessmentsService);
    assessmentRepository = module.get(getRepositoryToken(Assessment));
    questionRepository = module.get(getRepositoryToken(AssessmentQuestion));
    attemptRepository = module.get(getRepositoryToken(AssessmentAttempt));
  });

  it('should be defined', () => {
    expect(service).toBeDefined();
  });

  describe('createAssessment', () => {
    it('should create a new assessment', async () => {
      const createAssessmentDto = {
        title: 'Test Assessment',
        description: 'A test assessment',
        timeLimit: 60,
        passingScore: 70,
        category: 'anatomy',
        difficulty: 'intermediate',
        totalQuestions: 20,
      };

      const mockAssessment = {
        id: '1',
        ...createAssessmentDto,
        created_at: new Date(),
        updated_at: new Date(),
      };

      assessmentRepository.create.mockReturnValue(mockAssessment);
      assessmentRepository.save.mockResolvedValue(mockAssessment);

      const result = await service.createAssessment(createAssessmentDto);
      expect(result).toEqual(mockAssessment);
      expect(assessmentRepository.create).toHaveBeenCalledWith(createAssessmentDto);
      expect(assessmentRepository.save).toHaveBeenCalledWith(mockAssessment);
    });
  });

  describe('findAllAssessments', () => {
    it('should return all assessments with pagination', async () => {
      const mockAssessments = [
        { id: '1', title: 'Assessment 1', description: 'First assessment' },
        { id: '2', title: 'Assessment 2', description: 'Second assessment' },
      ];

      assessmentRepository.find.mockResolvedValue(mockAssessments);
      assessmentRepository.count.mockResolvedValue(2);

      const result = await service.findAllAssessments({ page: 1, limit: 10 });
      expect(result.data).toEqual(mockAssessments);
      expect(result.total).toBe(2);
      expect(result.page).toBe(1);
      expect(result.limit).toBe(10);
    });

    it('should filter assessments by category', async () => {
      const mockAssessments = [
        { id: '1', title: 'Anatomy Assessment', category: 'anatomy' },
      ];

      assessmentRepository.find.mockResolvedValue(mockAssessments);
      assessmentRepository.count.mockResolvedValue(1);

      const result = await service.findAllAssessments({ 
        page: 1, 
        limit: 10, 
        category: 'anatomy' 
      });
      expect(result.data).toEqual(mockAssessments);
      expect(assessmentRepository.find).toHaveBeenCalledWith(
        expect.objectContaining({
          where: expect.objectContaining({ category: 'anatomy' }),
        })
      );
    });
  });

  describe('findAssessmentById', () => {
    it('should return an assessment by id with questions', async () => {
      const mockAssessment = { 
        id: '1', 
        title: 'Test Assessment', 
        description: 'A test assessment' 
      };
      assessmentRepository.findOne.mockResolvedValue(mockAssessment);

      const result = await service.findAssessmentById('1');
      expect(result).toEqual(mockAssessment);
      expect(assessmentRepository.findOne).toHaveBeenCalledWith({ 
        where: { id: '1' },
        relations: ['questions', 'category'],
      });
    });

    it('should return null when assessment not found', async () => {
      assessmentRepository.findOne.mockResolvedValue(null);

      const result = await service.findAssessmentById('999');
      expect(result).toBeNull();
    });
  });

  describe('updateAssessment', () => {
    it('should update an existing assessment', async () => {
      const updateAssessmentDto = {
        title: 'Updated Assessment',
        description: 'Updated description',
      };

      const mockAssessment = { id: '1', ...updateAssessmentDto };
      assessmentRepository.findOne.mockResolvedValue(mockAssessment);
      assessmentRepository.save.mockResolvedValue(mockAssessment);

      const result = await service.updateAssessment('1', updateAssessmentDto);
      expect(result).toEqual(mockAssessment);
      expect(assessmentRepository.findOne).toHaveBeenCalledWith({ where: { id: '1' } });
      expect(assessmentRepository.save).toHaveBeenCalledWith(mockAssessment);
    });

    it('should throw error when assessment not found', async () => {
      assessmentRepository.findOne.mockResolvedValue(null);

      await expect(service.updateAssessment('999', { title: 'Updated' })).rejects.toThrow();
    });
  });

  describe('deleteAssessment', () => {
    it('should delete an assessment', async () => {
      const mockAssessment = { id: '1', title: 'Test Assessment' };
      assessmentRepository.findOne.mockResolvedValue(mockAssessment);
      assessmentRepository.remove.mockResolvedValue(mockAssessment);

      const result = await service.deleteAssessment('1');
      expect(result).toEqual(mockAssessment);
      expect(assessmentRepository.findOne).toHaveBeenCalledWith({ where: { id: '1' } });
      expect(assessmentRepository.remove).toHaveBeenCalledWith(mockAssessment);
    });

    it('should throw error when assessment not found', async () => {
      assessmentRepository.findOne.mockResolvedValue(null);

      await expect(service.deleteAssessment('999')).rejects.toThrow();
    });
  });

  describe('addQuestionToAssessment', () => {
    it('should add a question to an assessment', async () => {
      const assessmentId = '1';
      const createQuestionDto = {
        text: 'Test question?',
        type: 'multiple_choice',
        options: ['A', 'B', 'C', 'D'],
        correctAnswer: 'A',
        points: 5,
        explanation: 'This is the correct answer',
      };

      const mockAssessment = { id: '1', title: 'Test Assessment' };
      const mockQuestion = { id: '1', assessmentId, ...createQuestionDto };

      assessmentRepository.findOne.mockResolvedValue(mockAssessment);
      questionRepository.create.mockReturnValue(mockQuestion);
      questionRepository.save.mockResolvedValue(mockQuestion);

      const result = await service.addQuestionToAssessment(assessmentId, createQuestionDto);
      expect(result).toEqual(mockQuestion);
      expect(questionRepository.create).toHaveBeenCalledWith({
        ...createQuestionDto,
        assessmentId,
      });
    });
  });

  describe('startAssessment', () => {
    it('should start an assessment for a user', async () => {
      const userId = '1';
      const assessmentId = '1';
      const mockAssessment = { 
        id: '1', 
        title: 'Test Assessment',
        timeLimit: 60,
        totalQuestions: 20,
      };
      const mockAttempt = {
        id: '1',
        userId,
        assessmentId,
        started_at: new Date(),
        status: 'in_progress',
        timeRemaining: 60,
      };

      assessmentRepository.findOne.mockResolvedValue(mockAssessment);
      attemptRepository.findOne.mockResolvedValue(null);
      attemptRepository.create.mockReturnValue(mockAttempt);
      attemptRepository.save.mockResolvedValue(mockAttempt);

      const result = await service.startAssessment(userId, assessmentId);
      expect(result).toEqual(mockAttempt);
      expect(attemptRepository.create).toHaveBeenCalledWith({
        userId,
        assessmentId,
        started_at: expect.any(Date),
        status: 'in_progress',
        timeRemaining: 60,
      });
    });

    it('should throw error when assessment not found', async () => {
      const userId = '1';
      const assessmentId = '999';
      assessmentRepository.findOne.mockResolvedValue(null);

      await expect(service.startAssessment(userId, assessmentId)).rejects.toThrow();
    });

    it('should throw error when user already has an active attempt', async () => {
      const userId = '1';
      const assessmentId = '1';
      const mockAssessment = { id: '1', title: 'Test Assessment' };
      const mockAttempt = { id: '1', userId, assessmentId, status: 'in_progress' };

      assessmentRepository.findOne.mockResolvedValue(mockAssessment);
      attemptRepository.findOne.mockResolvedValue(mockAttempt);

      await expect(service.startAssessment(userId, assessmentId)).rejects.toThrow();
    });
  });

  describe('submitAssessment', () => {
    it('should submit an assessment attempt', async () => {
      const userId = '1';
      const assessmentId = '1';
      const submitDto = {
        answers: [
          { questionId: '1', selectedOption: 'A' },
          { questionId: '2', selectedOption: 'B' },
        ],
        timeSpent: 45,
      };

      const mockAttempt = {
        id: '1',
        userId,
        assessmentId,
        status: 'in_progress',
        started_at: new Date(),
      };

      const mockQuestions = [
        { id: '1', correctAnswer: 'A', points: 5 },
        { id: '2', correctAnswer: 'B', points: 5 },
      ];

      attemptRepository.findOne.mockResolvedValue(mockAttempt);
      questionRepository.find.mockResolvedValue(mockQuestions);
      attemptRepository.save.mockResolvedValue({
        ...mockAttempt,
        status: 'completed',
        score: 10,
        passed: true,
        submitted_at: new Date(),
      });

      const result = await service.submitAssessment(userId, assessmentId, submitDto);
      expect(result).toBeDefined();
      expect(result.status).toBe('completed');
      expect(result.score).toBe(10);
      expect(result.passed).toBe(true);
    });
  });

  describe('getAssessmentResults', () => {
    it('should return assessment results for a user', async () => {
      const userId = '1';
      const assessmentId = '1';
      const mockAttempt = {
        id: '1',
        userId,
        assessmentId,
        score: 85,
        passed: true,
        submitted_at: new Date(),
        timeSpent: 45,
      };

      attemptRepository.findOne.mockResolvedValue(mockAttempt);

      const result = await service.getAssessmentResults(userId, assessmentId);
      expect(result).toEqual(mockAttempt);
      expect(attemptRepository.findOne).toHaveBeenCalledWith({
        where: { userId, assessmentId },
        relations: ['assessment', 'answers'],
      });
    });
  });

  describe('getUserAssessmentHistory', () => {
    it('should return user assessment history', async () => {
      const userId = '1';
      const mockAttempts = [
        { id: '1', assessmentId: '1', score: 85, passed: true },
        { id: '2', assessmentId: '2', score: 92, passed: true },
      ];

      attemptRepository.find.mockResolvedValue(mockAttempts);

      const result = await service.getUserAssessmentHistory(userId);
      expect(result).toEqual(mockAttempts);
      expect(attemptRepository.find).toHaveBeenCalledWith({
        where: { userId },
        relations: ['assessment'],
        order: { submitted_at: 'DESC' },
      });
    });
  });
});
