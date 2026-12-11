import { isRecord } from "./auth.ts";
import { getApiBaseUrl } from "./config.ts";

export const DASHBOARD_COURSES_STATS_ENDPOINT_PATH =
  "/api/dashboard/courses-stats";
export const DASHBOARD_REQUEST_TIMEOUT_MS = 10_000;

export interface CourseChartItem {
  name: string;
  studyYear: number;
  division: string;
  total_courses: number;
  total_capacity: number;
  enrolled_students: number;
  available_places: number;
}

export interface CoursesStatsData {
  summary: {
    total_courses: number;
    total_capacity: number;
    enrolled_students: number;
    available_places: number;
  };
  chartData: CourseChartItem[];
  filters: {
    year: number;
    cycle: string | null;
    speciality: string | null;
    shift: string | null;
    studyYear: number | null;
    status: string;
  };
  options: {
    years: number[];
    cycles: { value: string; label: string }[];
    specialities: { value: string; label: string }[];
    shifts: { value: string; label: string }[];
    studyYears: number[];
  };
}

export interface CoursesStatsQuery {
  year?: string;
  cycle?: string;
  speciality?: string;
  shift?: string;
  studyYear?: string;
  status?: string;
}

export async function getCoursesStats(
  token: string,
  query: CoursesStatsQuery = {},
  baseUrl?: string,
): Promise<CoursesStatsData | null> {
  let apiBase: string;

  try {
    apiBase = getApiBaseUrl(baseUrl);
  } catch (error) {
    const detail = error instanceof Error ? error.message : String(error);
    console.error(`[dashboard] ${detail}`);
    return null;
  }

  const params = new URLSearchParams();

  if (query.year) params.set("year", query.year);
  if (query.cycle) params.set("cycle", query.cycle);
  if (query.speciality) params.set("speciality", query.speciality);
  if (query.shift) params.set("shift", query.shift);
  if (query.studyYear) params.set("studyYear", query.studyYear);
  if (query.status) params.set("status", query.status);

  const qs = params.toString();
  const url = `${apiBase}${DASHBOARD_COURSES_STATS_ENDPOINT_PATH}${qs ? `?${qs}` : ""}`;

  try {
    const response = await fetch(url, {
      method: "GET",
      headers: {
        Accept: "application/json",
        Authorization: `Bearer ${token}`,
      },
      credentials: "omit",
      cache: "no-store",
      redirect: "manual",
      signal: AbortSignal.timeout(DASHBOARD_REQUEST_TIMEOUT_MS),
    });

    if (!response.ok) {
      return null;
    }

    const body: unknown = await response.json();

    if (!isRecord(body) || !isRecord(body.data)) {
      return null;
    }

    return body.data as unknown as CoursesStatsData;
  } catch {
    return null;
  }
}