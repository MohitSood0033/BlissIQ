import { jwtDecode } from "jwt-decode";

// Define the JWT payload type
interface JwtPayload {
  id: number;
  user_id: number;
  sap_id: string;
  email: string;
  role: string;
  first_name: string;
  middle_name?: string;
  last_name: string;
  contact_number: number;
  alternative_number: number;
  address: string;
  city: string;
  state: string;
  zip_code: number;
  org_id: number;
  mentor_id: number;
  gender: string;
  birthdate: string;
  father_name: string;
  created_at: string;
  last_updated_at: string;
  organization_name: string;
  iat: number; // Issued at timestamp
}

// Function to decode the JWT token
const decodeToken = (token: string): JwtPayload | null => {
  try {
    const decoded: JwtPayload = jwtDecode(token);
    console.log("✅ Decoded Token:", decoded);
    return decoded;
  } catch (error) {
    console.error("❌ Error decoding token:", error);
    return null;
  }
};

// Export the function
export { decodeToken };
