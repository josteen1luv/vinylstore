import {
    Body,
    Controller,
    Delete,
    HttpStatus,
    Inject,
    Param,
    Post,
    Put,
    Req,
    Res,
    UseGuards,
} from '@nestjs/common';
import { ApiBearerAuth, ApiOkResponse, ApiTags } from '@nestjs/swagger';
import { VinylDto } from './dtos/vinyl.dto';
import { AddVinylDto } from './dtos/add-vinyl.dto';
import { VinylsService } from './vinyls.service';
import { Roles } from '../roles/roles.decorator';
import { AuthGuard } from '../auth/auth.guard';
import { RolesGuard } from '../roles/roles.guard';
import { Request, Response } from 'express';

@ApiTags('admin panel')
@Roles('admin')
@ApiBearerAuth('access-token')
@UseGuards(AuthGuard, RolesGuard)
@Controller('admin/vinyls')
export class AdminVinylsController {
    constructor(
        @Inject('VINYLS_SERVICE') private readonly vinylsService: VinylsService
    ) {}

    @Post('add')
    @ApiBearerAuth('access-token')
    @ApiOkResponse({ type: VinylDto })
    async addVinyl(
        @Body() addVinylDto: AddVinylDto,
        @Req() req: Request
    ): Promise<VinylDto> {
        const adminId = req.user.id;
        return this.vinylsService.addVinyl(addVinylDto, adminId);
    }

    @Put('update/:vinylId')
    @ApiBearerAuth('access-token')
    @ApiOkResponse({ type: VinylDto })
    async updateVinyl(
        @Body() addVinylDto: AddVinylDto,
        @Param('vinylId') vinylId: string,
        @Req() req: Request
    ): Promise<VinylDto> {
        const adminId = req.user.id;
        return this.vinylsService.updateVinyl(addVinylDto, vinylId, adminId);
    }

    @Delete('delete/:vinylId')
    @ApiBearerAuth('access-token')
    async deleteVinyl(
        @Param('vinylId') vinylId: string,
        @Req() req: Request,
        @Res() res: Response
    ): Promise<void> {
        const adminId = req.user.id;
        const message = await this.vinylsService.deleteVinyl(vinylId, adminId);

        res.status(HttpStatus.OK).json({
            message,
        });
    }
}
