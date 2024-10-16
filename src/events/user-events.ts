import { EventEmitter } from 'events';

class UserEvents extends EventEmitter {}

const userEvents = new UserEvents();

export default userEvents;
