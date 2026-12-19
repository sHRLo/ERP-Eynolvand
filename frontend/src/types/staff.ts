export interface StaffLoginPayload {
  username: string;
  password: string;
}

export interface StaffTokenResponse {
  access_token: string;
  refresh_token: string;
  token_type: string;
  expires_in: number;
}

export interface StaffMe {
  user_id: number;
  username: string;
  first_name: string | null;
  last_name: string | null;
  email: string | null;
  mobile: string | null;
  branch_id: number | null;
  role_id: number | null;
  role_code: string | null;
  role_name: string | null;
  is_superadmin: boolean;
  permissions: string[];
}