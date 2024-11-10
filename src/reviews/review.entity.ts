import {
    Table,
    Column,
    Model,
    DataType,
    ForeignKey,
    BelongsTo,
    PrimaryKey,
} from 'sequelize-typescript';
import { Vinyl } from '../vinyls/vinyl.entity';
import { User } from '../users/user.entity';

@Table
export class Review extends Model {
    @PrimaryKey
    @Column({ type: DataType.UUID, defaultValue: DataType.UUIDV4 })
    id: string;

    @Column({ type: DataType.TEXT })
    content: string;

    @Column({ allowNull: false })
    rating: number;

    @ForeignKey(() => Vinyl)
    @Column({ type: DataType.UUID, allowNull: false })
    vinylId: string;

    @BelongsTo(() => Vinyl)
    vinyl: Vinyl;

    @ForeignKey(() => User)
    @Column({ type: DataType.UUID, allowNull: false })
    userId: string;

    @BelongsTo(() => User)
    user: User;
}
