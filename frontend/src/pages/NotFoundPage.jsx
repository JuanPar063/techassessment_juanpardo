import { Link } from 'react-router-dom';

export default function NotFoundPage() {
  return (
    <div className="min-h-screen flex items-center justify-center px-4 text-center">
      <div>
        <div className="text-8xl mb-6">🌊</div>
        <h1 className="text-5xl font-bold text-gray-800 mb-4">404</h1>
        <p className="text-xl text-gray-500 mb-8">Esta página se fue a surfear...</p>
        <Link to="/" className="bg-blue-700 text-white px-8 py-3 rounded-full hover:bg-blue-600 transition font-semibold">
          Volver al inicio
        </Link>
      </div>
    </div>
  );
}
