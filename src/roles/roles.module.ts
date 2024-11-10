import { Module } from '@nestjs/common';
import { RolesGuard } from './roles.guard';

@Module({
    providers: [{ provide: 'ROLES_GUARD', useValue: RolesGuard }],
    exports: ['ROLES_GUARD'],
})
export class RolesModule {}
