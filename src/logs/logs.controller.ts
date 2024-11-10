import { Controller, Get, Inject, UseGuards } from '@nestjs/common';
import { LogsService } from './logs.service';
import { PaginationQuery } from '../shared/decorators/pagination.decorator';
import { Pagination } from '../shared/types/pagination';
import { PaginationResponseDto } from '../shared/dtos/pagination.dto';
import { ApiPaginationQuery } from '../shared/decorators/swagger-pagination.decorator';
import { ApiBearerAuth, ApiOkResponse, ApiTags } from '@nestjs/swagger';
import { LogDto } from './dtos/log.dto';
import { Roles } from '../roles/roles.decorator';
import { AuthGuard } from '../auth/auth.guard';
import { RolesGuard } from '../roles/roles.guard';

@ApiTags('admin panel')
@ApiBearerAuth('access-token')
@Roles('admin')
@UseGuards(AuthGuard, RolesGuard)
@Controller('admin/logs')
export class LogsController {
    constructor(
        @Inject('LOGS_SERVICE') private readonly logsService: LogsService
    ) {}

    @Get()
    @ApiPaginationQuery(['timestamp', 'entity', 'userId', 'action'])
    @ApiOkResponse({
        type: PaginationResponseDto,
    })
    async getLogs(
        @PaginationQuery() pagination: Pagination
    ): Promise<PaginationResponseDto<LogDto>> {
        return this.logsService.getLogs(pagination);
    }
}
