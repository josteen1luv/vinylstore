import { Module } from '@nestjs/common';
import { WebhooksController } from './webhooks.controller';
import { VinylsModule } from '../vinyls/vinyls.module';

@Module({
    imports: [VinylsModule],
    controllers: [WebhooksController],
})
export class WebhooksModule {}
