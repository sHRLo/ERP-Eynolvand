import { apiFetch } from "../lib/api";
import type {
  Recipe,
  RecipeCostCalculation,
  RecipeCreatePayload,
  RecipeListFilters,
  RecipeListResponse,
  RecipeUpdatePayload,
} from "../types/recipe";

export async function getRecipes(
  params: RecipeListFilters = {},
): Promise<RecipeListResponse> {
  const searchParams = new URLSearchParams();

  if (params.search?.trim()) {
    searchParams.set("search", params.search.trim());
  }
  if (params.status) {
    searchParams.set("status", params.status);
  }
  if (params.skip !== undefined) {
    searchParams.set("skip", String(params.skip));
  }
  if (params.limit !== undefined) {
    searchParams.set("limit", String(params.limit));
  }

  const query = searchParams.toString();

  return apiFetch<RecipeListResponse>(
    query ? `/recipes?${query}` : "/recipes",
  );
}

export async function getRecipeDetail(
  recipeId: number,
): Promise<Recipe> {
  return apiFetch<Recipe>(`/recipes/${recipeId}`);
}

export async function getRecipeCost(
  recipeId: number,
): Promise<RecipeCostCalculation> {
  return apiFetch<RecipeCostCalculation>(
    `/recipes/${recipeId}/cost`,
  );
}

export async function getRecipeCostByProduct(
  productId: number,
): Promise<RecipeCostCalculation> {
  return apiFetch<RecipeCostCalculation>(
    `/recipes/by-product/${productId}/cost`,
  );
}

export async function createRecipe(
  payload: RecipeCreatePayload,
): Promise<Recipe> {
  return apiFetch<Recipe>("/recipes", {
    method: "POST",
    body: JSON.stringify(payload),
  });
}

export async function updateRecipe(
  recipeId: number,
  payload: RecipeUpdatePayload,
): Promise<Recipe> {
  return apiFetch<Recipe>(`/recipes/${recipeId}`, {
    method: "PATCH",
    body: JSON.stringify(payload),
  });
}

export async function deleteRecipe(recipeId: number): Promise<void> {
  await apiFetch<void>(`/recipes/${recipeId}`, {
    method: "DELETE",
  });
}