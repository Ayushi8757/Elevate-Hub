// Frontend/src/routes/index.jsx
import React from "react";
import Home from "../pages/Home";
import Signup from "../components/Signup";
import Signin from "../components/Signin";
import Profile from "../pages/dashboard/Profile";
import Dashboard from "../pages/dashboard/Dashboard";
import MentorPage from "../pages/MentorsPage";
import BookSessionPage from "../pages/BookSessionPage";
import Services from "../pages/Services";
import Payment from "../pages/Payment";
import BookedSession from "../pages/BookedSession";
import MentorBooking from "../pages/MentorBooking";
import StudentDashboard from "../pages/StudentDashboard";
import MentorSchedule from "../pages/MentorSchedule"; // <-- import added

// If you have a MentorOnly wrapper component:
import MentorOnly from "../components/MentorOnly";

const routes = [
  {
    path: "/",
    element: <Home />,
    isProtected: false,
  },
  {
    path: "/checkout",
    element: <Payment />,
    isProtected: true,
  },
  {
    path: "/signin",
    element: <Signin />,
    isProtected: false,
  },
  {
    path: "/signup/:role",
    element: <Signup />,
    isProtected: false,
  },
  {
    path: "/mentors",
    element: <MentorPage />,
    isProtected: false,
  },
  {
    path: "/mentors/:username",
    element: <BookSessionPage />,
    isProtected: true,
  },
  {
    path: "/dashboard",
    element: <Dashboard />,
    isProtected: true,
    children: [
      { path: "profile", element: <Profile /> },
      { path: "services", element: <Services /> },
      { path: "booked-session", element: <BookedSession /> }, // student booked sessions
      { path: "booking", element: <MentorBooking /> }, // mentor booking panel
      { path: "student", element: <StudentDashboard /> },
      // Mentor-specific schedule (visible when mentor is logged in)
      { path: "schedule", element: <MentorSchedule /> },
      // If you want to restrict booking page to mentors only:
      // { path: "booking", element: <MentorOnly><MentorBooking/></MentorOnly> }
    ],
  },
];

export default routes;
