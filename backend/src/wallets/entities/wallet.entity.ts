import {
    Entity,
    PrimaryGeneratedColumn,
    Column,
    OneToOne,
    JoinColumn,
} from 'typeorm';

import { User } from '../../users/entities/user.entity';

@Entity('wallets')
export class Wallet {

    @PrimaryGeneratedColumn('uuid')
    id: string;

    @Column({
        type: 'decimal',
        precision: 12,
        scale: 2,
        default: 0,
    })
    balance: number;

    @OneToOne(() => User)
    @JoinColumn()
    user: User;
}