import { lazy, Suspense } from 'react';
import { BrowserRouter, Route, Routes } from 'react-router-dom';
import { ProtectedRoute, RoleGuard } from '@/features/auth/RouteGuards';
import { DashboardLayout } from '@/components/layouts/DashboardLayout';
import { LoadingSkeleton } from '@/components/common/StateFeedback';
import { LandingPage } from '@/features/community/LandingPage';
const AboutPage = lazy(() =>
  import('@/features/community/InfoPages').then((m) => ({ default: m.AboutPage }))
);
const HowItWorksPage = lazy(() =>
  import('@/features/community/InfoPages').then((m) => ({ default: m.HowItWorksPage }))
);
const ReportNeedPage = lazy(() =>
  import('@/features/community/ReportNeedPage').then((m) => ({ default: m.ReportNeedPage }))
);
const TrackReportPage = lazy(() =>
  import('@/features/community/TrackReportPage').then((m) => ({ default: m.TrackReportPage }))
);
const LoginPage = lazy(() =>
  import('@/features/auth/LoginPage').then((m) => ({ default: m.LoginPage }))
);
const UnauthorizedPage = lazy(() =>
  import('@/features/auth/ErrorPages').then((m) => ({ default: m.UnauthorizedPage }))
);
const NotFoundPage = lazy(() =>
  import('@/features/auth/ErrorPages').then((m) => ({ default: m.NotFoundPage }))
);

// Admin
const AdminDashboardPage = lazy(() =>
  import('@/features/admin/AdminDashboardPage').then((m) => ({
    default: m.AdminDashboardPage,
  }))
);
const AdminUsersPage = lazy(() =>
  import('@/features/admin/AdminUsersPage').then((m) => ({ default: m.AdminUsersPage }))
);
const AdminOrganizationsPage = lazy(() =>
  import('@/features/admin/AdminOrganizationsPage').then((m) => ({
    default: m.AdminOrganizationsPage,
  }))
);
const AdminCategoriesPage = lazy(() =>
  import('@/features/admin/AdminCategoriesPage').then((m) => ({
    default: m.AdminCategoriesPage,
  }))
);
const AdminServiceAreasPage = lazy(() =>
  import('@/features/admin/AdminServiceAreasPage').then((m) => ({
    default: m.AdminServiceAreasPage,
  }))
);
const AdminDuplicateReviewsPage = lazy(() =>
  import('@/features/admin/AdminDuplicateReviewsPage').then((m) => ({
    default: m.AdminDuplicateReviewsPage,
  }))
);
const AdminAuditLogsPage = lazy(() =>
  import('@/features/admin/AdminAuditLogsPage').then((m) => ({
    default: m.AdminAuditLogsPage,
  }))
);
const AdminAnalyticsPage = lazy(() =>
  import('@/features/admin/AdminAnalyticsPage').then((m) => ({
    default: m.AdminAnalyticsPage,
  }))
);

// Partner
const PartnerDashboardPage = lazy(() =>
  import('@/features/partner/PartnerDashboardPage').then((m) => ({
    default: m.PartnerDashboardPage,
  }))
);
const PartnerResourcesPage = lazy(() =>
  import('@/features/partner/PartnerResourcesPage').then((m) => ({
    default: m.PartnerResourcesPage,
  }))
);
const PartnerResourceFormPage = lazy(() =>
  import('@/features/partner/PartnerResourceFormPage').then((m) => ({
    default: m.PartnerResourceFormPage,
  }))
);
const PartnerResourceDetailPage = lazy(() =>
  import('@/features/partner/PartnerResourceDetailPage').then((m) => ({
    default: m.PartnerResourceDetailPage,
  }))
);
const PartnerAllocationsPage = lazy(() =>
  import('@/features/partner/PartnerAllocationsPage').then((m) => ({
    default: m.PartnerAllocationsPage,
  }))
);
const PartnerAnalyticsPage = lazy(() =>
  import('@/features/partner/PartnerAnalyticsPage').then((m) => ({
    default: m.PartnerAnalyticsPage,
  }))
);

