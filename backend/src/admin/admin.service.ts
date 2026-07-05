import { Injectable } from '@nestjs/common';
import { InjectRepository } from '@nestjs/typeorm';

import { Repository } from 'typeorm';

import { User } from '../users/entities/user.entity';
import { Transaction } from '../transactions/entities/transaction.entity';
import { AuditLogsService } from '../audit-logs/audit-logs.service';

@Injectable()
export class AdminService {

    constructor(

        @InjectRepository(User)
        private readonly usersRepository: Repository<User>,

        @InjectRepository(Transaction)
        private readonly transactionsRepository: Repository<Transaction>,
        private readonly auditLogsService: AuditLogsService,

    ) { }

    async findAllUsers() {

        const users = await this.usersRepository.find();

        return users.map(user => ({

            id: user.id,

            fullName: user.fullName,

            ci: user.ci,

            email: user.email,

            phone: user.phone,

            role: user.role,

            mfaEnabled: user.mfaEnabled,

            isBlocked: user.isBlocked,

            createdAt: user.createdAt,

            updatedAt: user.updatedAt,

        }));

    }
    async getAuditLogs() {

    return await this.auditLogsService.findAll();

}

}

