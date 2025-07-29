import {
  Entity,
  PrimaryGeneratedColumn,
  Column,
  CreateDateColumn,
  UpdateDateColumn,
  ManyToOne,
  JoinColumn,
  Unique,
} from 'typeorm';
import { StudySession } from './study-session.entity';
import { User } from './user.entity';

export enum AttendanceStatus {
  REGISTERED = 'registered',
  ATTENDED = 'attended',
  ABSENT = 'absent',
  LATE = 'late',
  LEFT_EARLY = 'left_early',
}

@Entity('session_attendance')
@Unique(['study_session_id', 'user_id'])
export class SessionAttendance {
  @PrimaryGeneratedColumn('uuid')
  id: string;

  @Column({
    type: 'enum',
    enum: AttendanceStatus,
    default: AttendanceStatus.REGISTERED,
  })
  status: AttendanceStatus;

  @Column({ type: 'timestamp' })
  registered_at: Date;

  @Column({ type: 'timestamp', nullable: true })
  checked_in_at: Date;

  @Column({ type: 'timestamp', nullable: true })
  checked_out_at: Date;

  @Column({ type: 'int', default: 0 })
  duration_minutes: number;

  @Column({ type: 'int', default: 0 })
  participation_score: number;

  @Column({ type: 'jsonb', nullable: true })
  feedback: {
    session_rating: number;
    usefulness_rating: number;
    engagement_rating: number;
    comments?: string;
    suggestions?: string;
  };

  @Column({ type: 'text', nullable: true })
  notes: string;

  @Column({ type: 'simple-array', nullable: true })
  contributions: string[];

  @Column({ type: 'uuid' })
  study_session_id: string;

  @Column({ type: 'uuid' })
  user_id: string;

  @ManyToOne(() => StudySession, (session) => session.attendance_records, {
    onDelete: 'CASCADE',
  })
  @JoinColumn({ name: 'study_session_id' })
  study_session: StudySession;

  @ManyToOne(() => User, { onDelete: 'CASCADE' })
  @JoinColumn({ name: 'user_id' })
  user: User;

  @CreateDateColumn()
  created_at: Date;

  @UpdateDateColumn()
  updated_at: Date;
}
