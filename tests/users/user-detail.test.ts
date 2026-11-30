import assert from "node:assert/strict";
import { test } from "node:test";

import {
  getUserDetailSections,
  getUserStudentDetailFields,
  getUserStudentFullName,
} from "../../app/lib/users/profile.ts";
import type { UserDetail, UserStudent } from "../../app/lib/users/types.ts";

function makeUser(overrides: Partial<UserDetail> = {}): UserDetail {
  return {
    id: "user-1",
    role: "ADMINISTRATIVO",
    name: "Ana",
    lastname: "Pérez",
    dni: "30111222",
    cuil: "27301112223",
    email: "ana@example.com",
    userPhone: "3874000000",
    occupation: "Docente",
    educationLevel: "UNIVERSITARIO",
    birthdate: "1990-01-15",
    emailVerifiedAt: null,
    createdAt: null,
    updatedAt: null,
    students: [],
    ...overrides,
  };
}

test("compone las secciones administrativas sin mostrar auditoría", () => {
  const sections = getUserDetailSections(
    makeUser(),
    "ADMINISTRATIVO",
  );

  assert.deepEqual(
    sections.map(({ title }) => title),
    [
      "Datos personales",
      "Datos de contacto",
      "Información adicional",
      "Información de la cuenta",
    ],
  );
  assert.deepEqual(sections[0].fields, [
    { label: "Nombre", value: "Ana" },
    { label: "Apellido", value: "Pérez" },
    { label: "Fecha de nacimiento", value: "15/01/1990" },
    { label: "DNI", value: "30111222" },
    { label: "CUIL", value: "27301112223" },
  ]);
  assert.deepEqual(sections[1].fields, [
    { label: "Correo electrónico", value: "ana@example.com" },
    { label: "Teléfono", value: "3874000000" },
  ]);
  assert.deepEqual(sections[2].fields, [
    { label: "Ocupación", value: "Docente" },
    { label: "Nivel educativo", value: "Universitario" },
  ]);
  assert.deepEqual(sections[3].fields, [
    { label: "Rol", value: "Administrativo" },
    { label: "Verificación del correo", value: "No informado" },
  ]);
});

test("muestra Sin verificar al administrador y omite la fecha", () => {
  const sections = getUserDetailSections(
    makeUser({ createdAt: "2026-11-02T18:30:00Z", updatedAt: null }),
    "ADMINISTRADOR",
  );
  const accountFields = sections[3].fields;

  assert.deepEqual(accountFields.slice(0, 2), [
    { label: "Rol", value: "Administrativo" },
    { label: "Verificación del correo", value: "Sin verificar" },
  ]);
  assert.deepEqual(
    accountFields.slice(2).map(({ label }) => label),
    ["Fecha de creación", "Última actualización"],
  );
  assert.match(accountFields[2].value, /^\d{2}\/\d{2}\/\d{4} \d{2}:\d{2}$/);
  assert.equal(accountFields[3].value, "No informado");
  assert.equal(
    accountFields.some(({ label }) => label === "Fecha de verificación"),
    false,
  );
});

test("muestra la verificación y su fecha al administrador cuando existe", () => {
  const sections = getUserDetailSections(
    makeUser({
      emailVerifiedAt: "2026-11-02T18:30:00Z",
      createdAt: "2025-01-03T10:15:00Z",
      updatedAt: "2025-02-04T11:20:00Z",
    }),
    "ADMINISTRADOR",
  );
  const accountFields = sections[3].fields;

  assert.deepEqual(accountFields.slice(0, 3), [
    { label: "Rol", value: "Administrativo" },
    { label: "Verificación del correo", value: "Verificado" },
    {
      label: "Fecha de verificación",
      value: accountFields[2].value,
    },
  ]);
  assert.match(accountFields[2].value, /^\d{2}\/\d{2}\/\d{4} \d{2}:\d{2}$/);
  assert.deepEqual(
    accountFields.slice(3).map(({ label }) => label),
    ["Fecha de creación", "Última actualización"],
  );
});

test("muestra No informado en datos opcionales ausentes o inválidos", () => {
  const sections = getUserDetailSections(
    makeUser({
      dni: null,
      cuil: " ",
      email: null,
      userPhone: null,
      occupation: " ",
      educationLevel: "DESCONOCIDO",
      birthdate: "1990-02-30",
    }),
    "ADMINISTRATIVO",
  );

  assert.deepEqual(
    sections.slice(0, 3).map(({ fields }) =>
      fields.map(({ value }) => value),
    ),
    [
      [
        "Ana",
        "Pérez",
        "No informado",
        "No informado",
        "No informado",
      ],
      ["No informado", "No informado"],
      ["No informado", "No informado"],
    ],
  );
  assert.deepEqual(sections[3].fields, [
    { label: "Rol", value: "Administrativo" },
    { label: "Verificación del correo", value: "No informado" },
  ]);
});

test("compone el nombre y los campos del alumno a cargo con formato y fallback", () => {
  const student: UserStudent = {
    id: "student-1",
    studentDni: "50111222",
    studentCuil: "20501112229",
    firstName: "Juan",
    lastName: "Pérez",
    studentEmail: "juan@example.com",
    studentPhone: "3874111111",
    birthdate: "2012-03-10",
    gender: "Masculino",
    birthplace: "Salta",
    address: "Av. Siempre Viva 123",
    createdAt: "2026-11-20T10:00:00Z",
    updatedAt: "2026-11-21T11:00:00Z",
  };

  assert.equal(getUserStudentFullName(student), "Juan Pérez");
  const fields = getUserStudentDetailFields(student);
  assert.deepEqual(fields.slice(0, 8), [
    { label: "DNI", value: "50111222" },
    { label: "CUIL", value: "20501112229" },
    { label: "Correo electrónico", value: "juan@example.com" },
    { label: "Teléfono", value: "3874111111" },
    { label: "Fecha de nacimiento", value: "10/03/2012" },
    { label: "Género", value: "Masculino" },
    { label: "Lugar de nacimiento", value: "Salta" },
    { label: "Domicilio", value: "Av. Siempre Viva 123" },
  ]);
  assert.match(fields[8].value, /^\d{2}\/\d{2}\/\d{4} \d{2}:\d{2}$/);
  assert.match(fields[9].value, /^\d{2}\/\d{2}\/\d{4} \d{2}:\d{2}$/);

  const emptyStudent: UserStudent = {
    ...student,
    studentDni: null,
    studentCuil: " ",
    studentEmail: null,
    studentPhone: null,
    birthdate: null,
    gender: " ",
    birthplace: null,
    address: null,
    createdAt: null,
    updatedAt: "invalid",
  };

  assert.deepEqual(getUserStudentDetailFields(emptyStudent), [
    { label: "DNI", value: "No informado" },
    { label: "CUIL", value: "No informado" },
    { label: "Correo electrónico", value: "No informado" },
    { label: "Teléfono", value: "No informado" },
    { label: "Fecha de nacimiento", value: "No informado" },
    { label: "Género", value: "No informado" },
    { label: "Lugar de nacimiento", value: "No informado" },
    { label: "Domicilio", value: "No informado" },
    { label: "Fecha de creación", value: "No informado" },
    { label: "Última actualización", value: "No informado" },
  ]);
});
