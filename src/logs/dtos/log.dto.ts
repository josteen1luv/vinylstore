import { ApiProperty } from '@nestjs/swagger';
import { SystemLog } from '../log.entity';

export class LogDto {
    constructor(log: SystemLog) {
        this.userId = log.userId;
        this.entity = log.entity;
        this.action = log.action;
        this.data = log.data;
        this.timestamp = log.timestamp;
    }

    @ApiProperty()
    userId: string;

    @ApiProperty()
    entity: 'User' | 'Review' | 'Vinyl' | 'PurchasedVinyl';

    @ApiProperty()
    action: 'create' | 'update' | 'delete' | 'purchase' | 'purchase_failed';

    @ApiProperty()
    data: any;

    @ApiProperty()
    timestamp: Date;
}
