import { apiFetch } from "../lib/api";
import type {
  GetProductsParams,
  Product,
  ProductCreatePayload,
  ProductGroup,
  ProductsResponse,
  ProductUpdatePayload,
  Unit,
} from "../types/product";

export async function getProducts(
  params: GetProductsParams = {},
): Promise<ProductsResponse> {
  const searchParams = new URLSearchParams();

  if (params.search?.trim()) {
    searchParams.set("search", params.search.trim());
  }
  if (params.product_group_id !== undefined) {
    searchParams.set(
      "product_group_id",
      String(params.product_group_id),
    );
  }
  if (params.product_type) {
    searchParams.set("product_type", params.product_type);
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

  return apiFetch<ProductsResponse>(
    query ? `/products?${query}` : "/products",
  );
}

export async function getProductDetail(
  productId: number,
): Promise<Product> {
  return apiFetch<Product>(`/products/${productId}`);
}

export async function createProduct(
  payload: ProductCreatePayload,
): Promise<Product> {
  return apiFetch<Product>("/products", {
    method: "POST",
    body: JSON.stringify(payload),
  });
}

export async function updateProduct(
  productId: number,
  payload: ProductUpdatePayload,
): Promise<Product> {
  return apiFetch<Product>(`/products/${productId}`, {
    method: "PATCH",
    body: JSON.stringify(payload),
  });
}

export async function activateProduct(
  productId: number,
): Promise<Product> {
  return apiFetch<Product>(`/products/${productId}/activate`, {
    method: "PATCH",
  });
}

export async function deactivateProduct(
  productId: number,
): Promise<Product> {
  return apiFetch<Product>(`/products/${productId}/deactivate`, {
    method: "PATCH",
  });
}

export async function getProductGroups(): Promise<ProductGroup[]> {
  return apiFetch<ProductGroup[]>("/product-groups");
}

export async function getUnits(): Promise<Unit[]> {
  return apiFetch<Unit[]>("/units");
}