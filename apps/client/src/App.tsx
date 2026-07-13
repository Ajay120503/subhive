import { Routes, Route } from "react-router-dom";
import LandingPage from "./pages/LandingPage";
import LoginPage from "./pages/LoginPage";
import RegisterPage from "./pages/RegisterPage";
import PendingVerificationPage from "./pages/PendingVerificationPage";
import DashboardPage from "./pages/DashboardPage";
import SuperAdminPage from "./pages/SuperAdminPage";
import BrowsePostingsPage from "./pages/BrowsePostingsPage";
import MyApplicationsPage from "./pages/MyApplicationsPage";
import PostRequirementPage from "./pages/PostRequirementPage";
import ManagePostingsPage from "./pages/ManagePostingsPage";
import ReviewApplicantsPage from "./pages/ReviewApplicantsPage";
import EducatorProfilePage from "./pages/EducatorProfilePage";
import AvailabilityCalendarPage from "./pages/AvailabilityCalendarPage";
import InstitutionProfilePage from "./pages/InstitutionProfilePage";
import PostingDetailPage from "./pages/PostingDetailPage";

export default function App() {
    return (
        <Routes>
            <Route path="/" element={<LandingPage />} />
            <Route path="/login" element={<LoginPage />} />
            <Route path="/register" element={<RegisterPage />} />
            <Route path="/pending-verification" element={<PendingVerificationPage />} />
            <Route path="/dashboard" element={<DashboardPage />} />
            <Route path="/admin" element={<SuperAdminPage />} />
            <Route path="/postings" element={<BrowsePostingsPage />} />
            <Route path="/my-applications" element={<MyApplicationsPage />} />
            <Route path="/post-requirement" element={<PostRequirementPage />} />
            <Route path="/manage-postings" element={<ManagePostingsPage />} />
            <Route path="/review-applicants/:postingId" element={<ReviewApplicantsPage />} />
            <Route path="/educator-profile" element={<EducatorProfilePage />} />
            <Route path="/availability" element={<AvailabilityCalendarPage />} />
            <Route path="/institution-profile" element={<InstitutionProfilePage />} />
            <Route path="/postings/:id" element={<PostingDetailPage />} />
        </Routes>
    );
}