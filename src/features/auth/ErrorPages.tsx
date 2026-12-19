import { Link } from 'react-router-dom';
import { ArrowLeft, Compass, ShieldOff } from 'lucide-react';
import { PublicHeader } from '@/components/layouts/PublicShell';
import { TopographicBackdrop } from '@/components/common/HumanitarianIcons';
import { Badge } from '@/components/ui/badge';
import { Button } from '@/components/ui/button';
import { Card, CardContent } from '@/components/ui/card';
import { ROLE_HOME_ROUTES } from '@/constants';
import { useAuthStore } from '@/stores/authStore';

export function UnauthorizedPage() {
  const session = useAuthStore((s) => s.session);

  return (
    <div className="relative min-h-screen overflow-hidden bg-background text-foreground">
      <PublicHeader />
      <TopographicBackdrop className="absolute inset-0 h-full w-full text-lyra-forest opacity-50 dark:text-lyra-ivory" />
      <main className="relative z-10 mx-auto flex max-w-lg items-center justify-center px-4 pb-20 pt-36">
        <Card className="w-full border-border text-center shadow-editorial">
          <CardContent className="space-y-5 p-8 sm:p-10">
            <div className="mx-auto flex h-16 w-16 items-center justify-center rounded-2xl bg-red-500/12 text-lyra-critical">
              <ShieldOff className="h-8 w-8" />
            </div>
            <Badge variant="critical">Access Policy Enforced</Badge>
            <h1 className="font-display text-2xl font-bold">Unauthorized Access (403)</h1>
            <p className="text-sm leading-relaxed text-muted-foreground">
              Your current authenticated role does not permit access to this operational module.
            </p>
            <div className="flex flex-wrap justify-center gap-3 pt-2">
              {session ? (
                <Button asChild variant="teal">
                  <Link to={ROLE_HOME_ROUTES[session.role]}>Return to My Dashboard</Link>
                </Button>
              ) : (
                <Button asChild variant="teal">
                  <Link to="/login">Sign In</Link>
                </Button>
              )}
              <Button asChild variant="outline">
                <Link to="/">
                  <ArrowLeft className="h-4 w-4" />
                  Home
                </Link>
              </Button>
            </div>
          </CardContent>
        </Card>
      </main>
    </div>
  );
}

export function NotFoundPage() {
  const session = useAuthStore((s) => s.session);

  return (
    <div className="relative min-h-screen overflow-hidden bg-background text-foreground">
      <PublicHeader />
      <TopographicBackdrop className="absolute inset-0 h-full w-full text-lyra-forest opacity-50 dark:text-lyra-ivory" />
      <main className="relative z-10 mx-auto flex max-w-lg items-center justify-center px-4 pb-20 pt-36">
        <Card className="w-full border-border text-center shadow-editorial">
          <CardContent className="space-y-5 p-8 sm:p-10">
            <div className="mx-auto flex h-16 w-16 items-center justify-center rounded-2xl bg-lyra-forest text-lyra-amber">
              <Compass className="h-8 w-8" />
            </div>
            <Badge variant="teal">Route Not Mapped</Badge>
            <h1 className="font-editorial text-3xl font-semibold">Sector Not Found (404)</h1>
            <p className="text-sm leading-relaxed text-muted-foreground">
              The LYRA route you requested does not exist or has moved. Return to your relief
              workspace or submit a community need report.
            </p>
            <div className="flex flex-wrap justify-center gap-3 pt-2">
              <Button asChild variant="teal">
                <Link to={session ? ROLE_HOME_ROUTES[session.role] : '/'}>
                  {session ? 'Back to Dashboard' : 'Go Home'}
                </Link>
              </Button>
              <Button asChild variant="outline">
                <Link to="/report-need">Report a Need</Link>
              </Button>
            </div>
          </CardContent>
        </Card>
      </main>
    </div>
  );
}
