import type { Metadata } from "next";

import { getEffectiveRole } from "../lib/auth/effective-role.ts";
import { getSessionToken } from "../lib/auth/session-cookie.ts";
import { DASHBOARD_TITLE } from "../lib/auth/types.ts";
import {
  getCoursesStatsData,
  type CoursesStatsData,
  type CoursesStatsQuery,
} from "../lib/dashboard/courses-stats.ts";
import { getPrivateAccount } from "../lib/dashboard/private-account.ts";
import { showsPendingRegistrationsCard } from "../lib/dashboard/role-dashboard.ts";
import { getPendingRegistrationsTotalData } from "../lib/registrations/data.ts";
import { toSidebarAccount } from "../lib/sidebar/account.ts";
import { getCollapsedPreference } from "../lib/sidebar/collapse-cookie.ts";
import CoursesStatsChart from "../ui/dashboard/courses-stats-chart";
import DashboardView from "../ui/dashboard/dashboard-view";
import PrivateShell from "../ui/sidebar/private-shell";

export const metadata: Metadata = {
  title: `${DASHBOARD_TITLE} | EET N° 3100`,
  description:
    "Panel principal de la EET N° 3100 para administradores, administrativos y tutores.",
};

interface DashboardPageProps {
  searchParams: Promise<CoursesStatsQuery>;
}

export default async function DashboardPage({
  searchParams,
}: DashboardPageProps) {
  const resolvedSearchParams = await searchParams;
  const account = await getPrivateAccount();
  const collapsed = await getCollapsedPreference();
  const sidebarAccount = toSidebarAccount(account);
  const role = getEffectiveRole(account) ?? account.claims.role;

  let pendingTotal: number | null = null;
  let coursesStats: CoursesStatsData | null = null;

  if (account.status === "ok" && showsPendingRegistrationsCard(role)) {
    const token = await getSessionToken();

    if (token) {
      [pendingTotal, coursesStats] = await Promise.all([
        getPendingRegistrationsTotalData(token),
        getCoursesStatsData(token, resolvedSearchParams),
      ]);
    }
  }

  return (
    <PrivateShell
      role={role}
      account={sidebarAccount}
      collapsed={collapsed}
    >
      <main className="w-full px-3 pb-16 pt-6 sm:px-6 lg:px-8">
        <section className="w-full rounded-2xl border border-borde-input bg-superficie p-4 shadow-sm sm:p-6 lg:p-8">
          <h1 className="text-2xl font-bold text-texto-principal">
            {DASHBOARD_TITLE}
          </h1>

          <div className="mt-6 space-y-8">
            <DashboardView
              account={account}
              pendingTotal={pendingTotal}
              coursesStats={coursesStats}
            />

            {coursesStats && <CoursesStatsChart stats={coursesStats} />}
          </div>
        </section>
      </main>
    </PrivateShell>
  );
}