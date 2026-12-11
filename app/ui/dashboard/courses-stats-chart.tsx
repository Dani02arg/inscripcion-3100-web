"use client";

import { usePathname, useRouter, useSearchParams } from "next/navigation";
import { useTransition } from "react";

import type {
  CourseChartItem,
  CoursesStatsData,
} from "../../lib/api/dashboard.ts";

interface Props {
  stats: CoursesStatsData;
}

interface FilterOption {
  value: string;
  label: string;
}

export default function CoursesStatsChart({ stats }: Props) {
  const router = useRouter();
  const pathname = usePathname();
  const searchParams = useSearchParams();
  const [isPending, startTransition] = useTransition();

  const { chartData, filters, options } = stats;

  const updateFilter = (key: string, value: string) => {
    const params = new URLSearchParams(searchParams.toString());
    if (value) {
      params.set(key, value);
    } else {
      params.delete(key);
    }
    startTransition(() => {
      router.replace(`${pathname}?${params.toString()}`, { scroll: false });
    });
  };

  const resetFilters = () => {
    startTransition(() => {
      router.replace(pathname, { scroll: false });
    });
  };

  // Escala dinámica redondeada a múltiplos de 8 (0, 8, 16, 24, 32...)
  const rawMax = Math.max(
    ...chartData.map((d: CourseChartItem) =>
      Math.max(d.total_capacity, d.available_places),
    ),
    32,
  );
  const step = Math.ceil(rawMax / 4 / 4) * 4 || 8;
  const maxY = step * 4;
  const yTicks = [maxY, step * 3, step * 2, step, 0];

  return (
    <div
      className={`space-y-6 transition-opacity ${
        isPending ? "opacity-60" : "opacity-100"
      }`}
    >
      {/* Encabezado y botón Limpiar Filtros */}
      <div className="flex flex-wrap items-center justify-between gap-3">
        <h2 className="text-xl font-bold text-texto-principal">
          Panel de Control General
        </h2>

        <button
          type="button"
          onClick={resetFilters}
          className="rounded-lg border border-borde-input bg-superficie px-3.5 py-2 text-xs font-medium text-texto-principal shadow-xs transition hover:bg-black/5"
        >
          Limpiar Filtros
        </button>
      </div>

      {/* Tarjeta de 5 Filtros */}
      <div className="rounded-2xl border border-borde-input bg-superficie p-4 shadow-xs sm:p-5">
        <div className="grid grid-cols-1 gap-4 sm:grid-cols-2 lg:grid-cols-5">
          {/* Año Lectivo */}
          <div>
            <label className="mb-1.5 block text-xs font-semibold text-texto-principal/70">
              Año Lectivo
            </label>
            <select
              value={filters.year ?? ""}
              onChange={(e) => updateFilter("year", e.target.value)}
              className="w-full rounded-lg border border-borde-input bg-superficie px-3 py-2 text-sm text-texto-principal outline-none focus:border-blue-600"
            >
              {options.years.map((y: number) => (
                <option key={y} value={y}>
                  {y}
                </option>
              ))}
            </select>
          </div>

          {/* Ciclo */}
          <div>
            <label className="mb-1.5 block text-xs font-semibold text-texto-principal/70">
              Ciclo
            </label>
            <select
              value={filters.cycle ?? ""}
              onChange={(e) => updateFilter("cycle", e.target.value)}
              className="w-full rounded-lg border border-borde-input bg-superficie px-3 py-2 text-sm text-texto-principal outline-none focus:border-blue-600"
            >
              <option value="">Todos</option>
              {options.cycles.map((c: FilterOption) => (
                <option key={c.value} value={c.value}>
                  {c.label}
                </option>
              ))}
            </select>
          </div>

          {/* Especialidad */}
          <div>
            <label className="mb-1.5 block text-xs font-semibold text-texto-principal/70">
              Especialidad
            </label>
            <select
              value={filters.speciality ?? ""}
              onChange={(e) => updateFilter("speciality", e.target.value)}
              className="w-full rounded-lg border border-borde-input bg-superficie px-3 py-2 text-sm text-texto-principal outline-none focus:border-blue-600"
            >
              <option value="">Todas</option>
              {options.specialities.map((s: FilterOption) => (
                <option key={s.value} value={s.value}>
                  {s.label}
                </option>
              ))}
            </select>
          </div>

          {/* Turno */}
          <div>
            <label className="mb-1.5 block text-xs font-semibold text-texto-principal/70">
              Turno
            </label>
            <select
              value={filters.shift ?? ""}
              onChange={(e) => updateFilter("shift", e.target.value)}
              className="w-full rounded-lg border border-borde-input bg-superficie px-3 py-2 text-sm text-texto-principal outline-none focus:border-blue-600"
            >
              <option value="">Todos</option>
              {options.shifts.map((sh: FilterOption) => (
                <option key={sh.value} value={sh.value}>
                  {sh.label}
                </option>
              ))}
            </select>
          </div>

          {/* Año de Estudio */}
          <div>
            <label className="mb-1.5 block text-xs font-semibold text-texto-principal/70">
              Año de Estudio
            </label>
            <select
              value={filters.studyYear ?? ""}
              onChange={(e) => updateFilter("studyYear", e.target.value)}
              className="w-full rounded-lg border border-borde-input bg-superficie px-3 py-2 text-sm text-texto-principal outline-none focus:border-blue-600"
            >
              <option value="">Todos</option>
              {options.studyYears.map((sy: number) => (
                <option key={sy} value={sy}>
                  {sy}° Año
                </option>
              ))}
            </select>
          </div>
        </div>
      </div>

      {/* Tarjeta del Gráfico de Barras Verticales */}
      <div className="rounded-2xl border border-borde-input bg-superficie p-4 shadow-xs sm:p-6">
        <div className="mb-6 flex flex-wrap items-center justify-between gap-2">
          <h3 className="text-base font-bold text-texto-principal">
            Capacidad y Lugares Disponibles por Curso
          </h3>

          <div className="flex items-center gap-4 text-xs text-texto-principal/80">
            <span className="flex items-center gap-1.5">
              <span className="h-3 w-3 rounded-xs bg-[#2563EB]" /> Capacidad
              Máxima
            </span>
            <span className="flex items-center gap-1.5">
              <span className="h-3 w-3 rounded-xs bg-[#10B981]" /> Lugares
              Disponibles
            </span>
          </div>
        </div>

        {chartData.length === 0 ? (
          <p className="py-12 text-center text-sm text-texto-principal/60">
            No se encontraron cursos con los filtros seleccionados.
          </p>
        ) : (
          <div className="overflow-x-auto pb-2">
            <div className="min-w-[420px]">
              {/* Área del gráfico con eje Y y líneas punteadas */}
              <div className="relative h-64 pl-10">
                {/* Líneas guía horizontales */}
                <div className="pointer-events-none absolute inset-0 left-10 flex flex-col justify-between">
                  {yTicks.map((tick: number) => (
                    <div key={tick} className="relative flex items-center">
                      <span className="absolute -left-10 w-8 text-right text-xs text-texto-principal/50">
                        {tick}
                      </span>
                      <div className="w-full border-b border-dashed border-borde-input" />
                    </div>
                  ))}
                </div>

                {/* Columnas agrupadas (Azul + Verde) */}
                <div className="relative z-10 flex h-64 items-end justify-around gap-6 px-4">
                  {chartData.map((item: CourseChartItem) => {
                    const chartHeightPx = 256;
                    const capPx = Math.min(
                      chartHeightPx,
                      Math.round((item.total_capacity / maxY) * chartHeightPx),
                    );
                    const availPx = Math.min(
                      chartHeightPx,
                      Math.round(
                        (item.available_places / maxY) * chartHeightPx,
                      ),
                    );

                    return (
                      <div
                        key={item.name}
                        className="group flex h-64 flex-1 max-w-[220px] items-end justify-center gap-1.5"
                      >
                        {/* Barra Azul: Capacidad Máxima */}
                        <div
                          style={{ height: `${capPx}px` }}
                          title={`${item.name} — Capacidad máxima: ${item.total_capacity} (${item.total_courses} ${item.total_courses === 1 ? "curso" : "cursos"})`}
                          className="relative flex w-1/2 items-start justify-center rounded-t-md bg-[#2563EB] transition-all duration-300 hover:brightness-110"
                        >
                          <span className="-mt-5 text-[11px] font-semibold text-texto-principal/80 opacity-0 transition-opacity group-hover:opacity-100">
                            {item.total_capacity}
                          </span>
                        </div>

                        {/* Barra Verde: Lugares Disponibles */}
                        <div
                          style={{ height: `${availPx}px` }}
                          title={`${item.name} — Disponibles: ${item.available_places} | Ocupados: ${item.enrolled_students}`}
                          className="relative flex w-1/2 items-start justify-center rounded-t-md bg-[#10B981] transition-all duration-300 hover:brightness-110"
                        >
                          <span className="-mt-5 text-[11px] font-semibold text-texto-principal/80 opacity-0 transition-opacity group-hover:opacity-100">
                            {item.available_places}
                          </span>
                        </div>
                      </div>
                    );
                  })}
                </div>
              </div>

              {/* Etiquetas del eje X (1° 1ra, 2° 1ra, etc.) */}
              <div className="mt-2.5 flex justify-around gap-6 pl-14 pr-4">
                {chartData.map((item: CourseChartItem) => (
                  <div
                    key={item.name}
                    className="flex-1 max-w-[220px] text-center text-xs font-medium text-texto-principal/70"
                  >
                    {item.name}
                    <span className="block text-[10px] text-texto-principal/50">
                      ({item.total_courses}{" "}
                      {item.total_courses === 1 ? "curso" : "cursos"})
                    </span>
                  </div>
                ))}
              </div>
            </div>
          </div>
        )}
      </div>
    </div>
  );
}