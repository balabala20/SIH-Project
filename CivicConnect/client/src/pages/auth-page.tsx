import { useState } from "react";
import { useAuth } from "@/hooks/use-auth";
import { useLanguage } from "@/contexts/language-context";
import { Button } from "@/components/ui/button";
import { Input } from "@/components/ui/input";
import { Label } from "@/components/ui/label";
import { Card, CardContent, CardDescription, CardHeader, CardTitle } from "@/components/ui/card";
import { Tabs, TabsContent, TabsList, TabsTrigger } from "@/components/ui/tabs";
import { Select, SelectContent, SelectItem, SelectTrigger, SelectValue } from "@/components/ui/select";
import { Building2, Users, HardHat, Shield, ArrowLeft } from "lucide-react";
import { useForm } from "react-hook-form";
import { zodResolver } from "@hookform/resolvers/zod";
import { z } from "zod";
import { Redirect } from "wouter";

const loginSchema = z.object({
  email: z.string().email("Invalid email address"),
  password: z.string().min(1, "Password is required"),
  role: z.enum(["citizen", "staff", "admin", "guest"]),
});

const registerSchema = z.object({
  username: z.string().min(3, "Username must be at least 3 characters"),
  email: z.string().email("Invalid email address"),
  password: z.string().min(6, "Password must be at least 6 characters"),
  confirmPassword: z.string(),
}).refine((data) => data.password === data.confirmPassword, {
  message: "Passwords don't match",
  path: ["confirmPassword"],
});

type LoginData = z.infer<typeof loginSchema>;
type RegisterData = z.infer<typeof registerSchema>;

