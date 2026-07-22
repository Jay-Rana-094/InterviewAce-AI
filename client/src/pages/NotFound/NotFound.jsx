import { Link } from "react-router-dom";

const NotFound = () => {
  return (
    <div className="flex min-h-screen flex-col items-center justify-center">
      <h1 className="text-8xl font-bold">404</h1>

      <p className="mt-4 text-slate-400">
        Page not found
      </p>

      <Link
        to="/"
        className="mt-8 rounded-lg bg-blue-600 px-6 py-3"
      >
        Go Home
      </Link>
    </div>
  );
};

export default NotFound;