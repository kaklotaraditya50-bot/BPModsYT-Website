import React, { createContext, useContext, useEffect, useState, useCallback } from 'react';

const RouterContext = createContext(null);

function readLocation() {
  return { path: window.location.pathname, search: window.location.search };
}

export function RouterProvider({ children }) {
  const [loc, setLoc] = useState(readLocation);

  useEffect(() => {
    const onPop = () => setLoc(readLocation());
    window.addEventListener('popstate', onPop);
    window.addEventListener('bp:navigate', onPop);
    return () => {
      window.removeEventListener('popstate', onPop);
      window.removeEventListener('bp:navigate', onPop);
    };
  }, []);

  const navigate = useCallback((to, opts = {}) => {
    if (to === window.location.pathname + window.location.search) return;
    if (opts.replace) window.history.replaceState(null, '', to);
    else window.history.pushState(null, '', to);
    window.dispatchEvent(new Event('bp:navigate'));
  }, []);

  const value = { ...loc, navigate };
  return <RouterContext.Provider value={value}>{children}</RouterContext.Provider>;
}

export function useRouter() {
  return useContext(RouterContext);
}

export function useNavigate() {
  return useRouter().navigate;
}

export function useQuery() {
  const { search } = useRouter();
  return new URLSearchParams(search || '');
}

/** Read/write the query string: const [q, setQ] = useSearchParams() */
export function useSearchParams() {
  const { path, search, navigate } = useRouter();
  const params = new URLSearchParams(search || '');
  const setParams = (updates, opts = {}) => {
    const next = new URLSearchParams(search || '');
    Object.entries(updates).forEach(([k, v]) => {
      if (v === undefined || v === null || v === '') next.delete(k);
      else next.set(k, v);
    });
    const s = next.toString();
    navigate(path + (s ? `?${s}` : ''), { replace: opts.replace !== false });
  };
  return [params, setParams];
}

export function Link({ to, children, className, onClick, ...rest }) {
  const navigate = useNavigate();
  const handle = (e) => {
    if (e.metaKey || e.ctrlKey || e.shiftKey || e.button !== 0) return;
    e.preventDefault();
    if (onClick) onClick(e);
    navigate(to);
  };
  return (
    <a href={to} className={className} onClick={handle} {...rest}>
      {children}
    </a>
  );
}

export function matchPath(pattern, path) {
  const p = pattern.split('/').filter(Boolean);
  const t = path.split('/').filter(Boolean);
  if (p.length !== t.length) return null;
  const params = {};
  for (let i = 0; i < p.length; i++) {
    if (p[i].startsWith(':')) params[p[i].slice(1)] = decodeURIComponent(t[i]);
    else if (p[i] !== t[i]) return null;
  }
  return params;
}
