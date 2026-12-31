import { useEffect } from 'react';
import { Link, Outlet, useLocation } from 'react-router-dom';
import Navbar from './Navbar';

export default function Layout() {
  const { pathname } = useLocation();
  useEffect(() => { window.scrollTo(0, 0); }, [pathname]);
  return (
    <div className="min-h-screen flex flex-col">
      <a href="#content" className="sr-only focus:not-sr-only">Skip to content</a>
      <Navbar key={pathname} />
      <main id="content" className={pathname === '/' ? 'grow' : 'wrap grow py-10'}>
        <Outlet />
      </main>
      <footer>
        <div className="wrap flex flex-wrap gap-5 items-center">
          <strong className="mr-auto">© {new Date().getFullYear()} GovAnalytics</strong>
          <Link to="/ministries">Ministries</Link>
          <Link to="/leaderboard">Leaderboard</Link>
          <a href="#content">Back to top ↑</a>
        </div>
      </footer>
    </div>
  );
}