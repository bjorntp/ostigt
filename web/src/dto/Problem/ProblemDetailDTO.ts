/** RFC 9457 problem details, as returned by the backend on errors. The spec makes every field optional. */
export interface IProblemDetailDTO {
  type?: string;
  title?: string;
  status?: number;
  detail?: string;
  /** Field -> message on validation errors. Nested fields use dots: "firstTasting.rating". */
  errors?: Record<string, string>;
}
