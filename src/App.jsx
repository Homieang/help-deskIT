import { BrowserRouter, Navigate, Route, Routes } from 'react-router-dom'
import { getCurrentUser } from './services/sessionService.js'
import Authentification from './pages/Authentification.jsx'
import Dashboard from './pages/Dashboard.jsx'
import DashboardLayout from './components/DashboardLayout.jsx'
import DepartmentDetails from './pages/DepartmentDetails.jsx'
import DepartmentForm from './pages/DepartmentForm.jsx'
import Departments from './pages/Departments.jsx'
import TicketDetails from './pages/TicketDetails.jsx'
import TicketForm from './pages/TicketForm.jsx'
import Tickets from './pages/Tickets.jsx'

function RequireRole({ allowedRoles, children }) {
  const currentUser = getCurrentUser()

  if (!currentUser) return <Navigate to="/login" replace />
  if (!allowedRoles.includes(currentUser.role)) {
    return <Navigate to="/dashboard" replace />
  }

  return children
}

function App() {
  return (
    <BrowserRouter>
      <Routes>
        <Route path="/" element={<Authentification />} />
        <Route path="/login" element={<Authentification />} />
        <Route
          element={
            <RequireRole allowedRoles={['admin', 'employee']}>
              <DashboardLayout />
            </RequireRole>
          }
        >
          <Route path="/dashboard" element={<Dashboard />} />
          <Route path="/tickets" element={<Tickets />} />
          <Route path="/tickets/new" element={<TicketForm />} />
          <Route path="/tickets/:ticketId/edit" element={<TicketForm />} />
          <Route path="/tickets/:ticketId" element={<TicketDetails />} />
          <Route
            path="/departments"
            element={
              <RequireRole allowedRoles={['admin']}>
                <Departments />
              </RequireRole>
            }
          />
          <Route
            path="/departments/new"
            element={
              <RequireRole allowedRoles={['admin']}>
                <DepartmentForm />
              </RequireRole>
            }
          />
          <Route
            path="/departments/:departmentId/edit"
            element={
              <RequireRole allowedRoles={['admin']}>
                <DepartmentForm />
              </RequireRole>
            }
          />
          <Route
            path="/departments/:departmentId"
            element={
              <RequireRole allowedRoles={['admin']}>
                <DepartmentDetails />
              </RequireRole>
            }
          />
        </Route>
        <Route path="*" element={<Navigate to="/" replace />} />
      </Routes>
    </BrowserRouter>
  )
}

export default App
