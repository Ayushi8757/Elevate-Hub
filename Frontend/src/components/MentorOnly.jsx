// components/MentorOnly.jsx
import React from "react";
import { Navigate } from "react-router-dom";
import useUserStore from "../store/user";

const MentorOnly = ({ children }) => {
  const { user } = useUserStore();

  if (!user) return <Navigate to="/signin" replace />;

  if (user.role !== "mentor") {
    return <Navigate to="/" replace />;
  }

  return children;
};

export default MentorOnly;
