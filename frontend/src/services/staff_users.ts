import { apiFetch } from "../lib/api";
import type {
  PermissionListResponse,
  Role,
  RoleWithPermissions,
  StaffUser,
  StaffUserCreatePayload,
  StaffUserListFilters,
  StaffUserListResponse,
  StaffUserUpdatePayload,
} from "../types/staff_user";

export async function getStaffUsers(
  params: StaffUserListFilters = {},
): Promise<StaffUserListResponse> {
  const sp = new URLSearchParams();
  if (params.search?.trim()) sp.set("search", params.search.trim());
  if (params.role_id !== undefined)
    sp.set("role_id", String(params.role_id));
  if (params.active_only !== undefined)
    sp.set("active_only", String(params.active_only));
  if (params.skip !== undefined) sp.set("skip", String(params.skip));
  if (params.limit !== undefined) sp.set("limit", String(params.limit));
  const q = sp.toString();
  return apiFetch<StaffUserListResponse>(
    q ? `/staff/users?${q}` : "/staff/users",
  );
}

export async function getStaffUser(
  userId: number,
): Promise<StaffUser> {
  return apiFetch<StaffUser>(`/staff/users/${userId}`);
}

export async function createStaffUser(
  payload: StaffUserCreatePayload,
): Promise<StaffUser> {
  return apiFetch<StaffUser>("/staff/users", {
    method: "POST",
    body: JSON.stringify(payload),
  });
}

export async function updateStaffUser(
  userId: number,
  payload: StaffUserUpdatePayload,
): Promise<StaffUser> {
  return apiFetch<StaffUser>(`/staff/users/${userId}`, {
    method: "PATCH",
    body: JSON.stringify(payload),
  });
}

export async function activateStaffUser(
  userId: number,
): Promise<StaffUser> {
  return apiFetch<StaffUser>(
    `/staff/users/${userId}/activate`,
    { method: "PATCH" },
  );
}

export async function deactivateStaffUser(
  userId: number,
): Promise<StaffUser> {
  return apiFetch<StaffUser>(
    `/staff/users/${userId}/deactivate`,
    { method: "PATCH" },
  );
}

export async function changeStaffPassword(
  userId: number,
  newPassword: string,
): Promise<void> {
  await apiFetch<void>(`/staff/users/${userId}/password`, {
    method: "PATCH",
    body: JSON.stringify({ new_password: newPassword }),
  });
}

export async function getRoles(): Promise<Role[]> {
  return apiFetch<Role[]>("/staff/roles");
}

export async function getRole(
  roleId: number,
): Promise<RoleWithPermissions> {
  return apiFetch<RoleWithPermissions>(`/staff/roles/${roleId}`);
}

export async function getPermissions(): Promise<PermissionListResponse> {
  return apiFetch<PermissionListResponse>("/staff/permissions");
}