import { applyDecorators } from '@nestjs/common';
import { ApiQuery } from '@nestjs/swagger';

export function ApiPaginationQuery(sortBy?: string[]) {
    return applyDecorators(
        ApiQuery({
            name: 'page',
            required: false,
            type: Number,
            description: 'Page number (default: 1)',
            example: 1,
        }),
        ApiQuery({
            name: 'limit',
            required: false,
            type: Number,
            description: 'Number of items per page (default: 5)',
            example: 5,
        }),
        ApiQuery({
            name: 'sortBy',
            required: false,
            type: String,
            enum: sortBy,
            description: 'Field to sort by (default: createdAt)',
            example: 'createdAt',
        }),
        ApiQuery({
            name: 'order',
            required: false,
            type: String,
            enum: ['ASC', 'DESC'],
            description: 'Sort order (default: DESC)',
            example: 'DESC',
        })
    );
}
