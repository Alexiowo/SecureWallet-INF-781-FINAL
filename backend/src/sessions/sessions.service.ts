import { Injectable } from '@nestjs/common';
import { InjectRepository } from '@nestjs/typeorm';
import { Repository } from 'typeorm';
import * as argon2 from 'argon2';

import { Session } from './entities/session.entity';
import { User } from '../users/entities/user.entity';

@Injectable()
export class SessionsService {

    constructor(
        @InjectRepository(Session)
        private readonly sessionRepository: Repository<Session>,
    ) { }

    async createSession(

        user: User,

        sessionId: string,

        refreshToken: string,

        expiresAt: Date,

    ) {

        const refreshTokenHash = await argon2.hash(refreshToken);

        const session =
            this.sessionRepository.create({

                user,

                sessionId,

                refreshTokenHash,

                expiresAt,

            });

        return await this.sessionRepository.save(session);

    }
    async findAllByUser(user: User) {
        return this.sessionRepository.find({
            where: {
                user: {
                    id: user.id,
                },
            },
            relations: {
                user: true,
            },
        });
    }
    async findById(id: string) {
        return this.sessionRepository.findOne({
            where: {
                id,
            },
            relations: {
                user: true,
            },
        });
    }
    async findByUserId(userId: string) {

        return this.sessionRepository.find({
            where: {
                user: {
                    id: userId,
                },
            },
            relations: {
                user: true,
            },
        });

    }
    async deleteAllByUser(userId: string) {

        const sessions = await this.findByUserId(userId);

        if (sessions.length > 0) {
            await this.sessionRepository.remove(sessions);
        }

    }
    async deleteById(id: string) {

        const session = await this.findById(id);

        if (session) {
            await this.sessionRepository.remove(session);
        }

    }

    async save(session: Session) {
        return this.sessionRepository.save(session);
    }

    async delete(session: Session) {
        return this.sessionRepository.remove(session);
    }
    async findBySessionId(sessionId: string) {
        return this.sessionRepository.findOne({
            where: {
                sessionId,
            },
            relations: {
                user: true,
            },
        });
    }
    async updateRefreshToken(
        session: Session,
        refreshToken: string,
    ) {
        session.refreshTokenHash = await argon2.hash(refreshToken);

        return this.sessionRepository.save(session);
    }
    async deleteBySessionId(sessionId: string) {

        const session = await this.findBySessionId(sessionId);

        if (session) {
            await this.sessionRepository.remove(session);
        }

    }

}