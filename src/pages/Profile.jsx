
import { useEffect, useState } from 'react';
import { useDispatch, useSelector } from 'react-redux';
import { updateProfile } from '../features/auth/authSlice';
import { User, Mail, Save, UserRound } from 'lucide-react';

function Profile() {
  const dispatch = useDispatch();

  const currentUser = useSelector(
    (state) => state.auth.currentUser
  );

  const [name, setName] = useState(currentUser?.name || '');
  const [message, setMessage] = useState('');
  const [error, setError] = useState('');

  useEffect(() => {
    setName(currentUser?.name || '');
  }, [currentUser]);

  const handleSubmit = (e) => {
    e.preventDefault();

    if (!name.trim()) {
      setError('Name cannot be empty');
      setMessage('');
      return;
    }

    dispatch(updateProfile({ name }));

    setName(name.trim());
    setError('');
    setMessage('Profile updated successfully!');
  };

  if (!currentUser) {
    return <p className="p-6">Please login to view your profile.</p>;
  }

  return (
    <div className="min-h-screen bg-gray-50 px-4 py-8 sm:px-6">
      <div className="mx-auto max-w-xl">

        <div className="mb-6">
          <h1 className="text-2xl font-bold text-gray-900">
            My Profile
          </h1>
          <p className="mt-1 text-sm text-gray-500">
            View and manage your account details.
          </p>
        </div>

        <div className="rounded-xl border border-gray-200 bg-white p-6 shadow-sm">

          <div className="mb-6 flex flex-col items-center">
            <div className="flex h-20 w-20 items-center justify-center rounded-full bg-emerald-100">
              <UserRound size={38} className="text-emerald-600" />
            </div>

            <h2 className="mt-3 text-lg font-semibold text-gray-900">
              {currentUser.name}
            </h2>

            <p className="text-sm text-gray-500">
              {currentUser.email}
            </p>
          </div>

          <form onSubmit={handleSubmit}>

            <div className="mb-5">
              <label className="mb-2 block text-sm font-medium text-gray-700">
                Full Name
              </label>

              <div className="relative">
                <User
                  size={18}
                  className="absolute left-3 top-3.5 text-gray-400"
                />

                <input
                  type="text"
                  value={name}
                  onChange={(e) => {
                    setName(e.target.value);
                    setError('');
                    setMessage('');
                  }}
                  placeholder="Enter your name"
                  className="w-full rounded-lg border border-gray-300 py-3 pl-10 pr-3 outline-none focus:border-emerald-500 focus:ring-2 focus:ring-emerald-100"
                />
              </div>
            </div>

            <div className="mb-6">
              <label className="mb-2 block text-sm font-medium text-gray-700">
                Email Address
              </label>

              <div className="relative">
                <Mail
                  size={18}
                  className="absolute left-3 top-3.5 text-gray-400"
                />

                <input
                  type="email"
                  value={currentUser.email}
                  readOnly
                  className="w-full cursor-not-allowed rounded-lg border border-gray-200 bg-gray-100 py-3 pl-10 pr-3 text-gray-500 outline-none"
                />
              </div>

              <p className="mt-1 text-xs text-gray-400">
                Email address cannot be changed.
              </p>
            </div>

            {error && (
              <p className="mb-4 text-sm text-red-600">
                {error}
              </p>
            )}

            {message && (
              <p className="mb-4 text-sm text-emerald-600">
                {message}
              </p>
            )}

            <button
              type="submit"
              className="flex w-full items-center justify-center gap-2 rounded-lg bg-emerald-600 py-3 font-semibold text-white transition hover:bg-emerald-700"
            >
              <Save size={18} />
              Save Changes
            </button>

          </form>
        </div>
      </div>
    </div>
  );
}

export default Profile;
