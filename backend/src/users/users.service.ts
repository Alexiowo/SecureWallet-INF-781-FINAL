import {
    Injectable,
    NotFoundException,
    ConflictException,
} from '@nestjs/common';

import { InjectRepository } from '@nestjs/typeorm';

import { Repository } from 'typeorm';

import * as argon2 from 'argon2';

import { User } from './entities/user.entity';
import { CreateUserDto } from './dto/create-user.dto';

@Injectable()
export class UsersService {

    constructor(
        @InjectRepository(User)
        private readonly usersRepository: Repository<User>,
    ) { }

    async create(dto: CreateUserDto): Promise<User> {

        const emailExists = await this.usersRepository.findOne({
            where: {
                email: dto.email,
            },
        });

        if (emailExists) {
            throw new ConflictException('El correo ya está registrado');
        }

        const ciExists = await this.usersRepository.findOne({
            where: {
                ci: dto.ci,
            },
        });

        if (ciExists) {
            throw new ConflictException('El CI ya está registrado');
        }

        const phoneExists = await this.usersRepository.findOne({
            where: {
                phone: dto.phone,
            },
        });

        if (phoneExists) {
            throw new ConflictException('El teléfono ya está registrado');
        }

        const password = await argon2.hash(dto.password);

        const user = this.usersRepository.create({
            ...dto,
            password,
        });

        return await this.usersRepository.save(user);

    }
    async findByEmail(email: string) {

        return await this.usersRepository.findOne({
            where: {
                email,
            },
        });

    }
    async findById(id: string) {

        return await this.usersRepository.findOne({
            where: {
                id,
            },
        });

    }
    async save(user: User) {
        return this.usersRepository.save(user);
    }
    async findByEmailOrPhone(value: string) {

        return await this.usersRepository.findOne({

            where: [

                {
                    email: value,
                },

                {
                    phone: value,
                },

            ],

        });

    }
    async toggleBlock(id: string) {

        const user = await this.usersRepository.findOne({
            where: { id },
        });

        if (!user) {
            throw new NotFoundException('Usuario no encontrado');
        }

        user.isBlocked = !user.isBlocked;

        if (!user.isBlocked) {

            // Al desbloquear, limpiar bloqueo temporal
            user.failedAttempts = 0;
            user.lockUntil = null;

        }

        await this.usersRepository.save(user);

        return {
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
        };

    }


}