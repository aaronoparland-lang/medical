import { getAuthToken } from '@/lib/auth';

class QuizService {
  private readonly baseUrl: string;

  constructor() {
    this.baseUrl = process.env.NEXT_PUBLIC_API_URL || 'http://localhost:3000';
  }

  private async fetchWithAuth(endpoint: string) {
    const token = await getAuthToken();
    const response = await fetch(`${this.baseUrl}${endpoint}`, {
      headers: {
        Authorization: `Bearer ${token}`,
        'Content-Type': 'application/json',
      },
    });
    if (!response.ok) {
      throw new Error(`Quiz API error: ${response.statusText}`);
    }
    return response.json();
  }

  async getRapidReviewQuestions(userId: string, topics?: string[]): Promise<any[]> {
    // For demo purposes, return mock data if backend is not available
    try {
      let url = `/api/quiz/rapid-review/${userId}`;
      if (topics && topics.length > 0) {
        url += `?topics=${encodeURIComponent(topics.join(','))}`;
      }
      return this.fetchWithAuth(url);
    } catch (error) {
      // Return demo questions if backend is not available
      return this.getDemoRapidReviewQuestions();
    }
  }

  private getDemoRapidReviewQuestions(): any[] {
    return [
      {
        id: '1',
        question_text:
          'Which of the following is the most common cause of acute myocardial infarction?',
        options: [
          'Coronary artery spasm',
          'Atherosclerotic plaque rupture',
          'Coronary embolism',
          'Coronary dissection',
        ],
        correct_answer: 'Atherosclerotic plaque rupture',
        explanation:
          'Atherosclerotic plaque rupture with subsequent thrombosis is the most common cause of acute MI, accounting for about 90% of cases.',
        topic: 'Cardiology',
      },
      {
        id: '2',
        question_text: 'What is the normal range for adult resting heart rate?',
        options: ['40-60 bpm', '60-100 bpm', '80-120 bpm', '100-140 bpm'],
        correct_answer: '60-100 bpm',
        explanation:
          'The normal resting heart rate for adults is 60-100 beats per minute. Athletes may have lower rates due to conditioning.',
        topic: 'Physiology',
      },
      {
        id: '3',
        question_text:
          'Which hormone is primarily responsible for regulating blood glucose levels?',
        options: ['Cortisol', 'Insulin', 'Thyroxine', 'Growth hormone'],
        correct_answer: 'Insulin',
        explanation:
          'Insulin, produced by pancreatic beta cells, is the primary hormone responsible for lowering blood glucose levels.',
        topic: 'Endocrinology',
      },
      {
        id: '4',
        question_text: 'What is the first-line treatment for uncomplicated hypertension?',
        options: [
          'Beta-blockers',
          'ACE inhibitors or ARBs',
          'Calcium channel blockers',
          'Diuretics',
        ],
        correct_answer: 'ACE inhibitors or ARBs',
        explanation:
          'ACE inhibitors or ARBs are typically first-line treatments for uncomplicated hypertension due to their cardiovascular protective effects.',
        topic: 'Cardiology',
      },
      {
        id: '5',
        question_text: 'Which part of the brain controls balance and coordination?',
        options: ['Cerebrum', 'Brainstem', 'Cerebellum', 'Thalamus'],
        correct_answer: 'Cerebellum',
        explanation:
          'The cerebellum is responsible for balance, coordination, and fine motor control.',
        topic: 'Neurology',
      },
      {
        id: '6',
        question_text: 'What is the most common type of kidney stone?',
        options: [
          'Uric acid stones',
          'Calcium oxalate stones',
          'Struvite stones',
          'Cystine stones',
        ],
        correct_answer: 'Calcium oxalate stones',
        explanation: 'Calcium oxalate stones account for approximately 80% of all kidney stones.',
        topic: 'Urology',
      },
      {
        id: '7',
        question_text: 'Which antibiotic is contraindicated in pregnancy?',
        options: ['Amoxicillin', 'Cephalexin', 'Tetracycline', 'Erythromycin'],
        correct_answer: 'Tetracycline',
        explanation:
          'Tetracycline is contraindicated in pregnancy as it can cause tooth discoloration and bone growth problems in the fetus.',
        topic: 'Pharmacology',
      },
      {
        id: '8',
        question_text: 'What is the Glasgow Coma Scale maximum score?',
        options: ['12', '15', '18', '20'],
        correct_answer: '15',
        explanation:
          'The Glasgow Coma Scale ranges from 3 (worst) to 15 (best), assessing eye opening, verbal response, and motor response.',
        topic: 'Emergency Medicine',
      },
      {
        id: '9',
        question_text: 'Which vitamin deficiency causes scurvy?',
        options: ['Vitamin A', 'Vitamin B12', 'Vitamin C', 'Vitamin D'],
        correct_answer: 'Vitamin C',
        explanation:
          'Scurvy is caused by vitamin C (ascorbic acid) deficiency, leading to collagen synthesis problems.',
        topic: 'Nutrition',
      },
      {
        id: '10',
        question_text: 'What is the most common cause of bacterial meningitis in adults?',
        options: [
          'Haemophilus influenzae',
          'Neisseria meningitidis',
          'Streptococcus pneumoniae',
          'Listeria monocytogenes',
        ],
        correct_answer: 'Streptococcus pneumoniae',
        explanation:
          'Streptococcus pneumoniae is the most common cause of bacterial meningitis in adults, especially in those over 50.',
        topic: 'Infectious Disease',
      },
    ];
  }
}
export const quizService = new QuizService();
