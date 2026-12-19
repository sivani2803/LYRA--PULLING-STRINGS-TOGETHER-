import { useEffect, useState } from 'react';
import { Link, NavLink, useLocation, useNavigate } from 'react-router-dom';
import { ArrowUpRight, Menu, Moon, ShieldCheck, Sun, X } from 'lucide-react';
import { BrandLogo } from '@/components/common/BrandLogo';
import { Button } from '@/components/ui/button';
import { useAuthStore } from '@/stores/authStore';
import { useUIStore } from '@/stores/uiStore';
import { ROLE_HOME_ROUTES } from '@/constants';
import { cn } from '@/utils/cn';

interface PublicHeaderProps {
  transparentOverHero?: boolean;
  activeSection?: string;
}

export function PublicHeader({
  transparentOverHero = false,
  activeSection = '',
}: PublicHeaderProps) {
  const [open, setOpen] = useState(false);
  const [scrolled, setScrolled] = useState(false);
  const session = useAuthStore((s) => s.session);
  const { theme, toggleTheme } = useUIStore();
  const location = useLocation();
  const navigate = useNavigate();

  useEffect(() => {
    const onScroll = () => {
      setScrolled(window.scrollY > 36);
    };
    onScroll();
    window.addEventListener('scroll', onScroll, { passive: true });
    return () => window.removeEventListener('scroll', onScroll);
  }, []);

  const isTransparent = transparentOverHero && !scrolled && !open;

  const navItems = [
    { label: 'Home', to: '/', sectionId: 'hero' },
    { label: 'Our Mission', to: '/about', sectionId: 'mission', anchor: '#mission' },
    { label: 'How LYRA Works', to: '/how-it-works', sectionId: 'journey', anchor: '#journey' },
    { label: 'Resource Network', to: '/#ecosystem', sectionId: 'ecosystem', anchor: '#ecosystem' },
    { label: 'Impact', to: '/#impact', sectionId: 'impact', anchor: '#impact' },
    { label: 'Track Report', to: '/track-report', sectionId: 'track' },
  ];

  const handleNavClick = (
    e: React.MouseEvent<HTMLAnchorElement>,
    item: (typeof navItems)[number]
  ) => {
    setOpen(false);
    if (location.pathname === '/' && item.anchor) {
      e.preventDefault();
      const target = document.querySelector(item.anchor);
      target?.scrollIntoView({ behavior: 'smooth', block: 'start' });
    } else if (item.to.startsWith('/#') && location.pathname !== '/') {
      e.preventDefault();
      navigate('/');
      setTimeout(() => {
        document.querySelector(item.anchor!)?.scrollIntoView({ behavior: 'smooth' });
      }, 150);
    }
  };

  return (
    <header
      className={cn(
        'fixed inset-x-0 top-0 z-40 transition-all duration-300',
        isTransparent
          ? 'border-b border-white/10 bg-lyra-midnight/25 backdrop-blur-md'
          : 'border-b border-border/80 bg-background/95 shadow-sm backdrop-blur-md'
      )}
    >
      <div className="mx-auto flex h-[72px] max-w-7xl items-center justify-between gap-4 px-4 sm:px-6">
        <Link to="/" aria-label="LYRA Home" className="shrink-0 focus:outline-none">
          <BrandLogo lightText={isTransparent} />
        </Link>

        <nav className="hidden items-center gap-1 lg:flex" aria-label="Public navigation">
          {navItems.map((item) => {
            const isSectionActive =
              location.pathname === '/' && activeSection === item.sectionId;
            return (
              <NavLink
                key={item.label}
                to={item.to.startsWith('/#') ? '/' : item.to}
                onClick={(e) => handleNavClick(e, item)}
                className={({ isActive }) => {
                  const active =
                    item.to === '/'
                      ? location.pathname === '/' && (!activeSection || activeSection === 'hero')
                      : item.to.startsWith('/#')
                        ? isSectionActive
                        : isActive || isSectionActive;
                  return cn(
                    'relative whitespace-nowrap rounded-lg px-3 py-2 text-[13px] font-medium transition-colors',
                    isTransparent
                      ? active
                        ? 'bg-white/12 text-lyra-amber'
                        : 'text-lyra-ivory/85 hover:bg-white/10 hover:text-white'
                      : active
                        ? 'bg-lyra-emerald/10 text-lyra-emerald dark:text-emerald-300'
                        : 'text-muted-foreground hover:bg-muted/70 hover:text-foreground'
                  );
                }}
              >
                {item.label}
              </NavLink>
            );
          })}
        </nav>

        <div className="hidden items-center gap-2 lg:flex">
          <Button
            variant="ghost"
            size="icon"
            onClick={toggleTheme}
            aria-label="Toggle color theme"
            className={cn(
              isTransparent && 'text-lyra-ivory hover:bg-white/10 hover:text-white'
            )}
          >
            {theme === 'light' ? <Moon className="h-4 w-4" /> : <Sun className="h-4 w-4" />}
          </Button>
          <Button
            asChild
            variant={isTransparent ? 'amber' : 'teal'}
            size="sm"
            className="gap-1.5"
          >
            <Link to="/report-need">
              Report a Need
              <ArrowUpRight className="h-3.5 w-3.5" />
            </Link>
          </Button>
          {session ? (
            <Button
              asChild
              variant={isTransparent ? 'outline' : 'default'}
              size="sm"
              className={cn(
                isTransparent &&
                  'border-white/25 bg-white/10 text-white hover:bg-white/20 hover:text-white'
              )}
            >
              <Link to={ROLE_HOME_ROUTES[session.role]}>Open Dashboard</Link>
            </Button>
          ) : (
            <Button
              asChild
              variant={isTransparent ? 'outline' : 'outline'}
              size="sm"
              className={cn(
                isTransparent &&
                  'border-white/25 bg-white/10 text-white hover:bg-white/20 hover:text-white'
              )}
            >
              <Link to="/login">Sign In</Link>
            </Button>
          )}
        </div>

        <Button
          variant="ghost"
          size="icon"
          className={cn('lg:hidden', isTransparent && 'text-white hover:bg-white/10')}
          onClick={() => setOpen((v) => !v)}
          aria-label="Toggle navigation menu"
          aria-expanded={open}
        >
          {open ? <X className="h-5 w-5" /> : <Menu className="h-5 w-5" />}
        </Button>
      </div>

      {open && (
        <div className="border-t border-border bg-card px-4 py-5 shadow-elevated lg:hidden">
          <div className="flex flex-col gap-1.5">
            {navItems.map((item) => (
              <Link
                key={item.label}
                to={item.to.startsWith('/#') ? '/' : item.to}
                onClick={(e) => handleNavClick(e, item)}
                className="rounded-xl px-3 py-2.5 text-sm font-medium text-foreground hover:bg-muted"
              >
                {item.label}
              </Link>
            ))}
            <div className="mt-3 grid grid-cols-2 gap-2.5 border-t border-border pt-3">
              <Button variant="outline" size="sm" onClick={toggleTheme}>
                {theme === 'light' ? 'Dark Theme' : 'Light Theme'}
              </Button>
              <Button asChild variant="outline" size="sm">
                <Link
                  to={session ? ROLE_HOME_ROUTES[session.role] : '/login'}
                  onClick={() => setOpen(false)}
                >
                  {session ? 'Dashboard' : 'Sign In'}
                </Link>
              </Button>
              <Button asChild variant="teal" size="sm" className="col-span-2">
                <Link to="/report-need" onClick={() => setOpen(false)}>
                  Report a Humanitarian Need
                </Link>
              </Button>
            </div>
          </div>
        </div>
      )}
    </header>
  );
}

