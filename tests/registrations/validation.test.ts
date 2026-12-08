import assert from "node:assert/strict";
import { test } from "node:test";

import {
  REGISTRATION_BOOK_MAX_MESSAGE,
  REGISTRATION_COURSE_REQUIRED_MESSAGE,
  REGISTRATION_FILE_NUMBER_MAX_MESSAGE,
  REGISTRATION_FOLIO_MAX_MESSAGE,
  REGISTRATION_GENERAL_ERROR_MESSAGE,
  REGISTRATION_OBSERVATIONS_REQUIRED_MESSAGE,
  REGISTRATION_REASON_REQUIRED_MESSAGE,
  buildApprovePayload,
  buildObservePayload,
  buildReassignPayload,
  buildRejectPayload,
  mapDictamenFieldErrors,
  translateDictamenFieldErrors,
  validateObservations,
  validateReassignment,
  validateRecordFields,
} from "../../app/lib/validation/registrations.ts";

test("validateObservations exige texto no vacío", () => {
  assert.equal(validateObservations("Falta el certificado"), null);
  assert.equal(
    validateObservations(""),
    REGISTRATION_OBSERVATIONS_REQUIRED_MESSAGE,
  );
  assert.equal(
    validateObservations("   "),
    REGISTRATION_OBSERVATIONS_REQUIRED_MESSAGE,
  );
});

test("validateReassignment exige curso de destino y motivo", () => {
  assert.deepEqual(
    validateReassignment({ newCourseId: "c-1", reassignmentReason: "Sin cupo" }),
    {},
  );
  assert.deepEqual(
    validateReassignment({ newCourseId: "", reassignmentReason: "" }),
    {
      newCourseId: REGISTRATION_COURSE_REQUIRED_MESSAGE,
      reassignmentReason: REGISTRATION_REASON_REQUIRED_MESSAGE,
    },
  );
  assert.deepEqual(
    validateReassignment({ newCourseId: "c-1", reassignmentReason: "" }),
    { reassignmentReason: REGISTRATION_REASON_REQUIRED_MESSAGE },
  );
});

test("los payloads de aprobar y rechazar omiten los campos vacíos", () => {
  assert.deepEqual(
    buildApprovePayload({
      fileNumber: "",
      book: "  ",
      folio: "",
      observations: "",
      pendingSubjects: "",
      missingDocumentation: "",
    }),
    {},
  );
  assert.deepEqual(
    buildApprovePayload({
      fileNumber: " 123/2026 ",
      book: " Libro I ",
      folio: " 45 ",
      observations: "",
      pendingSubjects: "",
      missingDocumentation: "",
    }),
    {
      fileNumber: "123/2026",
      book: "Libro I",
      folio: "45",
    },
  );
  assert.deepEqual(
    buildRejectPayload({
      observations: "No cumple",
      pendingSubjects: "Matemática, Lengua",
      missingDocumentation: "Analítico",
    }),
    {
      observations: "No cumple",
      pendingSubjects: ["Matemática", "Lengua"],
      missingDocumentation: "Analítico",
    },
  );
});

test("buildObservePayload envía solo las observaciones", () => {
  assert.deepEqual(buildObservePayload({ observations: "Falta certificado" }), {
    observations: "Falta certificado",
  });
});

test("buildReassignPayload envía curso, motivo y opcionales", () => {
  assert.deepEqual(
    buildReassignPayload({
      fileNumber: "LEG-09",
      book: "Tomo 2",
      folio: "12",
      newCourseId: "c-2",
      reassignmentReason: "Sin cupo",
      observations: "",
      pendingSubjects: "Lengua",
      missingDocumentation: "",
    }),
    {
      fileNumber: "LEG-09",
      book: "Tomo 2",
      folio: "12",
      newCourseId: "c-2",
      reassignmentReason: "Sin cupo",
      pendingSubjects: ["Lengua"],
    },
  );
});

test("validateRecordFields valida longitudes máximas de legajo, libro y folio", () => {
  assert.deepEqual(
    validateRecordFields({
      fileNumber: "12345678901234567890",
      book: "A".repeat(100),
      folio: "12345678901234567890",
    }),
    {},
  );
  assert.deepEqual(
    validateRecordFields({
      fileNumber: "1".repeat(21),
      book: "B".repeat(101),
      folio: "2".repeat(21),
    }),
    {
      fileNumber: REGISTRATION_FILE_NUMBER_MAX_MESSAGE,
      book: REGISTRATION_BOOK_MAX_MESSAGE,
      folio: REGISTRATION_FOLIO_MAX_MESSAGE,
    },
  );
});

test("mapDictamenFieldErrors mapea solo los campos conocidos", () => {
  assert.deepEqual(
    mapDictamenFieldErrors({
      errors: {
        observations: ["Falta texto"],
        newCourseId: ["Curso inválido"],
        unknown: ["ignorado"],
      },
    }),
    {
      observations: "Falta texto",
      newCourseId: "Curso inválido",
    },
  );
});

test("translateDictamenFieldErrors traduce los mensajes conocidos", () => {
  const result = translateDictamenFieldErrors({
    observations: "The observations field is required.",
    reassignmentReason: "The reassignment reason field is required.",
  });

  assert.deepEqual(result.errors, {
    observations: REGISTRATION_OBSERVATIONS_REQUIRED_MESSAGE,
    reassignmentReason: REGISTRATION_REASON_REQUIRED_MESSAGE,
  });
  assert.equal(result.generalMessage, null);
});

test("translateDictamenFieldErrors reconoce el curso lleno", () => {
  const result = translateDictamenFieldErrors({
    course: "El cupo del curso solicitado está lleno.",
  });

  assert.equal(
    result.errors.course,
    "El cupo del curso solicitado está lleno. Debe proponer una reasignación a otro curso.",
  );
});

test("translateDictamenFieldErrors deriva mensajes desconocidos al aviso general", () => {
  const result = translateDictamenFieldErrors({
    observations: "Algo totalmente desconocido",
  });

  assert.equal(result.errors.observations, undefined);
  assert.equal(result.generalMessage, REGISTRATION_GENERAL_ERROR_MESSAGE);
});
