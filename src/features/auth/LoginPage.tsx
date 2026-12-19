import { useEffect, useState } from 'react';
import { Link, useLocation, useNavigate, useSearchParams } from 'react-router-dom';
import { useForm } from 'react-hook-form';
import { zodResolver } from '@hookform/resolvers/zod';
import { z } from 'zod';
import {
  AlertCircle,
  ArrowLeft,
  ArrowUpRight,
  Eye,
  EyeOff,
  Info,
  Loader2,
  Lock,
  ShieldCheck,
} from 'lucide-react';
import { LYRA_MEDIA } from '@/assets/mediaRegistry';
import { toast } from 'sonner';
import { BrandLogo } from '@/components/common/BrandLogo';
import { TopographicBackdrop } from '@/components/common/HumanitarianIcons';
import { Badge } from '@/components/ui/badge';
import { Button } from '@/components/ui/button';
import { Input } from '@/components/ui/input';
import { Label } from '@/components/ui/label';
import { ROLE_HOME_ROUTES } from '@/constants';
import { services } from '@/services';
import { DEMO_ACCOUNT_CREDENTIALS } from '@/services/mocks/mockSeed';
import { useAuthStore } from '@/stores/authStore';
import { cn } from '@/utils/cn';

const loginSchema = z.object({
  email: z.string().email('Enter a valid email address'),
  password: z.string().min(4, 'Password must be at least 4 characters'),
  rememberMe: z.boolean().optional(),
});

type LoginFormValues = z.infer<typeof loginSchema>;