// Coordinator
const CoordinatorDashboardPage = lazy(() =>
  import('@/features/coordinator/CoordinatorDashboardPage').then((m) => ({
    default: m.CoordinatorDashboardPage,
  }))
);
const CoordinatorReportsPage = lazy(() =>
  import('@/features/coordinator/CoordinatorReportsPage').then((m) => ({
    default: m.CoordinatorReportsPage,
  }))
);
const CoordinatorNeedsPage = lazy(() =>
  import('@/features/coordinator/CoordinatorNeedsPage').then((m) => ({
    default: m.CoordinatorNeedsPage,
  }))
);
const CoordinatorNeedDetailPage = lazy(() =>
  import('@/features/coordinator/CoordinatorNeedDetailPage').then((m) => ({
    default: m.CoordinatorNeedDetailPage,
  }))
);
const CoordinatorMatchingPage = lazy(() =>
  import('@/features/coordinator/CoordinatorMatchingPage').then((m) => ({
    default: m.CoordinatorMatchingPage,
  }))
);
const CoordinatorAllocationsPage = lazy(() =>
  import('@/features/coordinator/CoordinatorAllocationsPage').then((m) => ({
    default: m.CoordinatorAllocationsPage,
  }))
);
const CoordinatorAllocationDetailPage = lazy(() =>
  import('@/features/coordinator/CoordinatorAllocationDetailPage').then((m) => ({
    default: m.CoordinatorAllocationDetailPage,
  }))
);
const CoordinatorDispatchPage = lazy(() =>
  import('@/features/coordinator/CoordinatorDispatchPage').then((m) => ({
    default: m.CoordinatorDispatchPage,
  }))
);
const CoordinatorDispatchDetailPage = lazy(() =>
  import('@/features/coordinator/CoordinatorDispatchDetailPage').then((m) => ({
    default: m.CoordinatorDispatchDetailPage,
  }))
);
const CoordinatorDeliveryVerificationPage = lazy(() =>
  import('@/features/coordinator/CoordinatorDeliveryVerificationPage').then((m) => ({
    default: m.CoordinatorDeliveryVerificationPage,
  }))
);
const CoordinatorMapPage = lazy(() =>
  import('@/features/coordinator/CoordinatorMapPage').then((m) => ({
    default: m.CoordinatorMapPage,
  }))
);

// Volunteer
const VolunteerDashboardPage = lazy(() =>
  import('@/features/volunteer/VolunteerDashboardPage').then((m) => ({
    default: m.VolunteerDashboardPage,
  }))
);
const VolunteerTasksPage = lazy(() =>
  import('@/features/volunteer/VolunteerTasksPage').then((m) => ({
    default: m.VolunteerTasksPage,
  }))
);
const VolunteerTaskDetailPage = lazy(() =>
  import('@/features/volunteer/VolunteerTaskDetailPage').then((m) => ({
    default: m.VolunteerTaskDetailPage,
  }))
);
const VolunteerProofPage = lazy(() =>
  import('@/features/volunteer/VolunteerProofPage').then((m) => ({
    default: m.VolunteerProofPage,
  }))
);
const VolunteerHistoryPage = lazy(() =>
  import('@/features/volunteer/VolunteerHistoryPage').then((m) => ({
    default: m.VolunteerHistoryPage,
  }))
);

// Shared Authenticated
const NotificationsPage = lazy(() =>
  import('@/features/notifications/NotificationsPage').then((m) => ({
    default: m.NotificationsPage,
  }))
);
const ProfilePage = lazy(() =>
  import('@/features/auth/AccountPages').then((m) => ({ default: m.ProfilePage }))
);
const SettingsPage = lazy(() =>
  import('@/features/auth/AccountPages').then((m) => ({ default: m.SettingsPage }))
);

function RouteFallback() {
  return (
    <div className="mx-auto max-w-6xl p-6">
      <LoadingSkeleton rows={4} />
    </div>
  );
}

