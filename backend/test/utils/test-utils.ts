import { Test, TestingModule } from '@nestjs/testing';
import { getRepositoryToken } from '@nestjs/typeorm';
import { Repository } from 'typeorm';
import { JwtService } from '@nestjs/jwt';
import { ConfigService } from '@nestjs/config';

// Common mock repositories
export const createMockRepository = () => ({
  findOne: jest.fn(),
  find: jest.fn(),
  save: jest.fn(),
  create: jest.fn(),
  update: jest.fn(),
  delete: jest.fn(),
  remove: jest.fn(),
  count: jest.fn(),
  query: jest.fn(),
  manager: {
    transaction: jest.fn(),
  },
});

// Common mock JWT service
export const createMockJwtService = () => ({
  sign: jest.fn(),
  verify: jest.fn(),
  decode: jest.fn(),
});

// Common mock config service
export const createMockConfigService = () => ({
  get: jest.fn(),
  getOrThrow: jest.fn(),
});

// Common mock entities
export const createMockUser = (overrides = {}) => ({
  id: '1',
  email: 'test@example.com',
  username: 'testuser',
  password_hash: 'hashedpassword',
  firstName: 'Test',
  lastName: 'User',
  role: 'student',
  is_active: true,
  is_locked: false,
  failed_login_attempts: 0,
  created_at: new Date(),
  updated_at: new Date(),
  ...overrides,
});

export const createMockAdminUser = (overrides = {}) => ({
  id: '2',
  email: 'admin@example.com',
  username: 'admin',
  password_hash: 'hashedpassword',
  firstName: 'Admin',
  lastName: 'User',
  role: 'admin',
  is_active: true,
  is_locked: false,
  failed_login_attempts: 0,
  created_at: new Date(),
  updated_at: new Date(),
  ...overrides,
});

// Test database configuration
export const getTestDatabaseConfig = () => ({
  type: 'sqlite',
  database: ':memory:',
  entities: ['src/**/*.entity.ts'],
  synchronize: true,
  logging: false,
});

// Common test module setup
export const createTestingModule = async (providers: any[]) => {
  const module: TestingModule = await Test.createTestingModule({
    providers,
  }).compile();

  return module;
};

// Mock response objects
export const createMockResponse = () => ({
  status: jest.fn().mockReturnThis(),
  json: jest.fn().mockReturnThis(),
  send: jest.fn().mockReturnThis(),
  setHeader: jest.fn().mockReturnThis(),
});

export const createMockRequest = (overrides = {}) => ({
  user: createMockUser(),
  headers: {},
  body: {},
  params: {},
  query: {},
  ...overrides,
});

// Common test data
export const testData = {
  validPassword: 'TestPassword123!',
  invalidPassword: 'weak',
  validEmail: 'test@example.com',
  invalidEmail: 'invalid-email',
  validUsername: 'testuser',
  invalidUsername: 'a',
};
