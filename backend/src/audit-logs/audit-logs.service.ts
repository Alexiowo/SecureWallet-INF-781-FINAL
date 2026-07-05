import { Injectable } from '@nestjs/common';
import { InjectRepository } from '@nestjs/typeorm';

import { Repository } from 'typeorm';

import { AuditLog } from './entities/audit-log.entity';

@Injectable()
export class AuditLogsService {

    constructor(

        @InjectRepository(AuditLog)
        private readonly auditRepository: Repository<AuditLog>,

    ) { }

    async create(

        userId: string,

        userEmail: string,

        event: string,

        ip?: string,

        userAgent?: string,

    ) {

        const log = this.auditRepository.create({

            userId,

            userEmail,

            event,

            ip,

            userAgent,

        });

        return await this.auditRepository.save(log);

    }

    async findAll() {

        return await this.auditRepository.find({

            order: {

                createdAt: 'DESC',

            },

        });

    }

}