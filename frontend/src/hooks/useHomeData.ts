"use client";

import { useEffect, useState } from "react";
import { getHomeData } from "../data/home";
import type { HomeData } from "../types/home";

interface UseHomeDataResult {
  data: HomeData | null;
  loading: boolean;
  error: string | null;
}

export default function useHomeData(): UseHomeDataResult {
  const [data, setData] = useState<HomeData | null>(null);
  const [loading, setLoading] = useState(true);
  const [error, setError] = useState<string | null>(null);

  useEffect(() => {
    let active = true;

    const loadHomeData = async () => {
      try {
        setLoading(true);
        setError(null);

        const result = await getHomeData();

        if (!active) {
          return;
        }

        setData(result);
      } catch {
        if (!active) {
          return;
        }

        setError("دریافت اطلاعات صفحه اصلی با مشکل مواجه شد.");
      } finally {
        if (active) {
          setLoading(false);
        }
      }
    };

    void loadHomeData();

    return () => {
      active = false;
    };
  }, []);

  return {
    data,
    loading,
    error,
  };
}