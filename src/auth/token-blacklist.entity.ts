import { Column, Model, Table } from 'sequelize-typescript';

@Table({ tableName: 'token_blacklist', timestamps: false })
export class TokenBlacklist extends Model {
    @Column({ primaryKey: true })
    token: string;

    @Column
    expiresAt: Date;
}
