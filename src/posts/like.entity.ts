import { User } from '../users/user.entity';
import { Post } from './post.entity';
import {
    DataType,
    ForeignKey,
    Table,
    Column,
    BelongsTo,
    Model,
    CreatedAt,
} from 'sequelize-typescript';

@Table({ updatedAt: false })
export class Like extends Model<Like> {
    @Column({
        type: DataType.UUID,
        defaultValue: DataType.UUIDV4,
        primaryKey: true,
    })
    id: string;

    @ForeignKey(() => Post)
    @Column({
        type: DataType.UUID,
        field: 'postId',
    })
    postId: string;

    @ForeignKey(() => User)
    @Column({
        type: DataType.UUID,
        field: 'userId',
    })
    userId: string;

    @CreatedAt
    @Column
    createdAt: Date;

    @BelongsTo(() => User)
    user: User;

    @BelongsTo(() => Post)
    post: Post;
}
