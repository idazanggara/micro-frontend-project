import { Routes, Route } from 'react-router';
import EmployeeDashboard from './pages/EmployeeDashboard';
import EmployeeDirectory from './pages/EmployeeDirectory';
import PayrollPage from './pages/PayrollPage';
import AttendancePage from './pages/AttendancePage';
import PerformancePage from './pages/PerformancePage';
import { ThemeProvider } from './components/providers/ThemeProvider';

function App() {
  return (
    <ThemeProvider>
      <div className="min-h-screen bg-background">
        <Routes>
          <Route path="/" element={<EmployeeDashboard />} />
          <Route path="/directory" element={<EmployeeDirectory />} />
          <Route path="/payroll" element={<PayrollPage />} />
          <Route path="/attendance" element={<AttendancePage />} />
          <Route path="/performance" element={<PerformancePage />} />
        </Routes>
      </div>
    </ThemeProvider>
  );
}

export default App;