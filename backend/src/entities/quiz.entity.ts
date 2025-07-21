import { Entity, PrimaryGeneratedColumn, Column, CreateDateColumn, UpdateDateColumn, ManyToOne, OneToMany } from 'typeorm';
import { Unit } from './unit.entity';
import { QuizAttempt } from './quiz-attempt.entity';

@Entity('quizzes')
export class Quiz {
    @PrimaryGeneratedColumn('uuid')
    id: string;

    @ManyToOne(() => Unit)
    unit: Unit;

    @Column()
    title: string;

    @Column('text')
    description: string;

    @Column('int')
    time_limit_minutes: number;

    @Column('int')
    passing_score: number;

    @Column({ type: 'boolean', default: true })
    is_active: boolean;

    @OneToMany(() => QuizAttempt, attempt => attempt.quiz)
    attempts: QuizAttempt[];

    @CreateDateColumn()
    created_at: Date;

    @UpdateDateColumn()
    updated_at: Date;
} 