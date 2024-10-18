import { UserDto } from './users/dtos/user.dto';

declare global {
    namespace Express {
        interface Request {
            user?: UserDto | null;
        }
    }
}
