import {
    Controller,
    Get,
    Req,
    UseGuards,
} from '@nestjs/common';
import { UsersService } from '../users/users.service';
import { JwtAuthGuard } from '../auth/guards/jwt-auth.guard';
import { NotFoundException } from '@nestjs/common';

@Controller('me')
export class MeController {

    constructor(
        private readonly usersService: UsersService,
    ) { }

    @Get()
    @UseGuards(JwtAuthGuard)
    async me(@Req() req) {

        const user = await this.usersService.findById(req.user.sub);

        if (!user) {
            throw new NotFoundException('Usuario no encontrado');
        }

        return {
            id: user.id,
            fullName: user.fullName,
            ci: user.ci,
            email: user.email,
            phone: user.phone,
            role: user.role,
            mfaEnabled: user.mfaEnabled,
        };

    }
}