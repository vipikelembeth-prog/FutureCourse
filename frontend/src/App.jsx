import { BrowserRouter, Routes, Route, Navigate } from 'react-router-dom'
import { AuthProvider, useAuth } from './context/AuthContext'
import Layout from './components/Layout'
import CareerAdvisorBot from './components/CareerAdvisorBot'
import Login from './pages/Login'
import Register from './pages/Register'
import AdminDashboard from './pages/admin/AdminDashboard'
import ManageUsers from './pages/admin/ManageUsers'
import ManageCourses from './pages/admin/ManageCourses'
import ViewResults from './pages/admin/ViewResults'
import ApiMonitor from './pages/admin/ApiMonitor'
import StudentDashboard from './pages/student/StudentDashboard'
import TakeQuiz from './pages/student/TakeQuiz'
import MyResults from './pages/student/MyResults'
import CourseDetail from './pages/student/CourseDetail'
import BrowseCourses from './pages/student/BrowseCourses'
import StudyRoadmap from './pages/student/StudyRoadmap'
import ResumeBuilder from './pages/student/ResumeBuilder'
import CollegeFinder from './pages/student/CollegeFinder'
import CounselorDashboard from './pages/counselor/CounselorDashboard'
import MyStudents from './pages/counselor/MyStudents'
import ForgotPassword from './pages/ForgotPassword'
import ResetPassword from './pages/ResetPassword'
import Profile from './pages/Profile'

function PrivateRoute({ children, roles }) {
  const { user } = useAuth()
  if (!user) return <Navigate to="/login" />
  if (roles && !roles.includes(user.role)) return <Navigate to="/login" />
  return <Layout>{children}</Layout>
}

function RoleRedirect() {
  const { user } = useAuth()
  if (!user) return <Navigate to="/login" />
  if (user.role === 'Admin') return <Navigate to="/admin" />
  if (user.role === 'Student') return <Navigate to="/student" />
  if (user.role === 'Counselor') return <Navigate to="/counselor" />
  return <Navigate to="/login" />
}

export default function App() {
  return (
    <AuthProvider>
      <BrowserRouter>
        <CareerAdvisorBot />
        <Routes>
          <Route path="/" element={<RoleRedirect />} />
          <Route path="/login" element={<Login />} />
          <Route path="/register" element={<Register />} />
          <Route path="/forgot-password" element={<ForgotPassword />} />
          <Route path="/reset-password" element={<ResetPassword />} />

          <Route
            path="/admin"
            element={
              <PrivateRoute roles={['Admin']}>
                <AdminDashboard />
              </PrivateRoute>
            }
          />
          <Route
            path="/admin/users"
            element={
              <PrivateRoute roles={['Admin']}>
                <ManageUsers />
              </PrivateRoute>
            }
          />
          <Route
            path="/admin/courses"
            element={
              <PrivateRoute roles={['Admin']}>
                <ManageCourses />
              </PrivateRoute>
            }
          />
          <Route
            path="/admin/results"
            element={
              <PrivateRoute roles={['Admin']}>
                <ViewResults />
              </PrivateRoute>
            }
          />
          <Route
            path="/admin/monitor"
            element={
              <PrivateRoute roles={['Admin']}>
                <ApiMonitor />
              </PrivateRoute>
            }
          />

          <Route
            path="/student"
            element={
              <PrivateRoute roles={['Student']}>
                <StudentDashboard />
              </PrivateRoute>
            }
          />
          <Route
            path="/student/quiz"
            element={
              <PrivateRoute roles={['Student']}>
                <TakeQuiz />
              </PrivateRoute>
            }
          />
          <Route
            path="/student/results"
            element={
              <PrivateRoute roles={['Student']}>
                <MyResults />
              </PrivateRoute>
            }
          />
          <Route
            path="/student/course"
            element={
              <PrivateRoute roles={['Student']}>
                <CourseDetail />
              </PrivateRoute>
            }
          />
          <Route
            path="/student/browse"
            element={
              <PrivateRoute roles={['Student']}>
                <BrowseCourses />
              </PrivateRoute>
            }
          />
          <Route
            path="/student/roadmap"
            element={
              <PrivateRoute roles={['Student']}>
                <StudyRoadmap />
              </PrivateRoute>
            }
          />
          <Route
            path="/student/resume"
            element={
              <PrivateRoute roles={['Student']}>
                <ResumeBuilder />
              </PrivateRoute>
            }
          />
          <Route
            path="/student/colleges"
            element={
              <PrivateRoute roles={['Student']}>
                <CollegeFinder />
              </PrivateRoute>
            }
          />

          <Route
            path="/counselor"
            element={
              <PrivateRoute roles={['Counselor']}>
                <CounselorDashboard />
              </PrivateRoute>
            }
          />
          <Route
            path="/counselor/students"
            element={
              <PrivateRoute roles={['Counselor']}>
                <MyStudents />
              </PrivateRoute>
            }
          />

          <Route
            path="/profile"
            element={
              <PrivateRoute roles={['Admin', 'Student', 'Counselor']}>
                <Profile />
              </PrivateRoute>
            }
          />
        </Routes>
      </BrowserRouter>
    </AuthProvider>
  )
}
