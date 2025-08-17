import { Test, TestingModule } from '@nestjs/testing';
import { getRepositoryToken } from '@nestjs/typeorm';
import { Repository } from 'typeorm';
import { QuizService } from './quiz.service';
import { Quiz } from '../../entities/quiz.entity';
import { QuizQuestion } from '../../entities/quiz-question.entity';
import { QuizAttempt } from '../../entities/quiz-attempt.entity';
import { createMockRepository, createMockUser } from '../../../test/utils/test-utils';

describe('QuizService', () => {
  let service: QuizService;
  let quizRepository: jest.Mocked<Repository<Quiz>>;
  let questionRepository: jest.Mocked<Repository<QuizQuestion>>;
  let attemptRepository: jest.Mocked<Repository<QuizAttempt>>;

  beforeEach(async () => {
    const module: TestingModule = await Test.createTestingModule({
      providers: [
        QuizService,
        {
          provide: getRepositoryToken(Quiz),
          useValue: createMockRepository(),
        },
        {
          provide: getRepositoryToken(QuizQuestion),
          useValue: createMockRepository(),
        },
        {
          provide: getRepositoryToken(QuizAttempt),
          useValue: createMockRepository(),
        },
      ],
    }).compile();

    service = module.get<QuizService>(QuizService);
    quizRepository = module.get(getRepositoryToken(Quiz));
    questionRepository = module.get(getRepositoryToken(QuizQuestion));
    attemptRepository = module.get(getRepositoryToken(QuizAttempt));
  });

  it('should be defined', () => {
    expect(service).toBeDefined();
  });

  describe('createQuiz', () => {
    it('should create a new quiz', async () => {
      const createQuizDto = {
        title: 'Test Quiz',
        description: 'A test quiz',
        timeLimit: 30,
        passingScore: 70,
        category: 'general',
        difficulty: 'medium',
      };

      const mockQuiz = {
        id: '1',
        ...createQuizDto,
        created_at: new Date(),
        updated_at: new Date(),
      };

      quizRepository.create.mockReturnValue(mockQuiz);
      quizRepository.save.mockResolvedValue(mockQuiz);

      const result = await service.createQuiz(createQuizDto);
      expect(result).toEqual(mockQuiz);
      expect(quizRepository.create).toHaveBeenCalledWith(createQuizDto);
      expect(quizRepository.save).toHaveBeenCalledWith(mockQuiz);
    });
  });

  describe('findAllQuizzes', () => {
    it('should return all quizzes', async () => {
      const mockQuizzes = [
        { id: '1', title: 'Quiz 1', description: 'First quiz' },
        { id: '2', title: 'Quiz 2', description: 'Second quiz' },
      ];

      quizRepository.find.mockResolvedValue(mockQuizzes);

      const result = await service.findAllQuizzes();
      expect(result).toEqual(mockQuizzes);
      expect(quizRepository.find).toHaveBeenCalled();
    });

    it('should return empty array when no quizzes exist', async () => {
      quizRepository.find.mockResolvedValue([]);

      const result = await service.findAllQuizzes();
      expect(result).toEqual([]);
    });
  });

  describe('findQuizById', () => {
    it('should return a quiz by id', async () => {
      const mockQuiz = { id: '1', title: 'Test Quiz', description: 'A test quiz' };
      quizRepository.findOne.mockResolvedValue(mockQuiz);

      const result = await service.findQuizById('1');
      expect(result).toEqual(mockQuiz);
      expect(quizRepository.findOne).toHaveBeenCalledWith({ where: { id: '1' } });
    });

    it('should return null when quiz not found', async () => {
      quizRepository.findOne.mockResolvedValue(null);

      const result = await service.findQuizById('999');
      expect(result).toBeNull();
    });
  });

  describe('updateQuiz', () => {
    it('should update an existing quiz', async () => {
      const updateQuizDto = {
        title: 'Updated Quiz',
        description: 'Updated description',
      };

      const mockQuiz = { id: '1', ...updateQuizDto };
      quizRepository.findOne.mockResolvedValue(mockQuiz);
      quizRepository.save.mockResolvedValue(mockQuiz);

      const result = await service.updateQuiz('1', updateQuizDto);
      expect(result).toEqual(mockQuiz);
      expect(quizRepository.findOne).toHaveBeenCalledWith({ where: { id: '1' } });
      expect(quizRepository.save).toHaveBeenCalledWith(mockQuiz);
    });

    it('should throw error when quiz not found', async () => {
      quizRepository.findOne.mockResolvedValue(null);

      await expect(service.updateQuiz('999', { title: 'Updated' })).rejects.toThrow();
    });
  });

  describe('deleteQuiz', () => {
    it('should delete a quiz', async () => {
      const mockQuiz = { id: '1', title: 'Test Quiz' };
      quizRepository.findOne.mockResolvedValue(mockQuiz);
      quizRepository.remove.mockResolvedValue(mockQuiz);

      const result = await service.deleteQuiz('1');
      expect(result).toEqual(mockQuiz);
      expect(quizRepository.findOne).toHaveBeenCalledWith({ where: { id: '1' } });
      expect(quizRepository.remove).toHaveBeenCalledWith(mockQuiz);
    });

    it('should throw error when quiz not found', async () => {
      quizRepository.findOne.mockResolvedValue(null);

      await expect(service.deleteQuiz('999')).rejects.toThrow();
    });
  });

  describe('addQuestionToQuiz', () => {
    it('should add a question to a quiz', async () => {
      const mockQuiz = { id: '1', title: 'Test Quiz' };
      const mockQuestion = { id: '1', text: 'Test question' };

      quizRepository.findOne.mockResolvedValue(mockQuiz);
      questionRepository.findOne.mockResolvedValue(mockQuestion);
      questionRepository.save.mockResolvedValue(mockQuestion);

      const result = await service.addQuestionToQuiz('1', '1');
      expect(result).toBeDefined();
      expect(quizRepository.findOne).toHaveBeenCalledWith({ where: { id: '1' } });
      expect(questionRepository.findOne).toHaveBeenCalledWith({ where: { id: '1' } });
    });
  });

  describe('submitQuizAttempt', () => {
    it('should submit a quiz attempt', async () => {
      const mockUser = createMockUser();
      const mockQuiz = { id: '1', title: 'Test Quiz' };
      const submitAttemptDto = {
        quizId: '1',
        answers: [{ questionId: '1', selectedOption: 'A' }],
        timeSpent: 25,
      };

      const mockAttempt = {
        id: '1',
        userId: mockUser.id,
        quizId: mockQuiz.id,
        score: 80,
        passed: true,
        submitted_at: new Date(),
      };

      quizRepository.findOne.mockResolvedValue(mockQuiz);
      attemptRepository.create.mockReturnValue(mockAttempt);
      attemptRepository.save.mockResolvedValue(mockAttempt);

      const result = await service.submitQuizAttempt(mockUser.id, submitAttemptDto);
      expect(result).toBeDefined();
      expect(attemptRepository.create).toHaveBeenCalled();
      expect(attemptRepository.save).toHaveBeenCalledWith(mockAttempt);
    });
  });
});
