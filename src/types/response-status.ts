import { RESPONSE_STATUS } from '../constants';

export type ResponseStatus =
    (typeof RESPONSE_STATUS)[keyof typeof RESPONSE_STATUS];
