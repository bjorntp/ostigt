import { Alert } from 'react-bootstrap';
import { ClientHelper } from '../config/clients/ClientHelper';

/** Shows a request error. Field errors are shown next to their inputs instead, so only the summary goes here. */
export function ErrorAlert({ error, className }: { error: unknown; className?: string }) {
  if (!error) {
    return null;
  }
  return (
    <Alert variant="danger" className={className}>
      {ClientHelper.getErrorMessage(error)}
    </Alert>
  );
}
