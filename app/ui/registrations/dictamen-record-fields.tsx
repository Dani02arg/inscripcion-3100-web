import {
  BOOK_MAX_LENGTH,
  FILE_NUMBER_MAX_LENGTH,
  FOLIO_MAX_LENGTH,
  type DictamenFieldErrors,
} from "../../lib/validation/registrations.ts";

interface DictamenRecordFieldsRowProps {
  id: string;
  fileNumber: string;
  book: string;
  folio: string;
  errors: DictamenFieldErrors;
  controlClassName: string;
  onFileNumberChange: (value: string) => void;
  onBookChange: (value: string) => void;
  onFolioChange: (value: string) => void;
}

/**
 * Fila de 3 columnas para legajo, libro y folio en aprobación y reasignación.
 */
export default function DictamenRecordFieldsRow({
  id,
  fileNumber,
  book,
  folio,
  errors,
  controlClassName,
  onFileNumberChange,
  onBookChange,
  onFolioChange,
}: DictamenRecordFieldsRowProps) {
  const fields = [
    {
      key: "fileNumber" as const,
      inputId: `${id}-file-number`,
      label: "Legajo",
      value: fileNumber,
      maxLength: FILE_NUMBER_MAX_LENGTH,
      onChange: onFileNumberChange,
      error: errors.fileNumber,
    },
    {
      key: "book" as const,
      inputId: `${id}-book`,
      label: "Libro",
      value: book,
      maxLength: BOOK_MAX_LENGTH,
      onChange: onBookChange,
      error: errors.book,
    },
    {
      key: "folio" as const,
      inputId: `${id}-folio`,
      label: "Folio",
      value: folio,
      maxLength: FOLIO_MAX_LENGTH,
      onChange: onFolioChange,
      error: errors.folio,
    },
  ];

  return (
    <div className="grid grid-cols-1 gap-3 sm:grid-cols-3">
      {fields.map((field) => (
        <div key={field.key}>
          <label
            htmlFor={field.inputId}
            className="mb-1 block text-sm font-medium text-texto-principal"
          >
            {field.label}
          </label>
          <input
            id={field.inputId}
            type="text"
            value={field.value}
            maxLength={field.maxLength}
            aria-invalid={field.error ? true : undefined}
            onChange={(event) => field.onChange(event.target.value)}
            className={controlClassName}
          />
          {field.error ? (
            <p className="mt-1 text-sm text-texto-principal">{field.error}</p>
          ) : null}
        </div>
      ))}
    </div>
  );
}
