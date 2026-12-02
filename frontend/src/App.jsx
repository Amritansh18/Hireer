import { Navigate, Route, Routes } from 'react-router-dom';
import Layout from './components/Layout.jsx';
import { EmptyState } from './components/ui.jsx';
import Dashboard from './pages/Dashboard.jsx';
import Jobs from './pages/Jobs.jsx';
import CreateJob from './pages/CreateJob.jsx';
import JobDetails from './pages/JobDetails.jsx';
import ResumeUpload from './pages/ResumeUpload.jsx';
import CandidateAnalysis from './pages/CandidateAnalysis.jsx';
import Analytics from './pages/Analytics.jsx';
import { AllCandidates, ResumeAnalysisHub } from './pages/Misc.jsx';

export default function App() {
  return (
    <Routes>
      <Route element={<Layout />}>
        <Route path="/" element={<Navigate to="/dashboard" replace />} />
        <Route path="/dashboard" element={<Dashboard />} />
        <Route path="/jobs" element={<Jobs />} />
        <Route path="/jobs/create" element={<CreateJob />} />
        <Route path="/jobs/:jobId" element={<JobDetails />} />
        <Route path="/jobs/:jobId/upload" element={<ResumeUpload />} />
        <Route path="/candidates" element={<AllCandidates />} />
        <Route path="/candidates/:candidateId" element={<CandidateAnalysis />} />
        <Route path="/analysis" element={<ResumeAnalysisHub />} />
        <Route path="/analytics" element={<Analytics />} />
        <Route path="*" element={<EmptyState title="Page not found" text="That address doesn't match any page." action={{ to: '/dashboard', label: 'Back to overview' }} />} />
      </Route>
    </Routes>
  );
}
