import { BrowserRouter, Routes, Route, Navigate } from "react-router";
import { QueryClient, QueryClientProvider } from "@tanstack/react-query";
import { AuthProvider } from "@/context/auth-context";
import { AuthGuard } from "@/components/auth/auth-guard";
import { AppLayout } from "@/components/layout/app-layout";

// Pages
import LoginPage from "@/pages/login";
import HomePage from "@/pages/dashboard";
import TracksPage from "@/pages/tracks";
import TrackDetailPage from "@/pages/tracks/[trackId]";
import ModulesPage from "@/pages/modules";
import ModuleDetailPage from "@/pages/modules/[moduleId]";
import QuizPage from "@/pages/modules/[moduleId]/quiz";
import JourneyPage from "@/pages/journey";
import TimelinePage from "@/pages/timeline";
import MeetingsPage from "@/pages/meetings";
import NotificationsPage from "@/pages/notifications";
import OjtBookPage from "@/pages/ojt/book";
import KnowledgePage from "@/pages/knowledge";
import KnowledgeCreatePage from "@/pages/knowledge/create";
import KnowledgeDetailPage from "@/pages/knowledge/[articleId]";
import KnowledgeEditPage from "@/pages/knowledge/[articleId]/edit";

// Manager Pages
import ManagerDashboardPage from "@/pages/manager";
import ManagerAssignmentsPage from "@/pages/manager/assignments";
import ManagerModulesPage from "@/pages/manager/modules";
import ManagerModuleCreatePage from "@/pages/manager/modules/create";
import ManagerModuleEditPage from "@/pages/manager/modules/[moduleId]/edit";
import ManagerMeetingsPage from "@/pages/manager/meetings";
import ManagerEmployeeDetailPage from "@/pages/manager/employees/[employeeId]";
import ManagerQuizResultsPage from "@/pages/manager/quiz-results";
import ManagerReportsPage from "@/pages/manager/reports";
import ManagerTemplatesPage from "@/pages/manager/templates";
import ManagerTemplateCreatePage from "@/pages/manager/templates/create";
import ManagerTemplateDetailPage from "@/pages/manager/templates/[templateId]";
import ManagerTemplateApplyPage from "@/pages/manager/templates/apply";

// Admin Pages
import AdminDashboardPage from "@/pages/admin";
import AdminContentPage from "@/pages/admin/content";
import AdminKnowledgePage from "@/pages/admin/knowledge";

const queryClient = new QueryClient({
  defaultOptions: {
    queries: {
      staleTime: 1000 * 60 * 2,
      retry: 1,
    },
  },
});

export function App() {
  return (
    <QueryClientProvider client={queryClient}>
      <AuthProvider>
        <BrowserRouter>
          <Routes>
            {/* Public */}
            <Route path="/login" element={<LoginPage />} />

            {/* Protected — all roles */}
            <Route element={<AuthGuard><AppLayout /></AuthGuard>}>
              <Route path="/" element={<Navigate to="/home" replace />} />
              <Route path="/home" element={<HomePage />} />
              <Route path="/tracks" element={<TracksPage />} />
              <Route path="/tracks/:trackId" element={<TrackDetailPage />} />
              <Route path="/modules" element={<ModulesPage />} />
              <Route path="/modules/:moduleId" element={<ModuleDetailPage />} />
              <Route path="/modules/:moduleId/quiz" element={<QuizPage />} />
              <Route path="/journey" element={<JourneyPage />} />
              <Route path="/timeline" element={<TimelinePage />} />
              <Route path="/meetings" element={<MeetingsPage />} />
              <Route path="/notifications" element={<NotificationsPage />} />
              <Route path="/ojt/book" element={<OjtBookPage />} />
              <Route path="/knowledge" element={<KnowledgePage />} />
              <Route path="/knowledge/create" element={<KnowledgeCreatePage />} />
              <Route path="/knowledge/:articleId" element={<KnowledgeDetailPage />} />
              <Route path="/knowledge/:articleId/edit" element={<KnowledgeEditPage />} />
            </Route>

            {/* Manager only */}
            <Route element={<AuthGuard requiredRole="manager"><AppLayout /></AuthGuard>}>
              <Route path="/manager" element={<ManagerDashboardPage />} />
              <Route path="/manager/assignments" element={<ManagerAssignmentsPage />} />
              <Route path="/manager/modules" element={<ManagerModulesPage />} />
              <Route path="/manager/modules/create" element={<ManagerModuleCreatePage />} />
              <Route path="/manager/modules/:moduleId/edit" element={<ManagerModuleEditPage />} />
              <Route path="/manager/meetings" element={<ManagerMeetingsPage />} />
              <Route path="/manager/employees/:employeeId" element={<ManagerEmployeeDetailPage />} />
              <Route path="/manager/quiz-results" element={<ManagerQuizResultsPage />} />
              <Route path="/manager/reports" element={<ManagerReportsPage />} />
              <Route path="/manager/templates" element={<ManagerTemplatesPage />} />
              <Route path="/manager/templates/create" element={<ManagerTemplateCreatePage />} />
              <Route path="/manager/templates/:templateId" element={<ManagerTemplateDetailPage />} />
              <Route path="/manager/templates/apply" element={<ManagerTemplateApplyPage />} />
            </Route>

            {/* Admin only */}
            <Route element={<AuthGuard requiredRole="hr_admin"><AppLayout /></AuthGuard>}>
              <Route path="/admin" element={<AdminDashboardPage />} />
              <Route path="/admin/content" element={<AdminContentPage />} />
              <Route path="/admin/templates" element={<ManagerTemplatesPage />} />
              <Route path="/admin/templates/create" element={<ManagerTemplateCreatePage />} />
              <Route path="/admin/templates/:templateId" element={<ManagerTemplateDetailPage />} />
              <Route path="/admin/templates/apply" element={<ManagerTemplateApplyPage />} />
              <Route path="/admin/knowledge" element={<AdminKnowledgePage />} />
            </Route>

            {/* Catch all */}
            <Route path="*" element={<Navigate to="/home" replace />} />
          </Routes>
        </BrowserRouter>
      </AuthProvider>
    </QueryClientProvider>
  );
}
