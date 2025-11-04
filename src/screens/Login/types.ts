import { User } from "@models/User";

export interface LoginRequestData {
  email: string;
  password: string;
  role: string;
  deviceId: string;
}

export default interface LoginResponse {
  data: User;
}
