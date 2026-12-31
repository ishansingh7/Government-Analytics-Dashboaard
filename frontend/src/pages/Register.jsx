import React, { useState, useContext } from 'react';
import { useNavigate, useLocation, Link, Navigate } from 'react-router-dom';
import { AuthContext } from '../context/AuthContext';
import { Landmark } from 'lucide-react';
import PasswordInput from '../components/PasswordInput';

const Register = () => {
  const [formData, setFormData] = useState({
    name: '',
    email: '',
    password: '',
    confirmPassword: ''
  });
  const [error, setError] = useState('');
  const { register, user } = useContext(AuthContext);
  const { state } = useLocation();
  const [busy, setBusy] = useState(false);
  const navigate = useNavigate();

  if (user) return <Navigate to="/dashboard" replace/>;
  const handleChange = (e) => {
    setFormData({ ...formData, [e.target.name]: e.target.value });
  };

  const handleSubmit = async (e) => {
    e.preventDefault();
    setError('');

    if (formData.password !== formData.confirmPassword) {
      return setError('Passwords do not match');
    }

    setBusy(true);
    try {
      const account = await register(formData.name, formData.email, formData.password);
      navigate(account.role === 'citizen' && state?.from === '/submit-complaint' ? state.from : '/dashboard', { replace: true });
    } catch (err) {
      setBusy(false);
      setError(err.response?.data?.message || 'Registration failed.');
    }
  };

  return (
    <div className="auth flex items-center justify-center bg-gray-50 py-12 px-4 sm:px-6 lg:px-8">
      <div className="max-w-md w-full space-y-8 bg-white p-6 sm:p-10 rounded-xl shadow-lg border border-gray-100">
        <div>
          <div className="flex justify-center text-primary">
            <Landmark className="h-10 w-10" />
          </div>
          <h2 className="mt-6 text-center text-3xl font-extrabold text-gray-900">
            Create a citizen account
          </h2>
          <p className="mt-2 text-center text-sm text-gray-600">
            Already have an account?{' '}
            <Link state={state} to="/login" className="font-medium text-primary hover:text-blue-500 transition">
              Sign in here
            </Link>
          </p>
        </div>
        <form className="mt-8 space-y-6" onSubmit={handleSubmit}>
          {error && (
            <div className="bg-red-50 border-l-4 border-red-400 p-4 mb-4">
              <div className="flex">
                <div className="ml-3">
                  <p className="text-sm text-red-700">{error}</p>
                </div>
              </div>
            </div>
          )}
          <div className="rounded-md shadow-sm -space-y-px">
            <div>
              <input
                name="name"
                type="text"
                required
                className="appearance-none rounded-none relative block w-full px-3 py-3 border border-gray-300 placeholder-gray-500 text-gray-900 rounded-t-lg focus:outline-none focus:ring-primary focus:border-primary focus:z-10 sm:text-sm"
                aria-label="Full Name" placeholder="Full Name"
                value={formData.name}
                onChange={handleChange}
              />
            </div>
            <div>
              <input
                name="email"
                type="email" autoComplete="email"
                required
                className="appearance-none rounded-none relative block w-full px-3 py-3 border border-gray-300 placeholder-gray-500 text-gray-900 focus:outline-none focus:ring-primary focus:border-primary focus:z-10 sm:text-sm"
                aria-label="Email address" placeholder="Email address"
                value={formData.email}
                onChange={handleChange}
              />
            </div>
            <div>
              <PasswordInput
                name="password"
                autoComplete="new-password"
                required
                className="appearance-none rounded-none relative block w-full px-3 py-3 border border-gray-300 placeholder-gray-500 text-gray-900 focus:outline-none focus:ring-primary focus:border-primary focus:z-10 sm:text-sm"
                aria-label="Password" placeholder="Password"
                value={formData.password}
                onChange={handleChange}
              />
            </div>
            <div>
              <PasswordInput
                name="confirmPassword"
                autoComplete="new-password"
                required
                className="appearance-none rounded-none relative block w-full px-3 py-3 border border-gray-300 placeholder-gray-500 text-gray-900 focus:outline-none focus:ring-primary focus:border-primary focus:z-10 sm:text-sm"
                aria-label="Confirm Password" placeholder="Confirm Password"
                value={formData.confirmPassword}
                onChange={handleChange}
              />
            </div>
          </div>

          <div>
            <button
              type="submit" disabled={busy}
              className="group relative w-full flex justify-center items-center py-3 px-4 rounded-lg text-sm font-semibold text-white bg-[#2E4897] hover:bg-[#1f3575] focus:outline-none focus:ring-2 focus:ring-offset-2 focus:ring-[#2E4897] transition duration-200 shadow-md"
            >
              {busy ? 'Please wait...' : 'Register'}
            </button>
          </div>
        </form>
      </div>
    </div>
  );
};

export default Register;
