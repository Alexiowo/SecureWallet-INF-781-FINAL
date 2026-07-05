import {
    Controller,
    Get,
    Patch,
    Param,
    UseGuards,
} from '@nestjs/common';

import { JwtAuthGuard } from '../auth/guards/jwt-auth.guard';
import { RolesGuard } from '../auth/guards/roles.guard';
import { Roles } from '../auth/decorators/roles.decorator';

import { UsersService } from '../users/users.service';
import { AdminService } from './admin.service';
import { Req } from '@nestjs/common';
import { AuditLogsService } from '../audit-logs/audit-logs.service';

@Controller('admin')
export class AdminController {

    constructor(
        private readonly adminService: AdminService,
        private readonly usersService: UsersService,
        private readonly auditLogsService: AuditLogsService,
    ) { }

    @Get('users')
    @UseGuards(JwtAuthGuard, RolesGuard)
    @Roles('ADMIN')
    async users() {
        return await this.adminService.findAllUsers();
    }

    @Patch('users/:id/block')
    @UseGuards(JwtAuthGuard, RolesGuard)
    @Roles('ADMIN')
    async blockUser(
        @Req() req,
        @Param('id') id: string,
    ) {

        const user = await this.usersService.toggleBlock(id);

        await this.auditLogsService.create(
            req.user.sub,
            req.user.email,
            user.isBlocked ? 'BLOCK_USER' : 'UNBLOCK_USER',
            req.ip,
            req.headers['user-agent'],
        );

        return user;
    }

    @Get('audit-logs')
    @UseGuards(JwtAuthGuard, RolesGuard)
    @Roles('ADMIN')
    async auditLogs() {
        return await this.adminService.getAuditLogs();
    }
}