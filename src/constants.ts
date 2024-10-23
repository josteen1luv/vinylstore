import path from 'path';

export const DEFAULT_PORT = 3000;
export const PORT: number = Number(process.env.PORT) || DEFAULT_PORT;

export const DATA_BACKUP_FILE_PATH = path.join(
    __dirname,
    '../data-backup/data-backup.json'
);

export const TITLE_MIN_LENGTH = 3;
export const DESCRIPTION_MIN_LENGTH = 10;
export const PASSWORD_MIN_LENGTH = 6;
export const FIRSTNAME_MIN_LENGTH = 2;
export const LASTNAME_MIN_LENGTH = 2;

export const BCRYPT_SALT: number = 5;

export const QUERY_USERS_WITH_FIRST_POST = (
    sortBy: string,
    order: 'ASC' | 'DESC'
) => `
    SELECT 
        u.id AS userId,
        p.id AS postId,
        p.title,
        p.description,
        p.createdAt AS postCreatedAt,
        COUNT(l.id) AS likeCount
    FROM 
        users u
    LEFT JOIN 
        posts p ON u.id = p.authorId
    LEFT JOIN 
        likes l ON p.id = l.postId
    WHERE 
        p.id IN (
            SELECT MIN(id)
            FROM posts
            WHERE authorId = u.id
            GROUP BY authorId
        )
    GROUP BY 
        u.id, p.id
    ORDER BY 
        ${sortBy === 'createdAt' ? 'p.createdAt' : `p.${sortBy}`} ${order}
    LIMIT :limit OFFSET :offset;
`;

export const COUNT_QUERY = `
    SELECT COUNT(DISTINCT u.id) AS total 
    FROM users u
    LEFT JOIN posts p ON u.id = p.authorId
    WHERE p.id IN (
        SELECT MIN(id)
        FROM posts
        WHERE authorId = u.id
        GROUP BY authorId
    );
`;
