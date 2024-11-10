import {
    Column,
    CreatedAt,
    DataType,
    HasMany,
    Model,
    Table,
    UpdatedAt,
} from 'sequelize-typescript';
import { Review } from '../reviews/review.entity';
import { PurchasedVinyl } from './purchased-vinyl.entity';

@Table
export class Vinyl extends Model<Vinyl> {
    @Column({
        type: DataType.UUID,
        defaultValue: DataType.UUIDV4,
        primaryKey: true,
    })
    id: string;

    @Column
    authorName: string;

    @Column
    name: string;

    @Column({ type: DataType.TEXT })
    description: string;

    @Column
    price: number;

    @CreatedAt
    @Column
    createdAt: Date;

    @UpdatedAt
    @Column
    updatedAt: Date;

    @HasMany(() => Review)
    reviews: Review[];

    @HasMany(() => PurchasedVinyl)
    purchasedVinyls: PurchasedVinyl[];
}
