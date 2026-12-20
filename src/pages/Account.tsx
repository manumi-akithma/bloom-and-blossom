import { Navigate } from "react-router-dom";

import { useAuth } from "../context/AuthContext";

import Auth from "./Auth";

function Account() {

  const { user } = useAuth();

  if (!user) {

    return <Navigate to="/login" replace />;

  }

  return <Auth mode="login" />;
}

export default Account;