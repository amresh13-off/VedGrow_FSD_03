import { Link } from 'react-router-dom';
import Button from '../components/Button';

const NotFound = () => (
  <div className="py-20 text-center">
    <div className="mb-4 flex justify-center" aria-hidden>
      <svg className="w-20 h-20 text-gray-300" fill="none" stroke="currentColor" viewBox="0 0 24 24">
        <path strokeLinecap="round" strokeLinejoin="round" strokeWidth={1.5} d="M21 21l-6-6m2-5a7 7 0 11-14 0 7 7 0 0114 0z" />
      </svg>
    </div>
    <h1 className="text-3xl font-bold text-gray-900">Page not found</h1>
    <p className="mt-2 text-gray-500 max-w-md mx-auto">
      The page you're looking for doesn't exist or has been moved.
    </p>
    <Link to="/" className="mt-6 inline-block">
      <Button variant="primary">Go home</Button>
    </Link>
  </div>
);

export default NotFound;
