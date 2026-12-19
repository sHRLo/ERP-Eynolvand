import type { Category, Product } from "../types/home";

export const categories: Category[] = [
  {
    number: "01",
    title: "نان‌های روزانه",
    description: "سنگک، بربری و لواش تازه هر صبح",
    href: "#products",
  },
  {
    number: "02",
    title: "نان‌های ویژه",
    description: "شیرمال، بگت و نان‌های خوش‌عطر",
    href: "#products",
  },
  {
    number: "03",
    title: "نان سبوس و سالم",
    description: "جو، چاودار و ترکیبات سالم",
    href: "#products",
  },
  {
    number: "04",
    title: "نان‌های فست‌فود",
    description: "برگر، ساندویچ و پیتا",
    href: "#products",
  },
  {
    number: "05",
    title: "شیرینی نانوایی",
    description: "کروسان، کلوچه و نان شیرینی",
    href: "#products",
  },
  {
    number: "06",
    title: "تأمین کافه و رستوران",
    description: "سفارش منظم برای کسب‌وکارها",
    href: "#wholesale",
  },
];

export const products: Product[] = [
  {
    id: 1,
    name: "شیرمال گیس‌باف",
    category: "نان ویژه",
    priceLabel: "از ۴۵ هزار تومان",
    toneKey: "sand",
    shape: "organic",
    href: "#products",
  },
  {
    id: 2,
    name: "نان جو و سبوس",
    category: "نان سالم",
    priceLabel: "از ۳۸ هزار تومان",
    toneKey: "wheat",
    shape: "circle",
    href: "#products",
  },
  {
    id: 3,
    name: "بگت کرامبل",
    category: "نان مخصوص",
    priceLabel: "از ۶۵ هزار تومان",
    toneKey: "clay",
    shape: "square",
    href: "#products",
  },
];

export async function getHomeData(): Promise<{
  categories: Category[];
  products: Product[];
}> {
  return {
    categories,
    products,
  };
}