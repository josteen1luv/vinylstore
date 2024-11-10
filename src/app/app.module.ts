import { Module } from '@nestjs/common';
import { EventEmitterModule } from '@nestjs/event-emitter';

import { UsersModule } from '../users/users.module';
import { SequelizeModule } from '@nestjs/sequelize';
import config from '../config';
import { User } from '../users/user.entity';
import { ConfigModule, ConfigService } from '@nestjs/config';
import { Vinyl } from '../vinyls/vinyl.entity';
import { Review } from '../reviews/review.entity';
import { VinylsModule } from '../vinyls/vinyls.module';
import { AuthModule } from '../auth/auth.module';
import { RolesModule } from '../roles/roles.module';
import { ReviewsModule } from '../reviews/reviews.module';
import { SystemLog } from '../logs/log.entity';
import { LogsModule } from '../logs/logs.module';
import { PaymentsModule } from '../payments/payments.module';
import { PurchasedVinyl } from '../vinyls/purchased-vinyl.entity';

@Module({
    imports: [
        ConfigModule.forRoot({
            load: [config],
            isGlobal: true,
        }),
        UsersModule,
        VinylsModule,
        AuthModule,
        RolesModule,
        ReviewsModule,
        LogsModule,
        PaymentsModule,
        EventEmitterModule.forRoot(),
        SequelizeModule.forRootAsync({
            imports: [ConfigModule],
            inject: [ConfigService],
            useFactory: (configService: ConfigService) => {
                const isTest = configService.get<string>('NODE_ENV') === 'test';
                if (isTest) {
                    return {
                        dialect: 'sqlite',
                        database: ':memory:',
                        autoLoadModels: true,
                        synchronize: true,
                        logging: false,
                        models: [
                            User,
                            Vinyl,
                            Review,
                            SystemLog,
                            PurchasedVinyl,
                        ],
                    };
                }
                return {
                    ...configService.get<object>('database'),
                    models: [User, Vinyl, Review, SystemLog, PurchasedVinyl],
                };
            },
        }),
    ],
})
export class AppModule {}
