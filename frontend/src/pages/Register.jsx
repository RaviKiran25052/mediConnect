import { Link } from "react-router-dom";
import { register } from "../api/services";
import AuthForm from "../components/AuthForm";

export default function Register() {
  return (
    <AuthForm key="register" title="Register" submit={register} fields={[
      ["name", "text", "Full name", { minLength: 2 }], ["email", "email", "Email"],
      ["phone", "tel", "Phone", { minLength: 10 }], ["password", "password", "Password (8+ characters)", { minLength: 8 }],
    ]}>
      <Link to="/login" className="block text-teal-700">Already registered? Login</Link>
    </AuthForm>
  );
}
