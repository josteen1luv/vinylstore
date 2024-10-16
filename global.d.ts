// declare module '*.json' {
//     const value: any;
//     export default value;
// }

import { UserDTO } from './src/types/entities/user';

declare global {
    namespace Express {
        interface Request {
            user?: UserDTO | null;
        }
    }
}
