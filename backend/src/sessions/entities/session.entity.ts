import {
    Entity,
    PrimaryGeneratedColumn,
    Column,
    ManyToOne,
    CreateDateColumn,
} from 'typeorm';

import { User } from '../../users/entities/user.entity';

@Entity('sessions')
export class Session {

    @PrimaryGeneratedColumn('uuid')
    id: string;

    @ManyToOne(() => User, {
        onDelete: 'CASCADE',
    })
    user: User;

    @Column({
        unique: true,
    })
    sessionId: string;

    @Column()
    refreshTokenHash: string;

    @Column({
        type: 'timestamp',
    })
    expiresAt: Date;

    @CreateDateColumn()
    createdAt: Date;
    

}