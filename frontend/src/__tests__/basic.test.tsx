/**
 * Basic tests to ensure Jest is working correctly
 */

import { render, screen } from '@testing-library/react';
import '@testing-library/jest-dom';

// Simple component for testing
const TestComponent = () => {
  return <div data-testid="test-component">Hello, MedTrack Hub!</div>;
};

describe('Basic Tests', () => {
  it('should render test component', () => {
    render(<TestComponent />);
    const element = screen.getByTestId('test-component');
    expect(element).toBeInTheDocument();
    expect(element).toHaveTextContent('Hello, MedTrack Hub!');
  });

  it('should perform basic math operations', () => {
    expect(2 + 2).toBe(4);
    expect(5 * 3).toBe(15);
    expect(10 / 2).toBe(5);
  });

  it('should handle string operations', () => {
    const str = 'MedTrack Hub';
    expect(str).toContain('MedTrack');
    expect(str.length).toBe(12);
    expect(str.toLowerCase()).toBe('medtrack hub');
  });

  it('should handle array operations', () => {
    const subjects = ['Anatomy', 'Physiology', 'Pharmacology'];
    expect(subjects).toHaveLength(3);
    expect(subjects).toContain('Anatomy');
    expect(subjects[0]).toBe('Anatomy');
  });

  it('should handle async operations', async () => {
    const promise = Promise.resolve('success');
    const result = await promise;
    expect(result).toBe('success');
  });
});

describe('Medical Education Constants', () => {
  const medicalSubjects = [
    'Anatomy',
    'Physiology', 
    'Biochemistry',
    'Pharmacology',
    'Pathology',
    'Microbiology',
    'Immunology',
    'Genetics'
  ];

  it('should have all required medical subjects', () => {
    expect(medicalSubjects).toHaveLength(8);
    expect(medicalSubjects).toContain('Anatomy');
    expect(medicalSubjects).toContain('Pharmacology');
  });

  it('should validate difficulty levels', () => {
    const difficultyLevels = ['beginner', 'intermediate', 'advanced', 'expert'];
    expect(difficultyLevels).toHaveLength(4);
    expect(difficultyLevels[0]).toBe('beginner');
    expect(difficultyLevels[3]).toBe('expert');
  });
});
