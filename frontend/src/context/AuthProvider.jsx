import { useState } from 'react';
import { AuthContext } from './AuthContext';
import { portalFor } from '../utils/roles';
import api, { readUser } from '../utils/api';

export function AuthProvider({ children }) {
  const [user, setUser] = useState(readUser);

  async function authenticate(path, payload) {
    const { data } = await api.post(path, payload);
    if (payload.role && portalFor(data.role)?.role !== payload.role) {
      throw new Error('This account belongs to a different role. Select the matching sign-in option.');
    }
    if (data.token) {
      sessionStorage.setItem('user', JSON.stringify(data));
      setUser(data);
    }
    return data;
  }

  const login = (email, password, role) => authenticate('/auth/login', { email, password, role });
  const register = (name, email, password) => authenticate('/auth/register', { name, email, password });

  function logout() {
    sessionStorage.removeItem('user');
    setUser(null);
  }

  return <AuthContext.Provider value={{ user, login, register, logout }}>{children}</AuthContext.Provider>;
}
