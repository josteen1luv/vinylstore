import {
    ValidatorConstraint,
    ValidatorConstraintInterface,
} from 'class-validator';
import { DAYS_IN_MONTH } from '../../constants';

@ValidatorConstraint({ name: 'isValidDate', async: false })
export class IsValidDateConstraint implements ValidatorConstraintInterface {
    validate(dateString: string) {
        const [day, month, year] = dateString.split('/').map(Number);

        if (month < 1 || month > 12 || day < 1 || day > 31) {
            return false;
        }

        const daysInMonth = DAYS_IN_MONTH(year);

        const providedDate = new Date(year, month - 1, day);
        const currentDate = new Date();
        currentDate.setHours(0, 0, 0, 0);

        if (providedDate > currentDate) {
            return false;
        }

        return day <= daysInMonth[month - 1];
    }

    defaultMessage() {
        return 'Invalid date format or invalid day for the given month.';
    }
}
