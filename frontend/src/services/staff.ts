import { apiFetch } from "../lib/api";
import type {
  StaffLoginPayload,
  StaffMe,
  StaffTokenResponse,
} from "../types/staff";

export async function staffLogin(
  payload: StaffLoginPayload,
): Promise<StaffTokenResponse> {
  return apiFetch<StaffTokenResponse>("/staff/auth/login", {
    method: "POST",
    body: JSON.stringify(payload),
    skipAuth: true,
  });
}

export async function staffMe(): Promise<StaffMe> {
  return apiFetch<StaffMe>("/staff/auth/me");
}

export async function staffRefresh(
  refreshToken: string,
): Promise<StaffTokenResponse> {
  return apiFetch<StaffTokenResponse>("/staff/auth/refresh", {
    method: "POST",
    body: JSON.stringify({
      refresh_token: refreshToken,
    }),
    skipAuth: true,
  });
}

export async function staffLogout(
  refreshToken: string,
): Promise<void> {
  await apiFetch<void>("/staff/auth/logout", {
    method: "POST",
    body: JSON.stringify({
      refresh_token: refreshToken,
    }),
    skipAuth: true,
  });
}