export interface StaffUser {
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
  is_active: boolean;
  is_staff: boolean;
  last_login_at: string | null;
  created_at: string;
  updated_at: string;
}

export interface StaffUserListResponse {
  items: StaffUser[];
  total: number;
  skip: number;
  limit: number;
  has_more: boolean;
}

export interface StaffUserCreatePayload {
  username: string;
  password: string;
  first_name?: string | null;
  last_name?: string | null;
  email?: string | null;
  mobile?: string | null;
  branch_id?: number | null;
  role_id: number;
  is_active?: boolean;
}

export interface StaffUserUpdatePayload {
  first_name?: string | null;
  last_name?: string | null;
  email?: string | null;
  mobile?: string | null;
  branch_id?: number | null;
  role_id?: number;
  is_active?: boolean;
}

export interface Role {
  role_id: number;
  role_code: string;
  role_name: string;
  description: string | null;
  is_superadmin: boolean;
  is_system: boolean;
  is_active: boolean;
  created_at: string;
}

export interface RoleWithPermissions extends Role {
  permissions: string[];
}

export interface Permission {
  permission_id: number;
  permission_code: string;
  permission_name: string;
  module: string;
  description: string | null;
  created_at: string;
}

export interface PermissionListResponse {
  items: Permission[];
  total: number;
}

export interface StaffUserListFilters {
  search?: string;
  role_id?: number;
  active_only?: boolean;
  skip?: number;
  limit?: number;
}