import { User, UserDTO } from '../types/entities/user';

const createUserDto = (user: User): UserDTO => {
    return {
        id: user.id,
        firstName: user.firstName,
        lastName: user.lastName,
        email: user.email,
    };
};
export default createUserDto;
