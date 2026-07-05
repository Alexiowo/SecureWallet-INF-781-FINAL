import { Module } from '@nestjs/common';
import { JwtModule } from '@nestjs/jwt';

import { AuthController } from './auth.controller';
import { AuthService } from './auth.service';

import { UsersModule } from '../users/users.module';
import { WalletsModule } from '../wallets/wallets.module';
import { JwtStrategy } from './strategies/jwt.strategy';
import { SessionsModule } from '../sessions/sessions.module';
import { Reflector } from '@nestjs/core';
import { RolesGuard } from './guards/roles.guard';
import { AuditLogsModule } from '../audit-logs/audit-logs.module';
import { RecaptchaModule } from '../recaptcha/recaptcha.module';

@Module({
 imports: [
  UsersModule,
  WalletsModule,
  SessionsModule,
  AuditLogsModule,
  RecaptchaModule,

    JwtModule.register({
      secret: process.env.JWT_ACCESS_SECRET,
      signOptions: {
        expiresIn: '15m',
      },
    }),
  ],
  controllers: [AuthController],
  providers: [
    AuthService,
    JwtStrategy,
    RolesGuard,
    Reflector,
  ],
  exports: [AuthService],
   
})
export class AuthModule { }