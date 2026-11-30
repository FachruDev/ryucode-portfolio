/** Returned by CMS server actions to the form that submitted them. */
export type FormState = {
  ok: boolean;
  message: string;
  /** Field name to first error message. */
  errors?: Record<string, string>;
};

export const initialFormState: FormState = { ok: false, message: "" };

export function fieldErrors(issues: { path: PropertyKey[]; message: string }[]) {
  const errors: Record<string, string> = {};
  for (const issue of issues) {
    const key = String(issue.path[0] ?? "form");
    errors[key] ??= issue.message;
  }
  return errors;
}
