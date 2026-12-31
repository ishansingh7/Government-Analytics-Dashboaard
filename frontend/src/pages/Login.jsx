import React, { useState, useContext } from 'react';
import { useNavigate, useLocation, useSearchParams, Link, Navigate } from 'react-router-dom';
import { AuthContext } from '../context/AuthContext';
import { portals, portalFor } from '../utils/roles';
import { Landmark } from 'lucide-react';
import PasswordInput from '../components/PasswordInput';

const Login = () => {
  const [email, setEmail] = useState('');
  const [password, setPassword] = useState('');
  const [error, setError] = useState('');
  const { user, login } = useContext(AuthContext);
  const { state } = useLocation();
  const [busy, setBusy] = useState(false);
  const navigate = useNavigate();

  const [params, setParams] = useSearchParams();
  const selected = portalFor(params.get('role')) || portals[0];
  if (user) return <Navigate to="/dashboard" replace/>;

  const handleSubmit = async (e) => {
    e.preventDefault();
    setError('');
    setBusy(true);
    try {
      const account = await login(email, password, selected.role);
      navigate(account.role === 'citizen' && state?.from === '/submit-complaint' ? state.from : '/dashboard', { replace: true });
    } catch (err) {
      setBusy(false);
      setError(err.response?.data?.message || err.message);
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
            {selected.title} sign in
          </h2>
          <div className="portal-options" aria-label="Account role">
            {portals.map(p => <button key={p.role} disabled={busy} aria-pressed={selected === p} onClick={() => {
              setParams({ role: p.role }, { state, replace: true });
              setPassword('');
              setError('');
            }}>{p.title}</button>)}
          </div>
          {selected.role === 'citizen' ? <p className="mt-2 text-center text-sm text-gray-600">
            New to GovAnalytics?{' '}
            <Link state={state} to="/register" className="font-medium text-primary hover:text-blue-500 transition">
              Create an account
            </Link>
          </p> : <p className="text-center text-sm text-slate-500">Use your assigned administrator credentials.</p>}
        </div>
        <form className="mt-8 space-y-6" onSubmit={handleSubmit}>
           {error && (
            <div className="bg-red-50 border-l-4 border-red-400 p-4 mb-4">
              <div className="flex">
                <div className="ml-3">
                  <p role="alert" className="text-sm text-red-700">{error}</p>
                </div>
              </div>
            </div>
          )}
          <div className="rounded-md shadow-sm -space-y-px">
            <div>
              <input
                id="email-address"
                name="email"
                type="email" autoComplete="email"
                required
                className="appearance-none rounded-none relative block w-full px-3 py-3 border border-gray-300 placeholder-gray-500 text-gray-900 rounded-t-lg focus:outline-none focus:ring-primary focus:border-primary focus:z-10 sm:text-sm"
                aria-label="Email address" placeholder="Email address"
                value={email}
                onChange={(e) => setEmail(e.target.value)}
              />
            </div>
            <div>
              <PasswordInput
                id="password"
                name="password"
                autoComplete="current-password"
                required
                className="appearance-none rounded-none relative block w-full px-3 py-3 border border-gray-300 placeholder-gray-500 text-gray-900 rounded-b-lg focus:outline-none focus:ring-primary focus:border-primary focus:z-10 sm:text-sm"
                aria-label="Password" placeholder="Password"
                value={password}
                onChange={(e) => setPassword(e.target.value)}
              />
            </div>
          </div>

          <div>
            <button
              type="submit" disabled={busy}
              className="group relative w-full flex justify-center items-center py-3 px-4 rounded-lg text-sm font-semibold text-white bg-[#2E4897] hover:bg-[#1f3575] focus:outline-none focus:ring-2 focus:ring-offset-2 focus:ring-[#2E4897] transition duration-200 shadow-md"
            >
              {busy ? 'Please wait...' : 'Sign in'}
            </button>
          </div>
        </form>
      </div>
    </div>
  );
};

export default Login;
