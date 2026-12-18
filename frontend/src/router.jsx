import { createContext, useContext, useEffect, useMemo, useState } from "react";

const RouterContext = createContext(null);
const ParamsContext = createContext({});

export function BrowserRouter({ children }) {
  const [location, setLocation] = useState(() => window.location.pathname + window.location.search);

  useEffect(() => {
    const update = () => setLocation(window.location.pathname + window.location.search);
    window.addEventListener("popstate", update);
    return () => window.removeEventListener("popstate", update);
  }, []);

  const navigate = (to, options = {}) => {
    if (options.replace) window.history.replaceState({}, "", to);
    else window.history.pushState({}, "", to);
    setLocation(window.location.pathname + window.location.search);
    window.scrollTo(0, 0);
  };

  const value = useMemo(() => ({ location, navigate }), [location]);
  return <RouterContext.Provider value={value}>{children}</RouterContext.Provider>;
}

export function useNavigate() {
  const context = useContext(RouterContext);
  if (!context) throw new Error("useNavigate must be used inside BrowserRouter");
  return context.navigate;
}

export function Link({ to, onClick, children, ...props }) {
  const navigate = useNavigate();
  return (
    <a
      href={to}
      {...props}
      onClick={(event) => {
        onClick?.(event);
        if (event.defaultPrevented || event.button !== 0 || event.metaKey || event.ctrlKey || event.shiftKey || event.altKey) return;
        event.preventDefault();
        navigate(to);
      }}
    >
      {children}
    </a>
  );
}

function matchPath(pattern, pathname) {
  if (pattern === "*") return {};
  const expected = pattern.split("/").filter(Boolean);
  const actual = pathname.split("/").filter(Boolean);
  if (expected.length !== actual.length) return null;
  const params = {};
  for (let index = 0; index < expected.length; index += 1) {
    const part = expected[index];
    if (part.startsWith(":")) params[part.slice(1)] = decodeURIComponent(actual[index]);
    else if (part !== actual[index]) return null;
  }
  return params;
}

export function Route() {
  return null;
}

export function Routes({ children }) {
  const context = useContext(RouterContext);
  if (!context) throw new Error("Routes must be used inside BrowserRouter");
  const pathname = context.location.split("?")[0];
  const routes = Array.isArray(children) ? children : [children];
  for (const route of routes) {
    if (!route) continue;
    const params = matchPath(route.props.path, pathname);
    if (params !== null) {
      return <ParamsContext.Provider value={params}>{route.props.element}</ParamsContext.Provider>;
    }
  }
  return null;
}

export function useParams() {
  return useContext(ParamsContext);
}

export function useSearchParams() {
  const context = useContext(RouterContext);
  const query = context.location.split("?")[1] || "";
  return [new URLSearchParams(query)];
}

export function Navigate({ to, replace = false }) {
  const navigate = useNavigate();
  useEffect(() => navigate(to, { replace }), [navigate, to, replace]);
  return null;
}
