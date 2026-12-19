import { apiFetch } from "../lib/api";
import type {
  Customer,
  CustomerAccount,
  CustomerAccountUpdatePayload,
  CustomerAddress,
  CustomerContact,
  CustomerCreatePayload,
  CustomerDetail,
  CustomersResponse,
  CustomerType,
  CustomerUpdatePayload,
  GetCustomersParams,
} from "../types/customer";

interface CustomerApiItem {
  customer_id: number;
  customer_name: string;
  mobile: string | null;
  phone?: string | null;
  email?: string | null;
  national_id?: string | null;
  address?: string | null;
  customer_type_id?: number | null;
  referrer_customer_id?: number | null;
  referrer_customer_name?: string | null;
  referral_source?: string | null;
  is_active: boolean;
  description?: string | null;
  customer_type_name?: string | null;
  created_at?: string | null;
  updated_at?: string | null;
}

interface CustomerApiResponse {
  items: CustomerApiItem[];
  total: number;
  skip: number;
  limit: number;
  has_more: boolean;
}

export async function getCustomers(
  params: GetCustomersParams = {},
): Promise<CustomersResponse> {
  const searchParams = new URLSearchParams();

  if (params.search?.trim()) {
    searchParams.set("search", params.search.trim());
  }
  if (params.customer_type_id !== undefined) {
    searchParams.set(
      "customer_type_id",
      String(params.customer_type_id),
    );
  }
  if (params.active_only !== undefined) {
    searchParams.set("active_only", String(params.active_only));
  }
  if (params.skip !== undefined) {
    searchParams.set("skip", String(params.skip));
  }
  if (params.limit !== undefined) {
    searchParams.set("limit", String(params.limit));
  }

  const query = searchParams.toString();

  const response = await apiFetch<CustomerApiResponse>(
    query ? `/customers?${query}` : "/customers",
  );

  const items: Customer[] = response.items.map((item) => ({
    customer_id: item.customer_id,
    customer_name: item.customer_name,
    mobile: item.mobile,
    phone: item.phone ?? null,
    email: item.email ?? null,
    national_id: item.national_id ?? null,
    address: item.address ?? null,
    customer_type_id: item.customer_type_id ?? null,
    customer_type_name: item.customer_type_name ?? null,
    referrer_customer_id: item.referrer_customer_id ?? null,
    referrer_customer_name: item.referrer_customer_name ?? null,
    referral_source: item.referral_source ?? null,
    is_active: item.is_active,
    description: item.description ?? null,
    created_at: item.created_at ?? "",
    updated_at: item.updated_at ?? "",
  }));

  return {
    items,
    total: response.total,
    skip: response.skip,
    limit: response.limit,
    has_more: response.has_more,
  };
}

export async function getCustomerDetail(
  customerId: number,
): Promise<CustomerDetail> {
  return apiFetch<CustomerDetail>(`/customers/${customerId}`);
}

export async function createCustomer(
  payload: CustomerCreatePayload,
): Promise<CustomerDetail> {
  return apiFetch<CustomerDetail>("/customers", {
    method: "POST",
    body: JSON.stringify(payload),
  });
}

export async function updateCustomer(
  customerId: number,
  payload: CustomerUpdatePayload,
): Promise<CustomerDetail> {
  return apiFetch<CustomerDetail>(`/customers/${customerId}`, {
    method: "PATCH",
    body: JSON.stringify(payload),
  });
}

export async function activateCustomer(
  customerId: number,
): Promise<CustomerDetail> {
  return apiFetch<CustomerDetail>(`/customers/${customerId}/activate`, {
    method: "PATCH",
  });
}

export async function deactivateCustomer(
  customerId: number,
): Promise<CustomerDetail> {
  return apiFetch<CustomerDetail>(`/customers/${customerId}/deactivate`, {
    method: "PATCH",
  });
}

export async function getCustomerTypes(): Promise<CustomerType[]> {
  return apiFetch<CustomerType[]>("/customer-types");
}

// --- LOYALTY & REFERRALS ---
export async function getCustomerLoyalty(customerId: number) {
  return apiFetch<unknown>(`/customers/${customerId}/loyalty`);
}

export async function getCustomerReferrals(customerId: number) {
  return apiFetch<unknown[]>(`/customers/${customerId}/referrals`);
}

// --- CUSTOMER ACCOUNT ---
export async function getCustomerAccount(
  customerId: number,
): Promise<CustomerAccount> {
  return apiFetch<CustomerAccount>(`/customers/${customerId}/account`);
}

export async function updateCustomerAccount(
  customerId: number,
  payload: CustomerAccountUpdatePayload,
): Promise<CustomerAccount> {
  return apiFetch<CustomerAccount>(`/customers/${customerId}/account`, {
    method: "PATCH",
    body: JSON.stringify(payload),
  });
}

export async function getCustomerAddresses(customerId: number) {
  return apiFetch<CustomerAddress[]>(`/customers/${customerId}/addresses`);
}

export async function addCustomerAddress(
  customerId: number,
  payload: {
    address_title?: string;
    province?: string;
    city?: string;
    postal_code?: string;
    address: string;
    is_default?: boolean;
  },
) {
  return apiFetch<{ address_id: number }>(
    `/customers/${customerId}/addresses`,
    { method: "POST", body: JSON.stringify(payload) },
  );
}

export async function deleteCustomerAddress(
  customerId: number,
  addressId: number,
) {
  await apiFetch<void>(
    `/customers/${customerId}/addresses/${addressId}`,
    { method: "DELETE" },
  );
}

export async function getCustomerContacts(customerId: number) {
  return apiFetch<CustomerContact[]>(`/customers/${customerId}/contacts`);
}

export async function addCustomerContact(
  customerId: number,
  payload: {
    contact_name: string;
    position?: string;
    mobile?: string;
    phone?: string;
    email?: string;
    is_primary?: boolean;
  },
) {
  return apiFetch<{ contact_id: number }>(
    `/customers/${customerId}/contacts`,
    { method: "POST", body: JSON.stringify(payload) },
  );
}

export async function deleteCustomerContact(
  customerId: number,
  contactId: number,
) {
  await apiFetch<void>(
    `/customers/${customerId}/contacts/${contactId}`,
    { method: "DELETE" },
  );
}