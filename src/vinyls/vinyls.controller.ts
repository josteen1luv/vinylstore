import {
    Controller,
    Get,
    Inject,
    Param,
    Query,
    Req,
    UseGuards,
} from '@nestjs/common';
import {
    ApiBearerAuth,
    ApiOkResponse,
    ApiQuery,
    ApiTags,
} from '@nestjs/swagger';
import { VinylDto } from './dtos/vinyl.dto';
import { VinylsService } from './vinyls.service';
import { PaginationResponseDto } from '../shared/dtos/pagination.dto';
import { Pagination } from '../shared/types/pagination';
import { ApiPaginationQuery } from '../shared/decorators/swagger-pagination.decorator';
import { PaginationQuery } from '../shared/decorators/pagination.decorator';
import { AuthGuard } from '../auth/auth.guard';
import { Request } from 'express';
import { PurchaseResponse } from './types/purchaseResponse';

@ApiTags('vinyls')
@Controller('vinyls')
export class VinylsController {
    constructor(
        @Inject('VINYLS_SERVICE') private readonly vinylsService: VinylsService
    ) {}

    @Get()
    @ApiPaginationQuery(['price', 'name', 'authorName'])
    @ApiOkResponse({ type: PaginationResponseDto<VinylDto> })
    async getAllVinyls(
        @PaginationQuery()
        pagination: Pagination
    ): Promise<PaginationResponseDto<VinylDto>> {
        return this.vinylsService.getAllVinyls(pagination);
    }
    @Get('search')
    @UseGuards(AuthGuard)
    @ApiBearerAuth('access-token')
    @ApiPaginationQuery(['price', 'name', 'authorName'])
    @ApiQuery({ name: 'name', required: false })
    @ApiQuery({ name: 'authorName', required: false })
    @ApiOkResponse({ type: PaginationResponseDto<VinylDto> })
    async searchVinyls(
        @PaginationQuery()
        pagination: Pagination,
        @Query('name') name?: string,
        @Query('authorName') authorName?: string
    ): Promise<PaginationResponseDto<VinylDto>> {
        return this.vinylsService.searchVinyls(pagination, {
            name,
            authorName,
        });
    }

    @Get('purchase/:vinylId')
    @UseGuards(AuthGuard)
    @ApiBearerAuth('access-token')
    async purchaseVinyl(
        @Param('vinylId') vinylId: string,
        @Req() req: Request
    ): Promise<PurchaseResponse> {
        const userId = req.user.id;
        return this.vinylsService.createCheckoutSession(vinylId, userId);
    }
}
