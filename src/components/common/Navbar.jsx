import { Link } from 'react-router-dom';
import { useDispatch, useSelector } from 'react-redux';
import { logoutUser } from '../../features/auth/authSlice';

function Navbar() {
  const dispatch = useDispatch();
  const currentUser = useSelector((state) => state.auth.currentUser);

  const handleLogout = () => {
    dispatch(logoutUser());
    window.location.replace('/login');
  };

  return (
    <header className="border-b bg-white">
      <div className="mx-auto flex max-w-7xl flex-wrap items-center justify-between gap-3 px-5 py-4">
        <Link to="/dashboard" className="text-2xl font-bold text-emerald-600">SplitEase</Link>
        <nav className="flex flex-wrap items-center gap-4 text-sm text-gray-600">
          <span>Welcome, {currentUser?.name || 'User'}</span>
          <Link to="/profile" className="hover:text-emerald-600">Profile</Link>
          <button type="button" onClick={handleLogout} className="font-semibold text-red-500 hover:text-red-700">Logout</button>
        </nav>
      </div>
    </header>
  );
}

export default Navbar;
