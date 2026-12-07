/** The form's text values as one string, so two moments can be compared. File inputs are ignored. */
export function formSnapshot(form: HTMLFormElement) {
  const params = new URLSearchParams();
  for (const [key, value] of new FormData(form)) if (typeof value === "string") params.append(key, value);
  return params.toString();
}
