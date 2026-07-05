import { Injectable } from '@nestjs/common';
import { JwtService } from '@nestjs/jwt';

import { UsersService } from '../users/users.service';
import { WalletsService } from '../wallets/wallets.service';
import { RegisterDto } from './dto/register.dto';
import { LoginDto } from './dto/login.dto';
import { UnauthorizedException } from '@nestjs/common';
import * as argon2 from 'argon2';
import { User } from '../users/entities/user.entity';
import { SessionsService } from '../sessions/sessions.service';
import type { Response } from 'express';
import { v4 as uuid } from 'uuid';
import { JwtPayload } from './interfaces/jwt-payload.interface';
import * as speakeasy from 'speakeasy';
import * as QRCode from 'qrcode';
import { AuditLogsService } from '../audit-logs/audit-logs.service';
import { RecaptchaService } from '../recaptcha/recaptcha.service';

@Injectable()
export class AuthService {

    constructor(
        private readonly usersService: UsersService,
        private readonly walletsService: WalletsService,
        private readonly jwtService: JwtService,
        private readonly sessionsService: SessionsService,
        private readonly auditLogsService: AuditLogsService,
        private readonly recaptchaService: RecaptchaService,
    ) { }


    private async generateAccessToken(user: User) {

        const payload = {
            sub: user.id,
            email: user.email,
            role: user.role,
        };

        return await this.jwtService.signAsync(payload, {
            secret: process.env.JWT_ACCESS_SECRET,
            expiresIn: '15m',
        });
    }
    private async generateTokens(
        user: User,
        sessionId?: string,
    ) {

        const id = sessionId ?? uuid();

        const accessToken =
            await this.generateAccessToken(user);

        const refreshToken =
            await this.generateRefreshToken(
                user,
                id,
            );

        return {

            accessToken,

            refreshToken,

            sessionId: id,

        };

    }
    private async generateRefreshToken(
        user: User,
        sessionId: string,
    ) {

        const payload = {

            sub: user.id,

            email: user.email,

            role: user.role,

            sessionId,

        };

        return await this.jwtService.signAsync(payload, {

            secret: process.env.JWT_REFRESH_SECRET,

            expiresIn: '7d',

        });

    }
    async register(dto: RegisterDto) {

        await this.recaptchaService.verify(
            dto.captchaToken,
        );

        const { captchaToken, ...userData } = dto;

        const user = await this.usersService.create(
            userData,
        );

        await this.walletsService.create(user);

        return {
            message: 'Usuario registrado correctamente',
        };

    }
    async login(
        dto: LoginDto,
        response: Response,
        ip?: string,
        userAgent?: string,
    ) {

        const user = await this.usersService.findByEmail(dto.email);

        if (!user) {

            await this.auditLogsService.create(
                'UNKNOWN',
                dto.email,
                'LOGIN_FAILED',
                ip,
                userAgent,
            );


            throw new UnauthorizedException(
                'Credenciales incorrectas',
            );
        }



        if (user.isBlocked) {

            // Bloqueo realizado por el administrador
            if (!user.lockUntil) {

                throw new UnauthorizedException(
                    'Su cuenta ha sido bloqueada por un administrador.'
                );

            }

            // Bloqueo temporal por intentos fallidos
            if (user.lockUntil > new Date()) {

                throw new UnauthorizedException(
                    'Cuenta bloqueada temporalmente.'
                );

            }

            // El bloqueo temporal ya expiró
            user.isBlocked = false;
            user.failedAttempts = 0;
            user.lockUntil = null;

            await this.usersService.save(user);

        }

        // Verificar contraseña
        const passwordCorrect = await argon2.verify(
            user.password,
            dto.password,
        );

        if (!passwordCorrect) {

            user.failedAttempts++;

            if (user.failedAttempts >= 5) {

                user.isBlocked = true;

                const lockUntil = new Date();

                lockUntil.setMinutes(
                    lockUntil.getMinutes() + 15,
                );

                user.lockUntil = lockUntil;
            }

            await this.usersService.save(user);
            await this.auditLogsService.create(
                user.id,
                user.email,
                'LOGIN_FAILED',
                ip,
                userAgent,
            );
            throw new UnauthorizedException(
                'Credenciales incorrectas',
            );
        }

        // Login correcto → reiniciar contador
        user.failedAttempts = 0;
        user.isBlocked = false;
        user.lockUntil = null;

        await this.usersService.save(user);

        const {
            accessToken,
            refreshToken,
            sessionId,
        } = await this.generateTokens(user);

        const expiresAt = new Date();

        expiresAt.setDate(expiresAt.getDate() + 7);

        await this.sessionsService.createSession(
            user,
            sessionId,
            refreshToken,
            expiresAt,
        );

        response.cookie(
            'refreshToken',
            refreshToken,
            {
                httpOnly: true,
                sameSite: 'strict',
                secure: true,
                maxAge: 1000 * 60 * 60 * 24 * 7,
            },
        );
        await this.auditLogsService.create(
            user.id,
            user.email,
            'LOGIN_SUCCESS',
            ip,
            userAgent,
        );

        return {
            accessToken,
        };
    }