export function LoginPage() {
  const navigate = useNavigate();
  const location = useLocation();
  const [searchParams] = useSearchParams();
  const setSession = useAuthStore((s) => s.setSession);
  const sessionExpiredReason = useAuthStore((s) => s.sessionExpiredReason);

  const [showPassword, setShowPassword] = useState(false);
  const [authError, setAuthError] = useState<string | null>(null);
  const [selectedDemoEmail, setSelectedDemoEmail] = useState<string | null>(null);

  const {
    register,
    handleSubmit,
    setValue,
    formState: { errors, isSubmitting },
  } = useForm<LoginFormValues>({
    resolver: zodResolver(loginSchema),
    defaultValues: {
      email: '',
      password: '',
      rememberMe: false,
    },
  });

  useEffect(() => {
    if (!services.isMockMode) return;
    const requestedRole = searchParams.get('role')?.toUpperCase();
    if (!requestedRole) return;
    const match = DEMO_ACCOUNT_CREDENTIALS.find((c) => c.role === requestedRole);
    if (match) {
      setValue('email', match.email, { shouldValidate: true });
      setValue('password', 'LyraDemo@2026', { shouldValidate: true });
      setSelectedDemoEmail(match.email);
    }
  }, [searchParams, setValue]);

  const onSubmit = async (values: LoginFormValues) => {
    setAuthError(null);
    try {
      const session = await services.auth.login(values);
      setSession(session);
      toast.success(`Signed in as ${session.user.fullName}`);

      const from = (location.state as { from?: string } | null)?.from;
      const destination =
        from && from !== '/login' ? from : ROLE_HOME_ROUTES[session.role];
      navigate(destination, { replace: true });
    } catch (err) {
      const message =
        (err as { message?: string })?.message ||
        'Authentication failed. Verify your credentials and try again.';
      setAuthError(message);
    }
  };

  const fillDemoAccount = (email: string) => {
    setValue('email', email, { shouldValidate: true });
    setValue('password', 'LyraDemo@2026', { shouldValidate: true });
    setSelectedDemoEmail(email);
    setAuthError(null);
  };

  return (
    <div className="min-h-screen bg-background text-foreground lg:grid lg:grid-cols-12">
      {/* LEFT BRANDED VISUAL PANEL */}
      <aside className="relative flex flex-col justify-between overflow-hidden bg-lyra-forest px-6 py-8 text-lyra-ivory sm:px-10 sm:py-10 lg:col-span-6 lg:min-h-screen lg:px-12 lg:py-12">
        <div className="absolute inset-0">
          <img
            src={LYRA_MEDIA.fieldCoordination.src}
            alt={LYRA_MEDIA.fieldCoordination.alt}
            className="h-full w-full object-cover opacity-28 mix-blend-luminosity"
          />
          <div
            className="absolute inset-0 bg-gradient-to-br from-[#101C24]/95 via-[#12372A]/88 to-[#12372A]/80"
            aria-hidden="true"
          />
        </div>
        <TopographicBackdrop className="absolute -bottom-16 -right-24 h-[420px] w-[620px] text-lyra-ivory opacity-70" />

        <div className="relative z-10 flex items-center justify-between gap-4">
          <Link to="/" aria-label="Return to LYRA home">
            <BrandLogo lightText showTagline />
          </Link>
          <Button
            asChild
            variant="ghost"
            size="sm"
            className="text-lyra-ivory/85 hover:bg-white/10 hover:text-white"
          >
            <Link to="/">
              <ArrowLeft className="h-3.5 w-3.5" />
              Public Site
            </Link>
          </Button>
        </div>

        <div className="relative z-10 my-10 space-y-6 lg:my-0">
          <Badge variant="amber" className="border-amber-300/35 bg-amber-400/15 text-lyra-amber">
            {services.isMockMode ? 'Demonstration Access Mode' : 'Live Spring Boot Auth'}
          </Badge>
          <h1 className="font-editorial text-3xl font-semibold leading-[1.12] text-white sm:text-4xl lg:text-[42px]">
            Humanity, intelligently connected when communities depend on clarity.
          </h1>
          <p className="max-w-lg text-sm leading-relaxed text-lyra-sage sm:text-base">
            Sign in to access your role-authorized humanitarian command desk, partner resource
            inventory, field dispatch missions, or governance oversight controls.
          </p>

          <div className="rounded-2xl border border-white/15 bg-white/8 p-5 backdrop-blur-md">
            <div className="flex items-center gap-2 text-xs font-semibold uppercase tracking-wider text-lyra-amber">
              <ShieldCheck className="h-4 w-4" />
              <span>Security & Role Integrity</span>
            </div>
            <ul className="mt-3 space-y-2 text-xs text-lyra-ivory/85">
              <li className="flex items-start gap-2">
                <Lock className="mt-0.5 h-3.5 w-3.5 shrink-0 text-lyra-emerald" />
                <span>
                  Roles are enforced strictly by the authentication response (
                  <code className="text-lyra-amber">POST /api/auth/login</code>) — unauthorized
                  role switching is never permitted.
                </span>
              </li>
              <li>
                • Affected community members do not require login credentials to request relief.
              </li>
            </ul>
            <div className="mt-4">
              <Button
                asChild
                variant="outline"
                size="sm"
                className="border-white/25 bg-white/10 text-white hover:bg-white/20 hover:text-white"
              >
                <Link to="/report-need">
                  Open Community Need Form (No Login)
                  <ArrowUpRight className="h-3.5 w-3.5" />
                </Link>
              </Button>
            </div>
          </div>
        </div>

        <p className="relative z-10 hidden text-[11px] text-lyra-sage/80 lg:block">
          {LYRA_MEDIA.fieldCoordination.caption}
        </p>
      </aside>

      {/* RIGHT AUTHENTICATION WORKSPACE */}
      <main className="flex flex-col justify-center px-4 py-10 sm:px-8 lg:col-span-6 lg:px-14 lg:py-12">
        <div className="mx-auto w-full max-w-md space-y-6">
          <div className="space-y-1.5">
            <p className="text-xs font-semibold uppercase tracking-[0.14em] text-lyra-emerald">
              Operations & Partner Portal
            </p>
            <h2 className="font-display text-2xl font-bold tracking-tight text-foreground sm:text-3xl">
              Operations & Partner Sign In
            </h2>
            <p className="text-sm text-muted-foreground">
              Enter your registered organizational email and password.
            </p>
          </div>

          {sessionExpiredReason && (
            <div
              role="alert"
              className="flex items-start gap-2.5 rounded-xl border border-amber-300/70 bg-amber-50 p-3.5 text-xs text-amber-950 dark:border-amber-900 dark:bg-amber-950/40 dark:text-amber-200"
            >
              <Info className="mt-0.5 h-4 w-4 shrink-0" />
              <span>{sessionExpiredReason}</span>
            </div>
          )}

          {authError && (
            <div
              role="alert"
              className="flex items-start gap-2.5 rounded-xl border border-red-200 bg-red-50 p-3.5 text-xs text-red-700 dark:border-red-900 dark:bg-red-950/40 dark:text-red-300"
            >
              <AlertCircle className="mt-0.5 h-4 w-4 shrink-0" />
              <span>{authError}</span>
            </div>
          )}

          <form
            onSubmit={handleSubmit(onSubmit)}
            className="space-y-4 rounded-2xl border border-border bg-card p-6 shadow-card"
            noValidate
          >
            <div className="space-y-2">
              <Label htmlFor="login-email">Email Address</Label>
              <Input
                id="login-email"
                type="email"
                autoComplete="email"
                placeholder="name@organization.org"
                {...register('email')}
              />
              {errors.email && (
                <p className="text-xs text-lyra-critical">{errors.email.message}</p>
              )}
            </div>

            <div className="space-y-2">
              <Label htmlFor="login-password">Password</Label>
              <div className="relative">
                <Input
                  id="login-password"
                  type={showPassword ? 'text' : 'password'}
                  autoComplete="current-password"
                  placeholder="Enter password"
                  className="pr-10"
                  {...register('password')}
                />
                <button
                  type="button"
                  onClick={() => setShowPassword((v) => !v)}
                  aria-label={showPassword ? 'Hide password' : 'Show password'}
                  className="absolute right-3 top-1/2 -translate-y-1/2 text-muted-foreground hover:text-foreground"
                >
                  {showPassword ? (
                    <EyeOff className="h-4 w-4" />
                  ) : (
                    <Eye className="h-4 w-4" />
                  )}
                </button>
              </div>
              {errors.password && (
                <p className="text-xs text-lyra-critical">{errors.password.message}</p>
              )}
            </div>

            <label className="flex items-center gap-2 text-xs text-muted-foreground">
              <input
                type="checkbox"
                className="h-4 w-4 rounded accent-lyra-emerald"
                {...register('rememberMe')}
              />
              <span>Remember session preferences (when supported by backend)</span>
            </label>

            <Button
              type="submit"
              variant="teal"
              size="lg"
              className="w-full"
              disabled={isSubmitting}
            >
              {isSubmitting && <Loader2 className="h-4 w-4 animate-spin" />}
              {isSubmitting ? 'Verifying Credentials...' : 'Sign In to Workspace'}
            </Button>
          </form>

          {services.isMockMode && (
            <div className="space-y-3 rounded-2xl border border-lyra-emerald/30 bg-emerald-50/40 p-5 dark:border-emerald-900/60 dark:bg-emerald-950/20">
              <div className="flex items-center justify-between">
                <div>
                  <h3 className="font-display text-sm font-bold text-foreground">
                    Demo Preview Accounts
                  </h3>
                  <p className="text-[11px] text-muted-foreground">
                    Click a role below to fill its demo credentials (Mock Mode only).
                  </p>
                </div>
                <Badge variant="teal">4 Roles</Badge>
              </div>

              <div className="grid gap-2">
                {DEMO_ACCOUNT_CREDENTIALS.map((acc) => {
                  const isPicked = selectedDemoEmail === acc.email;
                  return (
                    <button
                      key={acc.email}
                      type="button"
                      onClick={() => fillDemoAccount(acc.email)}
                      className={cn(
                        'flex items-center justify-between gap-2 rounded-xl border bg-card px-3.5 py-2.5 text-left transition-all',
                        isPicked
                          ? 'border-lyra-emerald ring-1 ring-lyra-emerald'
                          : 'border-border hover:border-lyra-emerald/60'
                      )}
                    >
                      <div className="min-w-0">
                        <p className="text-xs font-semibold text-foreground">{acc.label}</p>
                        <p className="truncate text-[11px] text-muted-foreground">
                          {acc.demoNote}
                        </p>
                      </div>
                      <span className="shrink-0 font-mono text-[11px] font-medium text-lyra-emerald">
                        {acc.email}
                      </span>
                    </button>
                  );
                })}
              </div>
            </div>
          )}
        </div>
      </main>
    </div>
  );
}
