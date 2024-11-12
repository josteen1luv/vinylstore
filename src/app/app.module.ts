import { Module } from '@nestjs/common';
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
import { WebhooksModule } from '../webhooks/webhooks.module';
import { PurchasedVinyl } from '../vinyls/purchased-vinyl.entity';
import { TokenBlacklist } from '../auth/token-blacklist.entity';

const models = [User, Vinyl, Review, SystemLog, PurchasedVinyl, TokenBlacklist];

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
        WebhooksModule,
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
                        models,
                    };
                }
                return {
                    ...configService.get<object>('database'),
                    models,
                };
            },
        }),
    ],
})
export class AppModule {}
