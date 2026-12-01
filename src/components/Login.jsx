import { useState } from "react";
import { useNavigate } from "react-router-dom";
import { Eye, EyeOff } from "lucide-react";
import { Button } from "@/components/ui/button";
import { Input } from "@/components/ui/input";
import { Label } from "@/components/ui/label";
import { useLogin } from "@/hooks/useLogin";
import { APP_NAME } from "@/config/api";

const LoginPage = () => {
  const [showPassword, setShowPassword] = useState(false);
  const navigate = useNavigate();

  const { mutate, isPending } = useLogin();

  const handleLogin = (e) => {
    e.preventDefault();
    const formData = new FormData(e.target);
    const data = Object.fromEntries(formData);

    mutate(data, {
      onSuccess: () => {
        // The store update and toast are already handled inside useLogin
        navigate("/", { replace: true });
      },
    });
  };

  return (
    <div className="flex h-screen w-full flex-col md:flex-row font-sans">
      {/* --- Left: brand panel --- */}
      <div className="relative hidden h-full w-1/2 md:block overflow-hidden bg-[#1A4A8A]">
        <div className="absolute -top-24 -left-24 h-96 w-96 rounded-full bg-[#29ABE2]/30 blur-3xl" />
        <div className="absolute bottom-0 right-0 h-80 w-80 rounded-full bg-[#F7A800]/20 blur-3xl" />
        <div className="relative flex h-full flex-col items-center justify-center p-12 lg:p-20 gap-8">
          <img
            src="/kidsero-logo.png"
            alt="Kidsero"
            className="w-52 h-52 object-contain drop-shadow-2xl"
          />
          <div className="max-w-md text-white text-center">
            <h1 className="text-5xl font-black tracking-tighter">
              WELCOME TO KIDSERO
            </h1>
            <p className="mt-4 text-xl font-medium opacity-90">
              Safe school rides, managed in one place
            </p>
          </div>
        </div>
      </div>

      {/* --- Right: form --- */}
      <div className="relative flex flex-1 flex-col items-center justify-center bg-white p-8">
        <div className="w-full max-w-md space-y-10">
          <div className="text-center">
            <img
              src="/kidsero-logo.png"
              alt="Kidsero"
              className="mx-auto w-32 h-32 object-contain mb-2"
            />
            <p className="mt-2 text-2xl font-bold text-gray-800">
              Sign in to the {APP_NAME} panel
            </p>
          </div>

          <form onSubmit={handleLogin} className="space-y-6">
            {/* Email */}
            <div className="space-y-2">
              <Label htmlFor="email" className="text-gray-600 font-semibold">
                Your Email
              </Label>
              <Input
                id="email"
                name="email"
                type="email"
                placeholder="Enter your email"
                required
                autoFocus
                className="h-14 border-gray-200 focus-visible:ring-primary"
              />
            </div>

            {/* Password */}
            <div className="space-y-2">
              <Label htmlFor="password" className="text-gray-600 font-semibold">
                Password
              </Label>
              <div className="relative">
                <Input
                  id="password"
                  name="password"
                  type={showPassword ? "text" : "password"}
                  required
                  minLength={6}
                  className="h-14 border-gray-200 pe-12 focus-visible:ring-primary"
                />
                <button
                  type="button"
                  onClick={() => setShowPassword(!showPassword)}
                  className="absolute inset-y-0 end-4 flex items-center text-gray-400 hover:text-gray-600"
                  aria-label={showPassword ? "Hide password" : "Show password"}
                >
                  {showPassword ? <EyeOff size={22} /> : <Eye size={22} />}
                </button>
              </div>
            </div>

            <Button
              type="submit"
              disabled={isPending}
              className="h-14 w-full bg-primary text-lg font-bold text-primary-foreground hover:bg-primary/80 shadow-lg shadow-blue-200 transition-all active:scale-[0.98]"
            >
              {isPending ? "Signing in..." : "Sign in"}
            </Button>
          </form>
        </div>
      </div>
    </div>
  );
};

export default LoginPage;