export default function AuthPage() {
  const { user, isGuest, loginMutation, registerMutation } = useAuth();
  const { t } = useLanguage();
  const [activeRole, setActiveRole] = useState<"citizen" | "staff" | "admin">("citizen");

  const loginForm = useForm<LoginData>({
    resolver: zodResolver(loginSchema),
    defaultValues: {
      email: "",
      password: "",
      role: "citizen",
    },
  });

  const registerForm = useForm<RegisterData>({
    resolver: zodResolver(registerSchema),
    defaultValues: {
      username: "",
      email: "",
      password: "",
      confirmPassword: "",
    },
  });

  // Redirect authenticated users to their respective dashboards
  if (user) {
    if (isGuest) return <Redirect to="/citizen" />;
    switch (user.role) {
      case "citizen":
        return <Redirect to="/citizen" />;
      case "staff":
        return <Redirect to="/staff" />;
      case "admin":
        return <Redirect to="/admin" />;
    }
  }

  const onLogin = (data: LoginData) => {
    loginMutation.mutate({
      email: data.email,
      password: data.password,
      role: data.role,
    });
  };

  const onRegister = (data: RegisterData) => {
    registerMutation.mutate({
      username: data.username,
      email: data.email,
      password: data.password,
      role: "citizen",
    });
  };

  return (
    <div className="min-h-screen bg-background flex">
      {/* Left side - Forms */}
      <div className="flex-1 flex items-center justify-center p-8">
        <div className="w-full max-w-md">
          <div className="mb-8">
            <Button
              variant="ghost"
              size="sm"
              asChild
              className="mb-4"
              data-testid="back-button"
            >
              <a href="/">
                <ArrowLeft className="mr-2 h-4 w-4" />
                Back to home
              </a>
            </Button>
            <div className="flex items-center space-x-2 mb-2">
              <Building2 className="h-8 w-8 text-primary" />
              <h1 className="text-2xl font-bold" data-testid="auth-title">{t("app.name")}</h1>
            </div>
            <p className="text-muted-foreground">Choose your role and access your account</p>
          </div>

          <Tabs defaultValue="login" className="w-full">
            <TabsList className="grid w-full grid-cols-2">
              <TabsTrigger value="login" data-testid="login-tab">{t("auth.login")}</TabsTrigger>
              <TabsTrigger value="register" data-testid="register-tab">{t("auth.register")}</TabsTrigger>
            </TabsList>

            {/* Login Form */}
            <TabsContent value="login">
              <Card>
                <CardHeader>
                  <CardTitle>{t("auth.login")}</CardTitle>
                  <CardDescription>Enter your credentials to access your account</CardDescription>
                </CardHeader>
                <CardContent>
                  <form onSubmit={loginForm.handleSubmit(onLogin)} className="space-y-4">
                    {/* Role Selection */}
                    <div className="space-y-2">
                      <Label>Login as:</Label>
                      <div className="grid grid-cols-3 gap-2">
                        {[
                          { value: "citizen", icon: Users, label: "Citizen" },
                          { value: "staff", icon: HardHat, label: "Staff" },
                          { value: "admin", icon: Shield, label: "Admin" },
                        ].map(({ value, icon: Icon, label }) => (
                          <Button
                            key={value}
                            type="button"
                            variant={activeRole === value ? "default" : "outline"}
                            size="sm"
                            onClick={() => {
                              setActiveRole(value as any);
                              loginForm.setValue("role", value as any);
                            }}
                            className="flex flex-col space-y-1 h-auto py-3"
                            data-testid={`role-${value}`}
                          >
                            <Icon className="h-4 w-4" />
                            <span className="text-xs">{label}</span>
                          </Button>
                        ))}
                      </div>
                    </div>

                    <div className="space-y-2">
                      <Label htmlFor="email">{t("auth.email")}</Label>
                      <Input
                        id="email"
                        type="email"
                        placeholder="Enter your email"
                        {...loginForm.register("email")}
                        data-testid="input-email"
                      />
                      {loginForm.formState.errors.email && (
                        <p className="text-sm text-destructive">{loginForm.formState.errors.email.message}</p>
                      )}
                    </div>

                    <div className="space-y-2">
                      <Label htmlFor="password">{t("auth.password")}</Label>
                      <Input
                        id="password"
                        type="password"
                        placeholder="Enter your password"
                        {...loginForm.register("password")}
                        data-testid="input-password"
                      />
                      {loginForm.formState.errors.password && (
                        <p className="text-sm text-destructive">{loginForm.formState.errors.password.message}</p>
                      )}
                    </div>

                    <div className="flex gap-2">
                        <Button
                          type="submit"
                          className="w-full"
                          disabled={loginMutation.isPending}
                          data-testid="button-login"
                        >
                          {loginMutation.isPending ? "Logging in..." : t("auth.login")}
                        </Button>
                        <Button
                            type="button"
                            className="w-full"
                            variant="outline"
                            onClick={() => {
                                const guestEmail = `guest_${Date.now()}@example.com`;
                                loginMutation.mutate({
                                    email: guestEmail,
                                    password: "guest",
                                    role: "guest",
                                });
                            }}
                            >
                            Continue as Guest
                        </Button>
                    </div>
                  </form>
                </CardContent>
              </Card>
            </TabsContent>

            {/* Register Form */}
            <TabsContent value="register">
              <Card>
                <CardHeader>
                  <CardTitle>{t("auth.register")}</CardTitle>
                  <CardDescription>Create a new citizen account</CardDescription>
                </CardHeader>
                <CardContent>
                  <form onSubmit={registerForm.handleSubmit(onRegister)} className="space-y-4">
                    <div className="space-y-2">
                      <Label htmlFor="username">Username</Label>
                      <Input
                        id="username"
                        placeholder="Choose a username"
                        {...registerForm.register("username")}
                        data-testid="input-username"
                      />
                      {registerForm.formState.errors.username && (
                        <p className="text-sm text-destructive">{registerForm.formState.errors.username.message}</p>
                      )}
                    </div>

                    <div className="space-y-2">
                      <Label htmlFor="email">{t("auth.email")}</Label>
                      <Input
                        id="email"
                        type="email"
                        placeholder="Enter your email"
                        {...registerForm.register("email")}
                        data-testid="input-register-email"
                      />
                      {registerForm.formState.errors.email && (
                        <p className="text-sm text-destructive">{registerForm.formState.errors.email.message}</p>
                      )}
                    </div>

                    <div className="space-y-2">
                      <Label htmlFor="password">{t("auth.password")}</Label>
                      <Input
                        id="password"
                        type="password"
                        placeholder="Create a password"
                        {...registerForm.register("password")}
                        data-testid="input-register-password"
                      />
                      {registerForm.formState.errors.password && (
                        <p className="text-sm text-destructive">{registerForm.formState.errors.password.message}</p>
                      )}
                    </div>

                    <div className="space-y-2">
                      <Label htmlFor="confirmPassword">{t("auth.confirmPassword")}</Label>
                      <Input
                        id="confirmPassword"
                        type="password"
                        placeholder="Confirm your password"
                        {...registerForm.register("confirmPassword")}
                        data-testid="input-confirm-password"
                      />
                      {registerForm.formState.errors.confirmPassword && (
                        <p className="text-sm text-destructive">{registerForm.formState.errors.confirmPassword.message}</p>
                      )}
                    </div>

                    <Button
                      type="submit"
                      className="w-full"
                      disabled={registerMutation.isPending}
                      data-testid="button-register"
                    >
                      {registerMutation.isPending ? "Creating account..." : t("auth.register")}
                    </Button>
                  </form>
                </CardContent>
              </Card>
            </TabsContent>
          </Tabs>
        </div>
      </div>

      {/* Right side - Hero */}
      <div className="hidden lg:flex flex-1 bg-gradient-to-br from-primary to-secondary items-center justify-center p-8">
        <div className="text-center text-white">
          <div className="w-24 h-24 bg-white/20 rounded-full flex items-center justify-center mx-auto mb-6">
            <Building2 className="h-12 w-12 text-white" />
          </div>
          <h2 className="text-3xl font-bold mb-4">Welcome to Civic Sphere</h2>
          <p className="text-xl opacity-90 mb-6 max-w-md">
            Join thousands of citizens making their communities better through civic engagement.
          </p>
          <div className="space-y-4 text-left max-w-md">
            <div className="flex items-center space-x-3">
              <div className="w-8 h-8 bg-white/20 rounded-full flex items-center justify-center">
                <Users className="h-4 w-4" />
              </div>
              <span>Report issues with photos and location</span>
            </div>
            <div className="flex items-center space-x-3">
              <div className="w-8 h-8 bg-white/20 rounded-full flex items-center justify-center">
                <Building2 className="h-4 w-4" />
              </div>
              <span>Track progress in real-time</span>
            </div>
            <div className="flex items-center space-x-3">
              <div className="w-8 h-8 bg-white/20 rounded-full flex items-center justify-center">
                <Shield className="h-4 w-4" />
              </div>
              <span>AI-powered issue classification</span>
            </div>
          </div>
        </div>
      </div>
    </div>
  );
}