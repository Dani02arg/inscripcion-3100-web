"use client";

import { useId, useState } from "react";

import {
  getUserStudentDetailFields,
  getUserStudentFullName,
} from "../../lib/users/profile.ts";
import type { UserStudent } from "../../lib/users/types.ts";

interface UserStudentsSectionProps {
  readonly students: readonly UserStudent[];
}

const EMPTY_STUDENTS_MESSAGE = "No tiene alumnos registrados o cargados.";

function StudentDetail({
  student,
  isExpanded,
  panelId,
}: {
  readonly student: UserStudent;
  readonly isExpanded: boolean;
  readonly panelId: string;
}) {
  if (!isExpanded) {
    return null;
  }

  const fields = getUserStudentDetailFields(student);

  return (
    <div
      id={panelId}
      className="mt-3 rounded-xl border border-borde-input bg-fondo-app p-4"
    >
      <dl className="grid gap-4 sm:grid-cols-2">
        {fields.map((field) => (
          <div key={field.label} className="min-w-0 space-y-1">
            <dt className="text-sm font-semibold text-texto-secundario">
              {field.label}
            </dt>
            <dd className="break-words text-base text-texto-principal">
              {field.value}
            </dd>
          </div>
        ))}
      </dl>
    </div>
  );
}

/** Sección de alumnos a cargo dentro del detalle de usuario. */
export default function UserStudentsSection({
  students,
}: UserStudentsSectionProps) {
  const sectionId = useId();
  const [expandedIds, setExpandedIds] = useState<readonly string[]>([]);

  function toggleStudent(studentId: string): void {
    setExpandedIds((current) =>
      current.includes(studentId)
        ? current.filter((id) => id !== studentId)
        : [...current, studentId],
    );
  }

  return (
    <section
      aria-labelledby={`${sectionId}-title`}
      className="rounded-2xl border border-borde-input bg-superficie p-4 shadow-sm sm:p-6"
    >
      <h2
        id={`${sectionId}-title`}
        className="text-lg font-bold text-texto-principal"
      >
        Hijos/alumnos a cargo
      </h2>

      {students.length === 0 ? (
        <p className="mt-4 text-base text-texto-principal">
          {EMPTY_STUDENTS_MESSAGE}
        </p>
      ) : (
        <ul className="mt-4 space-y-3">
          {students.map((student, index) => {
            const isExpanded = expandedIds.includes(student.id);
            const panelId = `${sectionId}-student-${index}-panel`;
            const buttonId = `${sectionId}-student-${index}-button`;
            const fullName = getUserStudentFullName(student);

            return (
              <li
                key={student.id}
                className="rounded-xl border border-borde-input p-4"
              >
                <div className="flex flex-col gap-3 sm:flex-row sm:items-center sm:justify-between">
                  <p className="text-base font-semibold text-texto-principal">
                    {fullName}
                  </p>
                  <button
                    id={buttonId}
                    type="button"
                    aria-expanded={isExpanded}
                    aria-controls={panelId}
                    onClick={() => toggleStudent(student.id)}
                    className="inline-flex min-h-11 items-center justify-center self-start rounded-xl border border-borde-input bg-superficie px-4 py-2 text-sm font-semibold text-texto-principal transition-colors hover:bg-fondo-app focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-borde-focus focus-visible:ring-offset-2 focus-visible:ring-offset-fondo-app sm:self-auto"
                  >
                    {isExpanded ? "Ocultar detalles" : "Ver más detalles"}
                  </button>
                </div>
                <StudentDetail
                  student={student}
                  isExpanded={isExpanded}
                  panelId={panelId}
                />
              </li>
            );
          })}
        </ul>
      )}
    </section>
  );
}