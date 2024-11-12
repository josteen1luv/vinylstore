import { ApiBearerAuth, ApiTags } from '@nestjs/swagger';
import {
    Body,
    Controller,
    HttpStatus,
    Inject,
    Put,
    Req,
    Res,
    UseGuards,
} from '@nestjs/common';
import { UsersService } from './users.service';
import { AuthService } from '../auth/auth.service';
import { AuthGuard } from '../auth/auth.guard';
import { RolesGuard } from '../roles/roles.guard';
import { Request, Response } from 'express';
import { ManageAdminDto } from './dtos/manage-admin.dto';
import { Roles } from '../roles/roles.decorator';

@ApiTags('admin panel')
@Controller('admin/users')
@ApiBearerAuth('access-token')
@UseGuards(AuthGuard, RolesGuard)
@Roles('admin')
export class UsersAdminController {
    constructor(
        @Inject('USERS_SERVICE') private readonly userService: UsersService,
        @Inject('AUTH_SERVICE') private readonly authService: AuthService
    ) {}

    @Put('add-admin')
    async addAdmin(
        @Req() req: Request,
        @Body() body: ManageAdminDto,
        @Res() res: Response
    ): Promise<void> {
        const userId = req.user.id;
        const message = await this.userService.addAdmin(userId, body);

        res.status(HttpStatus.OK).json({ message });
    }

    @Put('delete-admin')
    async deleteAdmin(
        @Req() req: Request,
        @Body() body: ManageAdminDto,
        @Res() res: Response
    ): Promise<void> {
        const userId = req.user.id;
        const message = await this.userService.deleteAdmin(userId, body);

        res.status(HttpStatus.OK).json({ message });
    }
}
