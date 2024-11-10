import { Injectable } from '@nestjs/common';
import { InjectModel } from '@nestjs/sequelize';
import { SystemLog } from './log.entity';
import { Pagination } from '../shared/types/pagination';
import { PaginationResponseDto } from '../shared/dtos/pagination.dto';
import { LogDto } from './dtos/log.dto';

@Injectable()
export class LogsService {
    constructor(
        @InjectModel(SystemLog)
        private readonly logModel: typeof SystemLog
    ) {}

    public async getLogs({
        page = 1,
        limit = 5,
        sortBy = 'timestamp',
        order = 'DESC',
    }: Pagination): Promise<PaginationResponseDto<LogDto>> {
        const { count, rows } = await this.logModel.findAndCountAll({
            order: [[sortBy, order]],
            limit,
            offset: (page - 1) * limit,
        });

        const logs = rows.map((log) => new LogDto(log));
        return new PaginationResponseDto(logs, count, page, limit);
    }
}
