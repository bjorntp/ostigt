import { Spinner } from 'react-bootstrap';

export function Loading({ label = 'Laddar' }: { label?: string }) {
  return (
    <div className="d-flex justify-content-center py-5">
      <Spinner animation="border" size="sm" role="status">
        <span className="visually-hidden">{label}</span>
      </Spinner>
    </div>
  );
}
