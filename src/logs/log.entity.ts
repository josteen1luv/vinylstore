import {
    Column,
    DataType,
    Model,
    Table,
    ForeignKey,
    PrimaryKey,
} from 'sequelize-typescript';
import { User } from '../users/user.entity';

@Table
export class SystemLog extends Model {
    @PrimaryKey
    @Column({ type: DataType.UUID, defaultValue: DataType.UUIDV4 })
    id: string;

    @ForeignKey(() => User)
    @Column(DataType.STRING)
    userId: string;

    @Column(DataType.STRING)
    entity: 'User' | 'Review' | 'Vinyl' | 'PurchasedVinyl';

    @Column(DataType.STRING)
    action: 'create' | 'update' | 'delete' | 'purchase' | 'purchase_failed';

    @Column(DataType.JSON)
    data: any;

    @Column(DataType.DATE)
    timestamp: Date;
}
