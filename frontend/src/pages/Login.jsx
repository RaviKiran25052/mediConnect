import { Link, useLocation } from "react-router-dom";
import { login } from "../api/services";
import AuthForm from "../components/AuthForm";

export default function Login() {
  const { state } = useLocation();
  return (
    <AuthForm key="login" title="Login" submit={login} fields={[["email", "email", "Email"], ["password", "password", "Password"]]}>
      <Link to="/register" state={state} className="block text-teal-700">Create an account</Link>
    </AuthForm>
  );
}
