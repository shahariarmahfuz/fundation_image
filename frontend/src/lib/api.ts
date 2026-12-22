import { getPublicApiBaseUrl, getServerApiBaseUrl } from "@/lib/env";
import { FALLBACK_OVERVIEW } from "@/lib/fallback";
import type {
  ActivityListResponse,
  ActivityRecord,
  ApiErrorPayload,
  FundDetailResponse,
  FundWithStats,
  OverviewResponse,
  TransparencyResponse,
} from "@/types/api";

export class ApiError extends Error {
  status: number;
  code?: string;

  constructor(status: number, message: string, code?: string) {
    super(message);
    this.status = status;
    this.code = code;
  }
}

async function parseErrorResponse(res: Response): Promise<ApiError> {
  try {
    const data = (await res.json()) as Partial<ApiErrorPayload>;
    return new ApiError(
      res.status,
      data.error || "অনুরোধটি সম্পন্ন করা যায়নি। আবার চেষ্টা করুন।",
      data.code,
    );
  } catch {
    return new ApiError(res.status, "সার্ভারের সাথে সংযোগ স্থাপন করা যায়নি।");
  }
}

export async function serverGet<T>(
  path: string,
  revalidate: number | false = 60,
): Promise<T | null> {
  const base = getServerApiBaseUrl();
  try {
    const res = await fetch(`${base}${path}`, {
      next: revalidate === false ? undefined : { revalidate },
      cache: revalidate === false ? "no-store" : "force-cache",
      headers: { Accept: "application/json" },
    });
    if (!res.ok) return null;
    return (await res.json()) as T;
  } catch {
    return null;
  }
}

export async function fetchOverview(): Promise<{
  data: OverviewResponse;
  offline: boolean;
}> {
  const data = await serverGet<OverviewResponse>("/api/overview", 60);
  if (!data) {
    return { data: FALLBACK_OVERVIEW, offline: true };
  }
  return { data, offline: false };
}

export async function fetchFunds(): Promise<FundWithStats[]> {
  return (await serverGet<FundWithStats[]>("/api/funds", 60)) ?? [];
}

export async function fetchFundBySlug(
  slug: string,
): Promise<FundDetailResponse | null> {
  return serverGet<FundDetailResponse>(
    `/api/funds/${encodeURIComponent(slug)}`,
    60,
  );
}

export async function fetchActivities(params?: {
  category?: string;
  limit?: number;
  offset?: number;
}): Promise<ActivityListResponse> {
  const qs = new URLSearchParams();
  if (params?.category) qs.set("category", params.category);
  if (params?.limit) qs.set("limit", String(params.limit));
  if (params?.offset) qs.set("offset", String(params.offset));
  const query = qs.toString();
  const data = await serverGet<ActivityListResponse>(
    `/api/activities${query ? `?${query}` : ""}`,
    60,
  );
  return (
    data ?? {
      items: [],
      total: 0,
      limit: params?.limit ?? 12,
      offset: params?.offset ?? 0,
      categories: [],
    }
  );
}

export async function fetchActivityBySlug(
  slug: string,
): Promise<ActivityRecord | null> {
  return serverGet<ActivityRecord>(
    `/api/activities/${encodeURIComponent(slug)}`,
    60,
  );
}

export async function fetchTransparency(params?: {
  fund?: string;
  category?: string;
  year?: string;
}): Promise<{ data: TransparencyResponse | null; offline: boolean }> {
  const qs = new URLSearchParams();
  if (params?.fund) qs.set("fund", params.fund);
  if (params?.category) qs.set("category", params.category);
  if (params?.year) qs.set("year", params.year);
  const query = qs.toString();
  const data = await serverGet<TransparencyResponse>(
    `/api/transparency${query ? `?${query}` : ""}`,
    false,
  );
  return { data, offline: data === null };
}

export async function clientRequest<T>(
  path: string,
  options: RequestInit = {},
): Promise<T> {
  const base = getPublicApiBaseUrl();
  const headers = new Headers(options.headers);
  if (options.body && !headers.has("Content-Type")) {
    headers.set("Content-Type", "application/json");
  }
  headers.set("Accept", "application/json");

  let res: Response;
  try {
    res = await fetch(`${base}${path}`, {
      ...options,
      headers,
      credentials: "include",
    });
  } catch {
    throw new ApiError(
      0,
      "সার্ভারের সাথে সংযোগ পাওয়া যায়নি। আপনার ইন্টারনেট সংযোগ পরীক্ষা করুন।",
    );
  }

  if (!res.ok) {
    throw await parseErrorResponse(res);
  }

  if (res.status === 204) {
    return undefined as T;
  }

  return (await res.json()) as T;
}
