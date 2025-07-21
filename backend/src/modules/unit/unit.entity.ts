import { UnitQuiz } from '../quiz/unit-quiz.entity';
import { OneToMany } from 'typeorm';
import { Entity, PrimaryGeneratedColumn } from 'typeorm';

@Entity('units')
export class Unit {
  @PrimaryGeneratedColumn('uuid')
  id: string;

  @OneToMany(() => UnitQuiz, quiz => quiz.unit)
  unitQuizzes: UnitQuiz[];
} 