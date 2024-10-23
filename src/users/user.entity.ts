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
import { Post } from '../posts/post.entity';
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

    @CreatedAt
    @Column
    createdAt: Date;

    @UpdatedAt
    @Column
    updatedAt: Date;

    @HasMany(() => Post)
    posts: Post[];
}
