import axios from 'axios';
import type { IProblemDetailDTO } from '../../dto/Problem/ProblemDetailDTO';

function getStatus(error: unknown): number | null {
  return axios.isAxiosError(error) ? (error.response?.status ?? null) : null;
}

function getProblem(error: unknown): IProblemDetailDTO | null {
  if (!axios.isAxiosError<IProblemDetailDTO>(error)) {
    return null;
  }
  const data = error.response?.data;
  return typeof data === 'object' && data !== null ? data : null;
}

/** Validation messages per field, or an empty object. */
function getFieldErrors(error: unknown): Record<string, string> {
  return getProblem(error)?.errors ?? {};
}

/** A message that is safe and useful to show the user. */
function getErrorMessage(error: unknown): string {
  if (axios.isAxiosError(error) && !error.response) {
    return 'Kunde inte nå servern. Kontrollera din anslutning.';
  }
  const status = getStatus(error);
  if (status != null && status >= 500) {
    return 'Något gick fel på servern. Försök igen.';
  }
  switch (status) {
    case 400:
      return 'Några uppgifter är felaktiga. Kontrollera fälten.';
    case 401:
      return 'Du är inte inloggad.';
    case 403:
      return 'Sidan har varit öppen för länge. Ladda om och försök igen.';
    case 404:
      return 'Det du letar efter finns inte längre.';
    default:
      return 'Något gick fel. Försök igen.';
  }
}

export const ClientHelper = {
  getStatus,
  getProblem,
  getFieldErrors,
  getErrorMessage,
  isUnauthorized: (error: unknown) => getStatus(error) === 401,
  isNotFound: (error: unknown) => getStatus(error) === 404,
  isValidationError: (error: unknown) => getStatus(error) === 400,
};
