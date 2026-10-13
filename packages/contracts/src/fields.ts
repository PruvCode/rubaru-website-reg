/**
 * Registration form fields are data (each event lists its own in the content collection), so the form,
 * the client-side validation and the server-side validation are all generated from the same definitions.
 */
import * as v from 'valibot';

export const FIELD_TYPES = [
  'text',
  'email',
  'tel',
  'select',
  'radio',
  'checkbox',
  'textarea',
  'number',
] as const;
export type FieldType = (typeof FIELD_TYPES)[number];

export const FieldDefSchema = v.object({
  /** Stable key in the stored answers (lowercase letters, digits, dashes). */
  id: v.pipe(
    v.string(),
    v.regex(
      /^[a-z][a-z0-9-]{0,39}$/,
      'Field ids are lowercase, start with a letter and have at most 40 characters',
    ),
  ),
  label: v.pipe(v.string(), v.minLength(1), v.maxLength(120)),
  type: v.picklist(FIELD_TYPES),
  required: v.optional(v.boolean()),
  /** Short help text under the field. */
  hint: v.optional(v.pipe(v.string(), v.maxLength(200))),
  placeholder: v.optional(v.pipe(v.string(), v.maxLength(80))),
  /** select / radio choices. */
  options: v.optional(v.array(v.pipe(v.string(), v.minLength(1), v.maxLength(80)))),
  /** text / textarea limit. */
  maxLength: v.optional(v.pipe(v.number(), v.integer(), v.minValue(1), v.maxValue(2000))),
  /** A regular expression (source) the value must match. */
  pattern: v.optional(v.string()),
  patternMessage: v.optional(v.string()),
  min: v.optional(v.number()),
  max: v.optional(v.number()),
  /** Browser autocomplete token (e.g. "given-name"). */
  autocomplete: v.optional(v.string()),
});
export type FieldDef = v.InferOutput<typeof FieldDefSchema>;

export type AnswerValue = string | boolean;
export type Answers = Record<string, AnswerValue>;

type AnswerSchema = v.GenericSchema<unknown, AnswerValue | undefined>;

/** The Valibot schema for one event's answers. Unknown keys are rejected. */
export function answersSchema(fields: readonly FieldDef[]) {
  const shape: Record<string, AnswerSchema> = {};
  for (const f of fields) shape[f.id] = fieldSchema(f);
  return v.strictObject(shape);
}

export function fieldSchema(f: FieldDef): AnswerSchema {
  const label = f.label;
  if (f.type === 'checkbox') {
    return f.required ? v.literal(true, `${label} is required`) : v.optional(v.boolean());
  }
  const max = f.maxLength ?? (f.type === 'textarea' ? 1000 : 120);
  const options = f.options ?? [];
  const pattern = f.pattern ? new RegExp(f.pattern) : null;
  const text = v.pipe(
    v.string(`${label} is required`),
    v.trim(),
    v.maxLength(max, `${label}: at most ${max} characters`),
    v.check(
      (s) => s === '' || f.type !== 'email' || EMAIL.test(s),
      `${label}: enter a valid email address`,
    ),
    v.check(
      (s) =>
        s === '' ||
        f.type !== 'number' ||
        (/^-?\d+(\.\d+)?$/.test(s) &&
          (f.min == null || Number(s) >= f.min) &&
          (f.max == null || Number(s) <= f.max)),
      `${label}: enter a number${f.min != null ? ` from ${f.min}` : ''}${f.max != null ? ` to ${f.max}` : ''}`,
    ),
    v.check(
      (s) => s === '' || !(f.type === 'select' || f.type === 'radio') || options.includes(s),
      `${label}: choose one of the options`,
    ),
    v.check(
      (s) => s === '' || !pattern || pattern.test(s),
      f.patternMessage || `${label} is not in the expected format`,
    ),
  );
  if (f.required) return v.pipe(text, v.nonEmpty(`${label} is required`));
  return v.optional(text);
}

/** Pragmatic email check (the same one the server uses). */
export const EMAIL = /^[^\s@]+@[^\s@]+\.[^\s@]{2,}$/;
