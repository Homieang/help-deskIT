import { BrowserRouter, Navigate, Route, Routes } from 'react-router-dom'
import { getCurrentUser } from './services/sessionService.js'
import Authentification from './pages/Authentification.jsx'
import LandingPage from './pages/LandingPage.jsx'
import Dashboard from './pages/Dashboard.jsx'
import DashboardLayout from './components/DashboardLayout.jsx'
import Categories from './pages/Categories.jsx'
import CategoryForm from './pages/CategoryForm.jsx'
import DepartmentDetails from './pages/DepartmentDetails.jsx'
import DepartmentForm from './pages/DepartmentForm.jsx'
import Departments from './pages/Departments.jsx'
import Equipment from './pages/Equipment.jsx'
import EquipmentForm from './pages/EquipmentForm.jsx'
import TicketDetails from './pages/TicketDetails.jsx'
import TicketForm from './pages/TicketForm.jsx'
import Tickets from './pages/Tickets.jsx'
import UserForm from './pages/UserForm.jsx'
import Users from './pages/Users.jsx'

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
    <BrowserRouter basename={import.meta.env.BASE_URL}>
      <Routes>
        <Route path="/" element={<LandingPage />} />
        <Route path="/login" element={<Authentification />} />
        <Route
          element={
            <RequireRole allowedRoles={['admin', 'agent', 'employee']}>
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
          <Route
            path="/users"
            element={
              <RequireRole allowedRoles={['admin']}>
                <Users />
              </RequireRole>
            }
          />
          <Route
            path="/users/new"
            element={
              <RequireRole allowedRoles={['admin']}>
                <UserForm />
              </RequireRole>
            }
          />
          <Route
            path="/users/:userId/edit"
            element={
              <RequireRole allowedRoles={['admin']}>
                <UserForm />
              </RequireRole>
            }
          />
          <Route
            path="/equipment"
            element={
              <RequireRole allowedRoles={['admin']}>
                <Equipment />
              </RequireRole>
            }
          />
          <Route
            path="/equipment/new"
            element={
              <RequireRole allowedRoles={['admin']}>
                <EquipmentForm />
              </RequireRole>
            }
          />
          <Route
            path="/equipment/:equipmentId/edit"
            element={
              <RequireRole allowedRoles={['admin']}>
                <EquipmentForm />
              </RequireRole>
            }
          />
          <Route
            path="/categories"
            element={
              <RequireRole allowedRoles={['admin']}>
                <Categories />
              </RequireRole>
            }
          />
          <Route
            path="/categories/new"
            element={
              <RequireRole allowedRoles={['admin']}>
                <CategoryForm />
              </RequireRole>
            }
          />
          <Route
            path="/categories/:categoryId/edit"
            element={
              <RequireRole allowedRoles={['admin']}>
                <CategoryForm />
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
