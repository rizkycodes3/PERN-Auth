import { Link, useNavigate } from "react-router-dom";
import { useAuth } from "../context/useAuth";

const Navbar = () => {
  const { user, logout } = useAuth();
  const navigate = useNavigate();

  const handleLogout = async () => {
    await logout();
    navigate("/", { replace: true });
  };

  return (
    <nav className="bg-white shadow-md px-6 py-4 flex items-center justify-between fixed top-0 right-0 left-0 z-10">
      <Link to="/" className="text-xl font-bold text-gray-800 hover:text-blue-600 transition duration-200">
        PERN Auth
      </Link>

      <div className="flex items-center space-x-4">
        {user ? (
          <button onClick={handleLogout} className="bg-red-500 text-white px-4 py-2 rounded-lg font-medium hover:bg-red-600 focus:outline-none focus:ring-2 focus:ring-red-500 focus:ring-offset-2 transition duration-200">
            Logout
          </button>
        ) : (
          <>
            <Link to="/login" className="text-gray-600 font-medium hover:text-blue-600 transition duration-200">
              Login
            </Link>
            <Link to="/register" className="bg-blue-600 text-white px-4 py-2 rounded-lg font-medium hover:bg-blue-700 focus:outline-none focus:ring-2 focus:ring-blue-500 focus:ring-offset-2 transition duration-200">
              Register
            </Link>
          </>
        )}
      </div>
    </nav>
  );
};

export default Navbar;
