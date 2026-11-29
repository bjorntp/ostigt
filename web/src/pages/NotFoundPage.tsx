import { Link } from 'react-router';

export function NotFoundPage() {
  return (
    <div className="text-center py-5">
      <h1 className="h4">Sidan finns inte</h1>
      <Link to="/">Tillbaka till alla ostar</Link>
    </div>
  );
}
