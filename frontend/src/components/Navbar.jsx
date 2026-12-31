import { useContext, useEffect, useRef, useState } from 'react';
import { Link, NavLink } from 'react-router-dom';
import { AuthContext } from '../context/AuthContext';
import { portals, portalFor } from '../utils/roles';
import { Landmark, Menu, X, LogOut, UserRound, ChevronDown, ExternalLink, ShieldCheck } from 'lucide-react';

export default function Navbar() {
  const { user, logout } = useContext(AuthContext);
  const [open, setOpen] = useState(false);
  const [accounts, setAccounts] = useState(false);
  const container = useRef(null);
  const active = portalFor(user?.role);
  function close() {
    setOpen(false);
    setAccounts(false);
  }
  useEffect(() => {
    document.title = active ? active.title + ' | GovAnalytics' : 'GovAnalytics | Public Grievance Dashboard';
    const outside = e => { if (!container.current?.contains(e.target)) close(); };
    document.addEventListener('pointerdown', outside);
    return () => document.removeEventListener('pointerdown', outside);
  }, [active]);

  return (
    <header ref={container} className="mast" onKeyDown={e => { if (e.key === 'Escape') close(); }}>
      <div className="wrap">
        <Link to="/" className="brand" onClick={close}>
          <Landmark size={34} strokeWidth={2.1}/><span>Gov<b>Analytics</b></span>
        </Link>
        <button className="menu" aria-expanded={open} aria-label="Navigation menu" onClick={() => { setOpen(!open); setAccounts(false); }}>
          {open ? <X/> : <Menu/>}
        </button>
        <nav className={open ? 'expanded' : ''} onClick={e => { if (e.target.closest('a')) close(); }}>
          <NavLink to="/">Overview</NavLink>
          <NavLink to="/ministries">Ministries</NavLink>
          <NavLink to="/leaderboard">Leaderboard</NavLink>
          <div className="relative">
            <button className="plain" aria-expanded={accounts} aria-controls="account-menu" onClick={() => setAccounts(!accounts)}>
              <UserRound size={17}/>{user ? 'Add account' : 'Sign in'}<ChevronDown size={15}/>
            </button>
            {accounts && <div id="account-menu" className="panel account-menu">
              {user && <div className="account-name">{user.name} · {active?.title}</div>}
              <p>Sign in in a new tab</p>
              {portals.map(({ role, title, description }) =>
                <a key={role} href={'/login?role=' + role} target="_blank" rel="noopener noreferrer">
                  {role === 'citizen' ? <UserRound/> : role === 'ministry_admin' ? <Landmark/> : <ShieldCheck/>}
                  <span>{title}<small>{description}</small></span><ExternalLink size={15}/>
                </a>)}
              {user && <button className="plain" onClick={() => { logout(); window.location.replace('/'); }}><LogOut size={16}/>Sign out of this tab</button>}
            </div>}
          </div>
          {user ? <Link to="/dashboard" className="action" title={user.name}>{active?.title} dashboard</Link>
            : <Link to="/register" className="action">Register</Link>}
        </nav>
      </div>
    </header>
  );
}
