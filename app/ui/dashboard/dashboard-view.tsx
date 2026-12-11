import {
  BookOpen,
  CheckCircle2,
  Mail,
  ShieldCheck,
  Users,
} from "lucide-react";
import {
  ACCESS_DENIED_MESSAGE,
  ROLE_LABELS,
  ROLE_SUBTITLES,
  WAVE_EMOJI,
} from "../../lib/auth/types.ts";
import type { CoursesStatsData } from "../../lib/dashboard/courses-stats.ts";
import type { PrivateAccountState } from "../../lib/dashboard/private-account-state.ts";
import {
  showsPendingRegistrationsCard,
  showsTutorEmptyState,
  tutorGreeting,
} from "../../lib/dashboard/role-dashboard.ts";
import EmptyStudentsState from "./empty-students";
import PendingRegistrationsCard from "./pending-registrations-card";
import RetryButton from "./retry-button";

interface DashboardViewProps {
  account: PrivateAccountState;
  pendingTotal: number | null;
  coursesStats?: CoursesStatsData | null;
}

/** Contenido del dashboard según el estado de la cuenta. */
export default function DashboardView({
  account,
  pendingTotal,
  coursesStats,
}: DashboardViewProps) {
  if (account.status === "forbidden") {
    return (
      <p role="alert" className="text-base text-texto-principal">
        {ACCESS_DENIED_MESSAGE}
      </p>
    );
  }

  if (account.status === "error") {
    return (
      <div className="space-y-4">
        <p role="alert" className="text-base text-texto-principal">
          {account.message}
        </p>
        <RetryButton />
      </div>
    );
  }

  const user = account.user;
  const isTutor = showsTutorEmptyState(user.role);

  return (
    <div className="space-y-6">
      {/* Cartel azul de bienvenida */}
      <div className="rounded-2xl bg-gradient-to-r from-[#1D4ED8] to-[#2563EB] p-6 text-white shadow-sm sm:p-7">
        <div className="flex flex-col justify-between gap-4 sm:flex-row sm:items-center">
          <div>
            <h2 className="text-2xl font-bold tracking-tight sm:text-3xl">
              {isTutor ? tutorGreeting(user.name) : `Hola, ${user.name}`}{" "}
              <span aria-hidden="true">{WAVE_EMOJI}</span>
            </h2>
            <p className="mt-1.5 text-sm text-blue-100 sm:text-base">
              {ROLE_SUBTITLES[user.role]}
            </p>
          </div>

          <div className="flex flex-col gap-1.5 rounded-xl bg-white/15 px-4 py-2.5 text-xs backdrop-blur-xs">
            <span className="flex items-center gap-1.5 font-semibold">
              <ShieldCheck className="h-4 w-4 text-blue-200" />
              {ROLE_LABELS[user.role]}
            </span>
            <span className="flex items-center gap-1.5 break-all text-blue-100">
              <Mail className="h-3.5 w-3.5 shrink-0 text-blue-200" />
              {user.email}
            </span>
          </div>
        </div>
      </div>

      {isTutor ? (
        <EmptyStudentsState />
      ) : (
        <div className="grid grid-cols-1 gap-4 sm:grid-cols-2 lg:grid-cols-4">
          {/* Indicador existente de solicitudes pendientes */}
          {showsPendingRegistrationsCard(user.role) &&
          pendingTotal !== null ? (
            <PendingRegistrationsCard total={pendingTotal} />
          ) : null}

          {/* Indicadores resumen de cursos */}
          {coursesStats ? (
            <>
              <div className="rounded-2xl border border-borde-input bg-superficie p-4 shadow-xs">
                <div className="flex items-center justify-between text-xs font-medium text-texto-principal/70">
                  <span>Cursos activos ({coursesStats.filters.year})</span>
                  <BookOpen className="h-4 w-4 text-[#2563EB]" />
                </div>
                <p className="mt-2 text-2xl font-bold text-texto-principal">
                  {coursesStats.summary.total_courses}
                </p>
              </div>

              <div className="rounded-2xl border border-borde-input bg-superficie p-4 shadow-xs">
                <div className="flex items-center justify-between text-xs font-medium text-texto-principal/70">
                  <span>Alumnos inscriptos</span>
                  <Users className="h-4 w-4 text-amber-600" />
                </div>
                <p className="mt-2 text-2xl font-bold text-texto-principal">
                  {coursesStats.summary.enrolled_students}{" "}
                  <span className="text-sm font-normal text-texto-principal/60">
                    / {coursesStats.summary.total_capacity}
                  </span>
                </p>
              </div>

              <div className="rounded-2xl border border-borde-input bg-superficie p-4 shadow-xs">
                <div className="flex items-center justify-between text-xs font-medium text-texto-principal/70">
                  <span>Vacantes disponibles</span>
                  <CheckCircle2 className="h-4 w-4 text-[#10B981]" />
                </div>
                <p className="mt-2 text-2xl font-bold text-[#10B981]">
                  {coursesStats.summary.available_places}
                </p>
              </div>
            </>
          ) : null}
        </div>
      )}
    </div>
  );
}