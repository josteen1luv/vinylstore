import { Module } from '@nestjs/common';
import { LogsController } from './logs.controller';
import { LogsService } from './logs.service';
import { SequelizeModule } from '@nestjs/sequelize';
import { SystemLog } from './log.entity';
import { AuthModule } from '../auth/auth.module';
import { RolesModule } from '../roles/roles.module';

@Module({
    imports: [AuthModule, RolesModule, SequelizeModule.forFeature([SystemLog])],
    controllers: [LogsController],
    providers: [{ provide: 'LOGS_SERVICE', useClass: LogsService }],
})
export class LogsModule {}
