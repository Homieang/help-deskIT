import { BrowserRouter, Navigate, Route, Routes } from 'react-router-dom'
import { getCurrentUser } from './services/sessionService.js'
import Authentification from './pages/Authentification.jsx'
import Dashboard from './pages/Dashboard.jsx'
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
          path="/dashboard"
          element={
            <RequireRole allowedRoles={['admin', 'employee']}>
              <Dashboard />
            </RequireRole>
          }
        />
        <Route
          path="/tickets"
          element={
            <RequireRole allowedRoles={['admin', 'employee']}>
              <Tickets />
            </RequireRole>
          }
        />
        <Route
          path="/tickets/new"
          element={
            <RequireRole allowedRoles={['admin', 'employee']}>
              <TicketForm />
            </RequireRole>
          }
        />
        <Route
          path="/tickets/:ticketId/edit"
          element={
            <RequireRole allowedRoles={['admin', 'employee']}>
              <TicketForm />
            </RequireRole>
          }
        />
        <Route
          path="/tickets/:ticketId"
          element={
            <RequireRole allowedRoles={['admin', 'employee']}>
              <TicketDetails />
            </RequireRole>
          }
        />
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
        <Route path="*" element={<Navigate to="/" replace />} />
      </Routes>
    </BrowserRouter>
  )
}

export default App
