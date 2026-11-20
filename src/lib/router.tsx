import React, {
  createContext,
  useCallback,
  useContext,
  useEffect,
  useMemo,
  useState,
} from 'react';

interface LocationState {
  pathname: string;
  search: string;
  hash: string;
  state: unknown;
}

interface RouterContextValue {
  location: LocationState;
  navigate: (to: string | number, options?: { replace?: boolean; state?: unknown }) => void;
  params: Record<string, string>;
}

const RouterContext = createContext<RouterContextValue>({
  location: {
    pathname: typeof window !== 'undefined' ? window.location.pathname : '/',
    search: typeof window !== 'undefined' ? window.location.search : '',
    hash: typeof window !== 'undefined' ? window.location.hash : '',
    state: null,
  },
  navigate: () => {},
  params: {},
});

export function BrowserRouter({ children }: { children: React.ReactNode }) {
  const [location, setLocation] = useState<LocationState>(() => ({
    pathname: window.location.pathname || '/',
    search: window.location.search || '',
    hash: window.location.hash || '',
    state: window.history.state,
  }));

  useEffect(() => {
    const handlePopState = (event: PopStateEvent) => {
      setLocation({
        pathname: window.location.pathname || '/',
        search: window.location.search || '',
        hash: window.location.hash || '',
        state: event.state,
      });
    };
    window.addEventListener('popstate', handlePopState);
    return () => window.removeEventListener('popstate', handlePopState);
  }, []);

  const navigate = useCallback(
    (to: string | number, options?: { replace?: boolean; state?: unknown }) => {
      if (typeof to === 'number') {
        window.history.go(to);
        return;
      }

      const url = new URL(to, window.location.origin);
      if (options?.replace) {
        window.history.replaceState(options?.state ?? null, '', url.pathname + url.search + url.hash);
      } else {
        window.history.pushState(options?.state ?? null, '', url.pathname + url.search + url.hash);
      }

      setLocation({
        pathname: url.pathname,
        search: url.search,
        hash: url.hash,
        state: options?.state ?? null,
      });
      window.scrollTo({ top: 0, behavior: 'smooth' });
    },
    []
  );

  const value = useMemo(
    () => ({
      location,
      navigate,
      params: {},
    }),
    [location, navigate]
  );

  return <RouterContext.Provider value={value}>{children}</RouterContext.Provider>;
}

export function useLocation(): LocationState {
  return useContext(RouterContext).location;
}

export function useNavigate() {
  return useContext(RouterContext).navigate;
}

export function useParams<T extends Record<string, string | undefined> = Record<string, string | undefined>>(): T {
  return useContext(RouterContext).params as unknown as T;
}

export function useSearchParams(): [
  URLSearchParams,
  (nextInit: Record<string, string | number | undefined | null> | URLSearchParams, options?: { replace?: boolean }) => void
] {
  const { location, navigate } = useContext(RouterContext);
  const searchParams = useMemo(() => new URLSearchParams(location.search), [location.search]);

  const setSearchParams = useCallback(
    (
      nextInit: Record<string, string | number | undefined | null> | URLSearchParams,
      options?: { replace?: boolean }
    ) => {
      let params: URLSearchParams;
      if (nextInit instanceof URLSearchParams) {
        params = nextInit;
      } else {
        params = new URLSearchParams();
        Object.entries(nextInit).forEach(([key, val]) => {
          if (val !== undefined && val !== null && String(val).trim() !== '') {
            params.set(key, String(val));
          }
        });
      }
      const queryString = params.toString();
      const target = queryString ? `${location.pathname}?${queryString}` : location.pathname;
      navigate(target, options);
    },
    [location.pathname, navigate]
  );

  return [searchParams, setSearchParams];
}

export function matchPathPattern(
  pattern: string,
  pathname: string
): { matched: boolean; params: Record<string, string> } {
  if (pattern === '*') {
    return { matched: true, params: {} };
  }

  const cleanPattern = pattern.replace(/\/+$/, '') || '/';
  const cleanPath = pathname.replace(/\/+$/, '') || '/';

  const patternParts = cleanPattern.split('/').filter(Boolean);
  const pathParts = cleanPath.split('/').filter(Boolean);

  if (patternParts.length !== pathParts.length) {
    return { matched: false, params: {} };
  }

  const params: Record<string, string> = {};

  for (let i = 0; i < patternParts.length; i++) {
    const pat = patternParts[i];
    const cur = pathParts[i];
    if (pat.startsWith(':')) {
      params[pat.slice(1)] = decodeURIComponent(cur);
    } else if (pat !== cur) {
      return { matched: false, params: {} };
    }
  }

  return { matched: true, params };
}

export interface RouteProps {
  path: string;
  element: React.ReactNode;
}

export function Route(_props: RouteProps): React.ReactElement | null {
  return null;
}

export function Routes({ children }: { children: React.ReactNode }) {
  const router = useContext(RouterContext);
  const routes = React.Children.toArray(children) as React.ReactElement<RouteProps>[];

  for (const route of routes) {
    if (!React.isValidElement(route)) continue;
    const { path, element } = route.props;
    const match = matchPathPattern(path, router.location.pathname);
    if (match.matched) {
      return (
        <RouterContext.Provider value={{ ...router, params: match.params }}>
          {element}
        </RouterContext.Provider>
      );
    }
  }

  return null;
}

export function Navigate({
  to,
  replace = true,
  state,
}: {
  to: string;
  replace?: boolean;
  state?: unknown;
}) {
  const navigate = useNavigate();
  useEffect(() => {
    navigate(to, { replace, state });
  }, [navigate, to, replace, state]);
  return null;
}

export interface LinkProps extends Omit<React.AnchorHTMLAttributes<HTMLAnchorElement>, 'href'> {
  to: string;
  replace?: boolean;
  state?: unknown;
}

export function Link({ to, replace, state, onClick, children, ...rest }: LinkProps) {
  const navigate = useNavigate();

  const handleClick = (e: React.MouseEvent<HTMLAnchorElement>) => {
    if (onClick) onClick(e);
    if (
      e.defaultPrevented ||
      e.button !== 0 ||
      e.metaKey ||
      e.altKey ||
      e.ctrlKey ||
      e.shiftKey ||
      rest.target === '_blank'
    ) {
      return;
    }
    e.preventDefault();
    navigate(to, { replace, state });
  };

  return (
    <a href={to} onClick={handleClick} {...rest}>
      {children}
    </a>
  );
}

export interface NavLinkProps extends Omit<LinkProps, 'className' | 'children'> {
  end?: boolean;
  className?: string | ((props: { isActive: boolean }) => string);
  children?: React.ReactNode | ((props: { isActive: boolean }) => React.ReactNode);
}

export function NavLink({ to, end = false, className, children, ...rest }: NavLinkProps) {
  const { pathname } = useLocation();
  const cleanTo = to.split('?')[0].replace(/\/+$/, '') || '/';
  const cleanPath = pathname.replace(/\/+$/, '') || '/';

  const isActive = end
    ? cleanPath === cleanTo
    : cleanPath === cleanTo || (cleanTo !== '/' && cleanPath.startsWith(`${cleanTo}/`));

  const computedClassName =
    typeof className === 'function' ? className({ isActive }) : className;

  const computedChildren =
    typeof children === 'function' ? children({ isActive }) : children;

  return (
    <Link to={to} className={computedClassName} {...rest}>
      {computedChildren}
    </Link>
  );
}
