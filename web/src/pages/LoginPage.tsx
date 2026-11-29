import type { FormEvent } from 'react';
import { useState } from 'react';
import { Alert, Button, Card, Form } from 'react-bootstrap';
import { Navigate, useLocation, useNavigate } from 'react-router';
import { ClientHelper } from '../config/clients/ClientHelper';
import { ErrorAlert } from '../components/ErrorAlert';
import { useLogin, useMe } from '../hooks/useAuth';

export function LoginPage() {
  const { data: me } = useMe();
  const login = useLogin();
  const navigate = useNavigate();
  const location = useLocation();
  const [username, setUsername] = useState('');
  const [password, setPassword] = useState('');

  const from = (location.state as { from?: string } | null)?.from ?? '/';

  if (me) {
    return <Navigate to={from} replace />;
  }

  const onSubmit = (event: FormEvent) => {
    event.preventDefault();
    login.mutate({ username, password }, { onSuccess: () => navigate(from, { replace: true }) });
  };

  return (
    <div className="min-vh-100 d-flex align-items-center justify-content-center bg-light px-3">
      <Card className="border-0 shadow-sm" style={{ width: '100%', maxWidth: '22rem' }}>
        <Card.Body className="p-4">
          <div className="d-flex align-items-center gap-2 mb-4">
            <span className="brand-mark" aria-hidden="true">
              <i className="bi bi-triangle-fill" />
            </span>
            <h1 className="h5 mb-0">Ostigt</h1>
          </div>
          {login.error &&
            (ClientHelper.isUnauthorized(login.error) ? (
              <Alert variant="danger">Fel användarnamn eller lösenord.</Alert>
            ) : (
              <ErrorAlert error={login.error} />
            ))}
          <Form onSubmit={onSubmit}>
            <Form.Group className="mb-3" controlId="username">
              <Form.Label>Användarnamn</Form.Label>
              <Form.Control
                autoComplete="username"
                value={username}
                onChange={(event) => setUsername(event.target.value)}
                required
              />
            </Form.Group>
            <Form.Group className="mb-4" controlId="password">
              <Form.Label>Lösenord</Form.Label>
              <Form.Control
                type="password"
                autoComplete="current-password"
                value={password}
                onChange={(event) => setPassword(event.target.value)}
                required
              />
            </Form.Group>
            <Button type="submit" className="w-100" disabled={login.isPending}>
              {login.isPending ? 'Loggar in…' : 'Logga in'}
            </Button>
          </Form>
        </Card.Body>
      </Card>
    </div>
  );
}
