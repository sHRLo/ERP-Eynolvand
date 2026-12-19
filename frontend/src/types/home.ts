export type ProductTone = "sand" | "wheat" | "clay";

export type ProductShape =
  | "organic"
  | "circle"
  | "square";

export interface Category {
  number: string;
  title: string;
  description: string;
  href: string;
}

export interface Product {
  id: number;
  name: string;
  category: string;
  priceLabel: string;
  toneKey: ProductTone;
  shape: ProductShape;
  href: string;
}

export interface HomeData {
  categories: Category[];
  products: Product[];
}