
import { createContext, useCallback, useContext, useEffect, useState } from 'react';

const SidebarContext = createContext();

const MOBILE_BP = 768; // px

export function SidebarProvider({ children }) {
  const [collapsed,   setCollapsed]   = useState(false);
  const [mobileOpen,  setMobileOpen]  = useState(false);
  const [isMobile,    setIsMobile]    = useState(() => window.innerWidth <= MOBILE_BP);

  // Track viewport width
  useEffect(() => {
    const onResize = () => {
      const mobile = window.innerWidth <= MOBILE_BP;
      setIsMobile(mobile);
      // Auto-close drawer when resizing back to desktop
      if (!mobile) setMobileOpen(false);
    };
    window.addEventListener('resize', onResize);
    return () => window.removeEventListener('resize', onResize);
  }, []);

  const toggleMobile  = useCallback(() => setMobileOpen(o => !o), []);
  const closeMobile   = useCallback(() => setMobileOpen(false), []);

  return (
    <SidebarContext.Provider
      value={{ collapsed, setCollapsed, mobileOpen, toggleMobile, closeMobile, isMobile }}
    >
      {children}
    </SidebarContext.Provider>
  );
}

export function useSidebar() {
  return useContext(SidebarContext);
}
