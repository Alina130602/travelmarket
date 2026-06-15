import { Role } from 'src/generated/enums';

export class ActiveUser {
  userId: string;
  email: string;
  role: Role;
}
