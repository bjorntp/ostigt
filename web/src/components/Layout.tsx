import { Container, Dropdown } from 'react-bootstrap';
import { Link, Outlet, useNavigate } from 'react-router';
import { useLogout, useMe } from '../hooks/useAuth';

export function Layout() {
  const { data: me } = useMe();
  const logout = useLogout();
  const navigate = useNavigate();

  const onLogout = () => logout.mutate(undefined, { onSettled: () => navigate('/login') });

  return (
    <>
      <header className="app-nav bg-white">
        <Container className="page d-flex justify-content-between align-items-center py-3">
          <Link to="/" className="d-flex align-items-center gap-2 text-decoration-none text-body">
            <span className="brand-mark" aria-hidden="true">
              <i className="bi bi-triangle-fill" />
            </span>
            <span className="fw-semibold fs-6">Ostigt</span>
          </Link>
          <div className="d-flex align-items-center gap-3">
            <Link to="/cheeses/new" className="btn btn-primary btn-sm px-3">
              <i className="bi bi-plus-lg me-1" aria-hidden="true" />
              Lägg till ost
            </Link>
            {me && (
              <Dropdown align="end">
                <Dropdown.Toggle
                  variant="link"
                  size="sm"
                  className="text-body-secondary text-decoration-none"
                >
                  <i className="bi bi-person-circle me-1" aria-hidden="true" />
                  {me.username}
                </Dropdown.Toggle>
                <Dropdown.Menu>
                  <Dropdown.Item as="button" onClick={onLogout}>
                    Logga ut
                  </Dropdown.Item>
                </Dropdown.Menu>
              </Dropdown>
            )}
          </div>
        </Container>
      </header>
      <main>
        <Container className="page py-5">
          <Outlet />
        </Container>
      </main>
    </>
  );
}
