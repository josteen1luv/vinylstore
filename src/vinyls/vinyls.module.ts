import { Module } from '@nestjs/common';

import { AuthModule } from '../auth/auth.module';
import { SequelizeModule } from '@nestjs/sequelize';
import { User } from '../users/user.entity';
import { VinylsService } from './vinyls.service';
import { Vinyl } from './vinyl.entity';
import { Review } from '../reviews/review.entity';
import { VinylsController } from './vinyls.controller';
import { AdminVinylsController } from './admin-vinyl.controller';
import { SystemLog } from '../logs/log.entity';
import { PurchasedVinyl } from './purchased-vinyl.entity';
import { EmailService } from './vinyls-email.service';

@Module({
    imports: [
        AuthModule,
        SequelizeModule.forFeature([
            User,
            Vinyl,
            Review,
            SystemLog,
            PurchasedVinyl,
        ]),
    ],
    controllers: [VinylsController, AdminVinylsController],
    providers: [
        { provide: 'VINYLS_SERVICE', useClass: VinylsService },
        { provide: 'EMAIL_SERVICE', useClass: EmailService },
    ],
    exports: [{ provide: 'VINYLS_SERVICE', useClass: VinylsService }],
})
export class VinylsModule {}
