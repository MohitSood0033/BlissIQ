import { User } from "@models/User";

export interface EditProfileRequestData {
  firstName: string;
  lastName: string;
  email: string;
  mobile: string;
}

export default interface EditProfileResponse {
  data: User;
}
