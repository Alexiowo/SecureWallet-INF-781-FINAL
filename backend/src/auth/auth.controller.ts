import {
    Body,
    Controller,
    Get,
    Post,
    Req,
    UseGuards,
} from '@nestjs/common';
import { AuthService } from './auth.service';
import { RegisterDto } from './dto/register.dto';
import { LoginDto } from './dto/login.dto';
import { Request } from '@nestjs/common';
import { JwtAuthGuard } from './guards/jwt-auth.guard';
import { Res } from '@nestjs/common';
import type { Response } from 'express';
import { VerifyMfaDto } from './dto/verify-mfa.dto';

@Controller('auth')
export class AuthController {
    constructor(
        private readonly authService: AuthService,
    ) { }

    @Post('register')
    register(
        @Body() dto: RegisterDto,
    ) {
        return this.authService.register(dto);
    }
    @Post('login')
    async login(
        @Body() dto: LoginDto,
        @Req() req,
        @Res({ passthrough: true }) response: Response,
    ) {
        return await this.authService.login(
            dto,
            response,
            req.ip,
            req.headers['user-agent'],
        );
    }
    @Post('refresh')
    async refresh(
        @Req() request,
        @Res({ passthrough: true }) response: Response,
    ) {
        return await this.authService.refresh(
            request.cookies.refreshToken,
            response,
        );
    }


    @Post('logout')
    @UseGuards(JwtAuthGuard)
    async logout(
        @Req() request,
        @Res({ passthrough: true }) response: Response,
    ) {
        return await this.authService.logout(
            request.cookies.refreshToken,
            response,
            request.user,
            request.ip,
            request.headers['user-agent'],
        );
    }

    @Post('mfa/enable')
    @UseGuards(JwtAuthGuard)
    async enableMfa(@Req() req) {

        return await this.authService.enableMfa(
            req.user.sub,
        );

    }
    @Post('mfa/verify')
    @UseGuards(JwtAuthGuard)
    async verifyMfa(
        @Req() req,
        @Body() dto: VerifyMfaDto,
    ) {
        return await this.authService.verifyMfa(
            req.user.sub,
            dto.token,
            req.ip,
            req.headers['user-agent'],
        );
    }

}