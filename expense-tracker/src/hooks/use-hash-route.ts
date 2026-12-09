import { useCallback, useEffect, useState } from 'react';
import { parseHash, routeToHash, type Navigate, type Route } from '@/app/router';

/** route ปัจจุบันจาก hash ของ URL (ลิงก์ตรง เช่น #detail-3) และฟังก์ชันเปลี่ยนหน้า */
export function useHashRoute(): [Route, Navigate] {
  const [route, setRoute] = useState<Route>(() => parseHash(window.location.hash));

  useEffect(() => {
    const onChange = () => setRoute(parseHash(window.location.hash));
    window.addEventListener('hashchange', onChange);
    return () => window.removeEventListener('hashchange', onChange);
  }, []);

  const navigate = useCallback<Navigate>((next) => {
    const hash = routeToHash(next);
    setRoute(next);
    if (window.location.hash !== hash) window.location.hash = hash;
    window.scrollTo(0, 0);
  }, []);

  return [route, navigate];
}