    async refresh(
        refreshToken: string,
        response: Response,
    ) {

        if (!refreshToken) {
            throw new UnauthorizedException('Refresh Token requerido');
        }

        let payload: JwtPayload;

        try {

            payload = await this.jwtService.verifyAsync(refreshToken, {
                secret: process.env.JWT_REFRESH_SECRET,
            });

        } catch {

            throw new UnauthorizedException('Refresh Token inválido');

        }

        const session =
            await this.sessionsService.findBySessionId(
                payload.sessionId,
            );

        if (!session) {

            throw new UnauthorizedException('Sesión inválida');

        }

        const valid =
            await argon2.verify(
                session.refreshTokenHash,
                refreshToken,
            );

        if (!valid) {

            await this.sessionsService.delete(session);

            throw new UnauthorizedException(
                'Refresh Token reutilizado',
            );

        }

        const {
            accessToken,
            refreshToken: newRefreshToken,
        } = await this.generateTokens(
            session.user,
            session.sessionId,
        );
        await this.sessionsService.updateRefreshToken(
            session,
            newRefreshToken,
        );

        response.cookie(
            'refreshToken',
            newRefreshToken,
            {
                httpOnly: true,
                secure: false,
                sameSite: 'strict',
                maxAge: 1000 * 60 * 60 * 24 * 7,
            },
        );

        return {
            accessToken,
        };

    }
    async logout(
        refreshToken: string,
        response: Response,
        user?: any,
        ip?: string,
        userAgent?: string,
    ) {

        if (!refreshToken) {
            throw new UnauthorizedException(
                'Refresh Token requerido',
            );
        }

        let payload: JwtPayload;

        try {

            payload = await this.jwtService.verifyAsync(refreshToken, {
                secret: process.env.JWT_REFRESH_SECRET,
            });

        } catch {

            response.clearCookie('refreshToken');

            return {
                message: 'Sesión cerrada',
            };

        }

        await this.sessionsService.deleteBySessionId(
            payload.sessionId,
        );
        await this.auditLogsService.create(
            user.sub,
            user.email,
            'LOGOUT',
            ip,
            userAgent,
        );

        response.clearCookie('refreshToken');

        return {
            message: 'Sesión cerrada correctamente',
        };

    }
    async me(userId: string) {

        const user =
            await this.usersService.findById(userId);

        if (!user) {

            throw new UnauthorizedException(
                'Usuario no encontrado',
            );

        }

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
    async enableMfa(userId: string) {

        const user = await this.usersService.findById(userId);

        if (!user) {
            throw new UnauthorizedException('Usuario no encontrado');
        }

        const secret = speakeasy.generateSecret({
            name: `SecureWallet (${user.email})`,
        });

        user.mfaSecret = secret.base32;

        await this.usersService.save(user);

        const qrCode = await QRCode.toDataURL(secret.otpauth_url!);

        return {
            secret: secret.base32,
            qrCode,
        };
    }
    async verifyMfa(
        userId: string,
        token: string,
        ip?: string,
        userAgent?: string,
    ) {


        const user = await this.usersService.findById(userId);

        if (!user || !user.mfaSecret) {
            throw new UnauthorizedException(
                'MFA no está habilitado',
            );
        }

        const verified = speakeasy.totp.verify({
            secret: user.mfaSecret,
            encoding: 'base32',
            token,
            window: 1,
        });

        if (!verified) {
            throw new UnauthorizedException(
                'Código MFA incorrecto',
            );
        }

        user.mfaEnabled = true;

        await this.usersService.save(user);

        await this.auditLogsService.create(
            user.id,
            user.email,
            'MFA_ENABLED',
            ip,
            userAgent,
        );
        return {
            message: 'MFA verificado correctamente',
        };



    }
    async validateMfa(userId: string, token: string) {

        const user = await this.usersService.findById(userId);

        if (!user || !user.mfaSecret) {
            throw new UnauthorizedException(
                'MFA no está habilitado',
            );
        }

        const verified = speakeasy.totp.verify({
            secret: user.mfaSecret,
            encoding: 'base32',
            token,
            window: 1,
        });

        if (!verified) {
            throw new UnauthorizedException(
                'Código MFA incorrecto',
            );
        }

        return true;
    }
}