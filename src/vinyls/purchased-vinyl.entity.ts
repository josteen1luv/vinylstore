import {
    Column,
    DataType,
    ForeignKey,
    Model,
    Table,
    BelongsTo,
} from 'sequelize-typescript';
import { User } from '../users/user.entity';
import { Vinyl } from './vinyl.entity';

@Table
export class PurchasedVinyl extends Model<PurchasedVinyl> {
    @Column({
        type: DataType.UUID,
        defaultValue: DataType.UUIDV4,
        primaryKey: true,
    })
    id: string;

    @ForeignKey(() => User)
    @Column({
        type: DataType.UUID,
    })
    userId: string;

    @ForeignKey(() => Vinyl)
    @Column({
        type: DataType.UUID,
    })
    vinylId: string;

    @Column
    name: string;

    @Column({ type: DataType.TEXT })
    description: string;

    @Column
    price: number;

    @Column
    authorName: string;

    @BelongsTo(() => User)
    user: User;

    @BelongsTo(() => Vinyl)
    vinyl: Vinyl;
}
