import { createParamDecorator, ExecutionContext } from '@nestjs/common';

export const PaginationQuery = createParamDecorator(
    (data: unknown, ctx: ExecutionContext) => {
        const request = ctx.switchToHttp().getRequest();

        const page = Number(request.query.page) || 1;
        const limit = Number(request.query.limit) || 5;
        const sortBy = request.query.sortBy
            ? String(request.query.sortBy)
            : 'createdAt';
        const order =
            request.query.order === 'ASC' || request.query.order === 'DESC'
                ? request.query.order
                : 'DESC';

        return { page, limit, sortBy, order };
    }
);
