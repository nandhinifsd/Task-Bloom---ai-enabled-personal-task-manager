
import React from "react";
import { Navigate, Outlet } from "react-router-dom";
import { jwtDecode } from "jwt-decode";

const ProtectedRoute = () => {

  // Retrieve token from localStorage
  const token = localStorage.getItem("token");

  // If token does not exist, redirect to signin
  if (!token) {
    return <Navigate to="/signin" replace />;
  }

  try {

    // Decode the JWT token
    const decodedToken = jwtDecode(token);

    // Check whether token has an expiry claim
    if (!decodedToken.exp) {
      localStorage.removeItem("token");
      return <Navigate to="/signin" replace />;
    }

    // Check whether token has expired
    const currentTime = Date.now() / 1000;

    if (decodedToken.exp <= currentTime) {
      localStorage.removeItem("token");
      return <Navigate to="/signin" replace />;
    }

    // Token exists and has not expired
    return <Outlet />;

  } catch (error) {

    // Invalid or malformed token
    localStorage.removeItem("token");
    return <Navigate to="/signin" replace />;

  }
};

export default ProtectedRoute;
