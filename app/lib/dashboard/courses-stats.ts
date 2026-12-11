import { cache } from "react";

import {
  getCoursesStats,
  type CoursesStatsData,
  type CoursesStatsQuery,
} from "../api/dashboard.ts";

export type {
  CourseChartItem,
  CoursesStatsData,
  CoursesStatsQuery,
} from "../api/dashboard.ts";

/** Carga memoizada por render de las estadísticas y capacidad de cursos. */
export const getCoursesStatsData = cache(
  async (
    token: string,
    query: CoursesStatsQuery = {},
  ): Promise<CoursesStatsData | null> => getCoursesStats(token, query),
);