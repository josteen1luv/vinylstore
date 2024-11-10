import {
    Column,
    IsEmail,
    DataType,
    Table,
    Unique,
    CreatedAt,
    UpdatedAt,
    HasMany,
    Model,
} from 'sequelize-typescript';
import { UserRole } from '../roles/roles.type';
import { Review } from '../reviews/review.entity';
import { PurchasedVinyl } from '../vinyls/purchased-vinyl.entity';

@Table
export class User extends Model<User> {
    @Column({
        type: DataType.UUID,
        defaultValue: DataType.UUIDV4,
        primaryKey: true,
    })
    id: string;

    @Unique
    @IsEmail
    @Column
    email: string;

    @Column
    password: string;

    @Column
    firstName: string;

    @Column
    lastName: string;

    @Column({ allowNull: true })
    birthdate: string;

    // TODO store in db link to the image
    @Column({ type: DataType.STRING, allowNull: true })
    avatarUrl: string; // URL to the avatar image

    @Column({
        type: DataType.STRING,
        defaultValue: 'user',
    })
    role: UserRole;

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
