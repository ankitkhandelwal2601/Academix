import { Route, Routes } from "react-router-dom";
import LandingPage from "@/pages/LandingPage/LandingPage";
import LoginPage from "@pages/utility/user-login/LoginPage";
import RegisterPage from "@pages/utility/user-login/RegisterPage";
import DashboardLayout from "@/pages/user-roles/common/dashboard/DashboardLayout";
import Settings from "@/pages/user-roles/common/settings/Settings";
import CollegeAdminOverview from "@/pages/user-roles/college-admin/CollegeAdminOverview";
import FacultyManagement from "@/pages/user-roles/college-admin/FacultyManagement";
import PendingSignupRequests from "@/pages/user-roles/college-admin/PendingSignupRequests";
import StudentManagement from "@/pages/user-roles/college-admin/StudentManagement";
import SuperAdminOverview from "@/pages/user-roles/super-admin/SuperAdminOverview";
import SuperAdminColleges from "@/pages/user-roles/super-admin/SuperAdminColleges";
import FacultyOverview from "@/pages/user-roles/faculty/FacultyOverview";
import FacultyPendingSignupRequests from "@/pages/user-roles/faculty/FacultyPendingSignupRequests";
import FacultyStudentManagement from "@/pages/user-roles/faculty/StudentManagement";
import FacultyAcademicData from "@/pages/user-roles/faculty/FacultyAcademicData";
import MarksManagement from "@/pages/user-roles/faculty/MarksManagement";
import StudentOverview from "@/pages/user-roles/student/StudentOverview";
import StudentProfile from "@/pages/user-roles/common/student-profile/StudentProfile";
import StudentProfileLayout from "@/pages/user-roles/common/student-profile/StudentProfileLayout";
import RiskPrediction from "@/pages/user-roles/common/student-profile/risk/RiskPrediction";
import LearningDashboard from "@/pages/user-roles/common/learning/LearningDashboard";
import LearningRecommendation from "@/pages/user-roles/student/LearningRecommendation";
import GuestRoute from "@/routes/GuestRoute";
import ProtectedRoute from "@/routes/ProtectedRoute";

export default function AppRouter() {
  return (
    <Routes>
      <Route path="/" element={<LandingPage />} />
      <Route
        path="/login"
        element={
          <GuestRoute>
            <LoginPage />
          </GuestRoute>
        }
      />
      <Route
        path="/register"
        element={
          <GuestRoute>
            <RegisterPage />
          </GuestRoute>
        }
      />
      <Route
        path="/super-admin"
        element={
          <ProtectedRoute allowedRoles={["super_admin"]}>
            <DashboardLayout />
          </ProtectedRoute>
        }
      >
        <Route index element={<SuperAdminOverview />} />
        <Route path="colleges" element={<SuperAdminColleges />} />
        <Route path="settings" element={<Settings />} />
      </Route>
      <Route
        path="/college-admin"
        element={
          <ProtectedRoute allowedRoles={["college_admin"]}>
            <DashboardLayout />
          </ProtectedRoute>
        }
      >
        <Route index element={<CollegeAdminOverview />} />
        <Route path="pending-requests" element={<PendingSignupRequests />} />
        <Route path="faculty" element={<FacultyManagement />} />
        <Route path="students" element={<StudentManagement />} />
        <Route path="risk-prediction" element={<RiskPrediction />} />
        <Route path="learning" element={<LearningDashboard />} />
        <Route path="settings" element={<Settings />} />
      </Route>
      <Route
        path="/faculty"
        element={
          <ProtectedRoute allowedRoles={["faculty"]}>
            <DashboardLayout />
          </ProtectedRoute>
        }
      >
        <Route index element={<FacultyOverview />} />
        <Route
          path="pending-requests"
          element={<FacultyPendingSignupRequests />}
        />
        <Route path="students" element={<FacultyStudentManagement />} />
        <Route path="marks" element={<MarksManagement />} />
        <Route path="academic-data" element={<FacultyAcademicData />} />
        <Route path="risk-prediction" element={<RiskPrediction />} />
        <Route path="learning" element={<LearningDashboard />} />
        <Route path="settings" element={<Settings />} />
      </Route>
      <Route
        path="/student"
        element={
          <ProtectedRoute allowedRoles={["student"]}>
            <DashboardLayout />
          </ProtectedRoute>
        }
      >
        <Route index element={<StudentOverview />} />
        <Route
          path="profile"
          element={<StudentProfileLayout basePath="/student/profile" />}
        >
          <Route index element={<StudentProfile />} />
          <Route
            path="risk-prediction"
            element={<RiskPrediction embedded />}
          />
        </Route>
        <Route path="learning" element={<LearningRecommendation />} />
        <Route path="settings" element={<Settings />} />
      </Route>
    </Routes>
  );
}