export function AppRoutes() {
  return (
    <Suspense fallback={<RouteFallback />}>
      <Routes>
        {/* Public Routes */}
        <Route path="/" element={<LandingPage />} />
        <Route path="/about" element={<AboutPage />} />
        <Route path="/how-it-works" element={<HowItWorksPage />} />
        <Route path="/report-need" element={<ReportNeedPage />} />
        <Route path="/track-report" element={<TrackReportPage />} />
        <Route path="/login" element={<LoginPage />} />
        <Route path="/unauthorized" element={<UnauthorizedPage />} />

        {/* Authenticated Routes */}
        <Route element={<ProtectedRoute />}>
          <Route element={<DashboardLayout />}>
            {/* Shared Authenticated */}
            <Route path="/notifications" element={<NotificationsPage />} />
            <Route path="/profile" element={<ProfilePage />} />
            <Route path="/settings" element={<SettingsPage />} />

            {/* Administrator */}
            <Route element={<RoleGuard allowedRoles={['ADMIN']} />}>
              <Route path="/admin/dashboard" element={<AdminDashboardPage />} />
              <Route path="/admin/users" element={<AdminUsersPage />} />
              <Route path="/admin/organizations" element={<AdminOrganizationsPage />} />
              <Route path="/admin/categories" element={<AdminCategoriesPage />} />
              <Route path="/admin/service-areas" element={<AdminServiceAreasPage />} />
              <Route
                path="/admin/duplicate-reviews"
                element={<AdminDuplicateReviewsPage />}
              />
              <Route path="/admin/audit-logs" element={<AdminAuditLogsPage />} />
              <Route path="/admin/analytics" element={<AdminAnalyticsPage />} />
            </Route>

            {/* Partner Organization */}
            <Route element={<RoleGuard allowedRoles={['PARTNER']} />}>
              <Route path="/partner/dashboard" element={<PartnerDashboardPage />} />
              <Route path="/partner/resources" element={<PartnerResourcesPage />} />
              <Route path="/partner/resources/new" element={<PartnerResourceFormPage />} />
              <Route path="/partner/resources/:id" element={<PartnerResourceDetailPage />} />
              <Route path="/partner/allocations" element={<PartnerAllocationsPage />} />
              <Route path="/partner/analytics" element={<PartnerAnalyticsPage />} />
            </Route>

            {/* Field Coordinator */}
            <Route element={<RoleGuard allowedRoles={['COORDINATOR']} />}>
              <Route path="/coordinator/dashboard" element={<CoordinatorDashboardPage />} />
              <Route path="/coordinator/reports" element={<CoordinatorReportsPage />} />
              <Route path="/coordinator/needs" element={<CoordinatorNeedsPage />} />
              <Route path="/coordinator/needs/:id" element={<CoordinatorNeedDetailPage />} />
              <Route path="/coordinator/matching" element={<CoordinatorMatchingPage />} />
              <Route path="/coordinator/allocations" element={<CoordinatorAllocationsPage />} />
              <Route
                path="/coordinator/allocations/:id"
                element={<CoordinatorAllocationDetailPage />}
              />
              <Route path="/coordinator/dispatch" element={<CoordinatorDispatchPage />} />
              <Route
                path="/coordinator/dispatch/:id"
                element={<CoordinatorDispatchDetailPage />}
              />
              <Route
                path="/coordinator/delivery-verification"
                element={<CoordinatorDeliveryVerificationPage />}
              />
              <Route path="/coordinator/map" element={<CoordinatorMapPage />} />
            </Route>

            {/* Volunteer */}
            <Route element={<RoleGuard allowedRoles={['VOLUNTEER']} />}>
              <Route path="/volunteer/dashboard" element={<VolunteerDashboardPage />} />
              <Route path="/volunteer/tasks" element={<VolunteerTasksPage />} />
              <Route path="/volunteer/tasks/:id" element={<VolunteerTaskDetailPage />} />
              <Route path="/volunteer/tasks/:id/proof" element={<VolunteerProofPage />} />
              <Route path="/volunteer/history" element={<VolunteerHistoryPage />} />
            </Route>
          </Route>
        </Route>

        {/* 404 */}
        <Route path="*" element={<NotFoundPage />} />
      </Routes>
    </Suspense>
  );
}

export function AppRouter() {
  return (
    <BrowserRouter>
      <AppRoutes />
    </BrowserRouter>
  );
}
