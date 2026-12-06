import { useAuth } from "../context/useAuth";

const Home = () => {
  const { user } = useAuth();

  return (
    <div className="flex justify-center px-4 items-center min-h-screen pt-16">
      <div className="w-full max-w-2xl">
        <div className="bg-white p-8 rounded-xl shadow-lg border border-gray-100 text-center">
          <h1 className="text-3xl font-bold text-gray-800 mb-2">
            Welcome, <span className="text-blue-600">{user?.username}</span>!
          </h1>
          <p className="text-gray-600">
            Email: <span className="font-medium text-gray-800">{user?.email}</span>
          </p>
        </div>
      </div>
    </div>
  );
};

export default Home;
