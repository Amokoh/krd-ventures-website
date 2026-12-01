/** Shape returned by dashboard server actions to the forms that call them. */
export type FormState = {
  error?: string;
  success?: string;
  fieldErrors?: Record<string, string[] | undefined>;
  /** Submitted values echoed back on error — React 19 resets uncontrolled fields after every action. */
  values?: Record<string, string>;
};
