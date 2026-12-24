import { useContext } from "react";
import { Navigate, Outlet } from "react-router-dom";
import AuthContext from "@/context/AuthProvider";

const RequireAuth = () => {
  const { user, loading } = useContext(AuthContext);

  if (loading) return null; // 또는 로딩 UI

  // 공개 페이지 출석 체크 때문에 방문자도 익명으로 로그인됩니다.
  // 익명 계정이 관리자 화면에 들어오지 못하게 막습니다.
  const isAdmin = user && !user.isAnonymous;

  return isAdmin ? <Outlet /> : <Navigate to="/admin/login" replace />;
};

export default RequireAuth;
