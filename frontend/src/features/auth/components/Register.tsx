import { Link } from "react-router";
import { useRegister } from "../../../lib/auth";
import type { RegisterInput } from "../../../lib/auth";
import { useNavigate } from "react-router";
import { useForm } from "react-hook-form";
import { zodResolver } from "@hookform/resolvers/zod";
import { registerSchema } from "../schemas/authSchemas";
import FieldError from "../../../components/UI/FieldError";

const Register = () => {
  const navigate = useNavigate();
  const {
    register,
    handleSubmit,
    formState: { errors },
  } = useForm<RegisterInput>({
    resolver: zodResolver(registerSchema),
    defaultValues: {
      name: "",
      email: "",
      password: "",
    },
  });

  const registerMutation = useRegister({
    onSuccess: () => navigate("/dashboard"),
  });

  return (
    <div className="w-full max-w-md rounded-2xl border border-border bg-surface p-5 shadow-sm sm:p-8">
      <h1 className="mb-6">Create an account</h1>
      <form
        noValidate
        onSubmit={handleSubmit((userData) => registerMutation.mutate(userData))}
        className="flex flex-col gap-3"
      >
        <label htmlFor="name">Name</label>
        <input
          id="name"
          type="text"
          {...register("name")}
          maxLength={50}
          required
        />
        <FieldError message={errors.name?.message} />
        <label htmlFor="email">Email</label>
        <input
          id="email"
          type="email"
          {...register("email")}
          maxLength={254}
          required
        />
        <FieldError message={errors.email?.message} />
        <label htmlFor="password">Password</label>
        <input
          id="password"
          type="password"
          {...register("password")}
          required
        />
        <FieldError message={errors.password?.message} />
        <button className="bigButton mt-3" type="submit" disabled={registerMutation.isPending}>
          {registerMutation.isPending ? "Creating account..." : "Register"}
        </button>
      </form>
      <p className="mt-5 text-center">
        Already have an account? <Link className="text-primary" to="/login">Sign in</Link>
      </p>
    </div>
  );
};

export default Register;