export function PublicFooter() {
  return (
    <footer className="border-t border-white/10 bg-lyra-midnight text-lyra-ivory/85">
      <div className="mx-auto grid max-w-7xl gap-10 px-4 py-14 sm:px-6 md:grid-cols-12">
        <div className="space-y-4 md:col-span-5">
          <BrandLogo lightText showTagline size="lg" />
          <p className="max-w-md text-sm leading-relaxed text-lyra-sage">
            Humanity, intelligently connected. An end-to-end humanitarian aid and resource
            coordination platform engineered for disaster relief agencies, partner NGOs, field
            coordinators, volunteers, and affected communities.
          </p>
          <div className="rounded-xl border border-amber-400/25 bg-amber-400/10 p-3.5 text-xs leading-relaxed text-amber-100">
            <strong className="text-lyra-amber">Emergency Scope Notice:</strong> LYRA coordinates
            humanitarian relief supplies and does not replace official rescue, fire, police, or
            medical emergency dispatchers. Dial <strong>112</strong> (India) in immediate
            life-threatening danger.
          </div>
        </div>

        <div className="space-y-3 text-sm md:col-span-2">
          <h4 className="font-display text-xs font-semibold uppercase tracking-[0.12em] text-lyra-sand">
            Public Access
          </h4>
          <ul className="space-y-2 text-lyra-sage">
            <li>
              <Link to="/" className="transition-colors hover:text-white">
                Home
              </Link>
            </li>
            <li>
              <Link to="/about" className="transition-colors hover:text-white">
                Our Mission
              </Link>
            </li>
            <li>
              <Link to="/how-it-works" className="transition-colors hover:text-white">
                How LYRA Works
              </Link>
            </li>
            <li>
              <Link to="/report-need" className="transition-colors hover:text-white">
                Report a Need
              </Link>
            </li>
            <li>
              <Link to="/track-report" className="transition-colors hover:text-white">
                Track & Acknowledge
              </Link>
            </li>
          </ul>
        </div>

        <div className="space-y-3 text-sm md:col-span-2">
          <h4 className="font-display text-xs font-semibold uppercase tracking-[0.12em] text-lyra-sand">
            Operations
          </h4>
          <ul className="space-y-2 text-lyra-sage">
            <li>
              <Link to="/login" className="transition-colors hover:text-white">
                Responder Sign In
              </Link>
            </li>
            <li>
              <Link to="/login?role=PARTNER" className="transition-colors hover:text-white">
                Partner NGO Portal
              </Link>
            </li>
            <li>
              <Link to="/login?role=COORDINATOR" className="transition-colors hover:text-white">
                Field Command Desk
              </Link>
            </li>
            <li>
              <Link to="/login?role=VOLUNTEER" className="transition-colors hover:text-white">
                Volunteer Dispatch
              </Link>
            </li>
          </ul>
        </div>

        <div className="space-y-3 text-sm md:col-span-3">
          <h4 className="font-display text-xs font-semibold uppercase tracking-[0.12em] text-lyra-sand">
            Governance & Trust
          </h4>
          <ul className="space-y-2 text-xs text-lyra-sage">
            <li className="flex items-start gap-2">
              <ShieldCheck className="mt-0.5 h-4 w-4 shrink-0 text-lyra-emerald" />
              <span>
                Community tracking masks phone numbers and never exposes personal reporter PII.
              </span>
            </li>
            <li>Coordination Desk: ops@lyra-relief.org</li>
            <li>Accessibility: WCAG AA keyboard & reduced-motion support</li>
            <li>Architecture: Spring Boot + MySQL REST Compatible</li>
          </ul>
        </div>
      </div>

      <div className="border-t border-white/10">
        <div className="mx-auto flex max-w-7xl flex-col items-center justify-between gap-2 px-4 py-5 text-xs text-lyra-sage sm:flex-row sm:px-6">
          <span>
            © {new Date().getFullYear()} LYRA Humanitarian Coordination Platform. Demonstration
            datasets and illustrative AI visuals are labeled clearly throughout.
          </span>
          <span className="text-[11px] text-lyra-sand/80">
            No fabricated government endorsements or claims.
          </span>
        </div>
      </div>
    </footer>
  );
}
