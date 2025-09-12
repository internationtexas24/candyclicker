import { useState, useEffect } from "react";
import { useAuth } from "@/hooks/useAuth";
import { Button } from "@/components/ui/button";
import { Card, CardContent, CardHeader, CardTitle } from "@/components/ui/card";
import { Input } from "@/components/ui/input";
import { Label } from "@/components/ui/label";
import { useLocation } from "wouter";
import { useForm } from "react-hook-form";
import { zodResolver } from "@hookform/resolvers/zod";
import { insertUserSchema, type InsertUser, type LoginUser } from "@shared/schema";
import { z } from "zod";

const loginSchema = z.object({
  username: z.string().min(3, "Username must be at least 3 characters"),
  password: z.string().min(1, "Password is required"),
});

export default function AuthPage() {
  const [isLogin, setIsLogin] = useState(true);
  const [, setLocation] = useLocation();
  const { user, loginMutation, registerMutation } = useAuth();

  // Redirect if already authenticated - using useEffect to avoid setting state during render
  useEffect(() => {
    if (user) {
      setLocation("/");
    }
  }, [user, setLocation]);

  const loginForm = useForm<LoginUser>({
    resolver: zodResolver(loginSchema),
    defaultValues: { username: "", password: "" },
  });

  const registerForm = useForm<InsertUser>({
    resolver: zodResolver(insertUserSchema),
    defaultValues: { username: "", password: "", email: "", firstName: "", lastName: "" },
  });

  const handleLogin = (data: LoginUser) => {
    loginMutation.mutate(data);
  };

  const handleRegister = (data: InsertUser) => {
    registerMutation.mutate(data);
  };

  return (
    <div className="min-h-screen bg-gradient-to-br from-pink-50 via-orange-50 to-purple-50 flex items-center justify-center">
      <div className="grid md:grid-cols-2 gap-8 max-w-6xl mx-auto p-6">
        {/* Auth Forms */}
        <div className="flex items-center justify-center">
          <Card className="w-full max-w-md">
            <CardHeader>
              <div className="flex items-center justify-center mb-4">
                <div className="w-12 h-12 rounded-lg bg-gradient-to-br from-primary to-accent flex items-center justify-center">
                  <span className="text-white text-2xl">🍭</span>
                </div>
              </div>
              <CardTitle className="text-center">
                {isLogin ? "Welcome Back!" : "Join Candy Clicker"}
              </CardTitle>
            </CardHeader>
            <CardContent className="space-y-4">
              {isLogin ? (
                <form onSubmit={loginForm.handleSubmit(handleLogin)} className="space-y-4">
                  <div>
                    <Label htmlFor="username">Username</Label>
                    <Input
                      {...loginForm.register("username")}
                      id="username"
                      type="text"
                      placeholder="Enter your username"
                      data-testid="input-username"
                    />
                    {loginForm.formState.errors.username && (
                      <p className="text-sm text-destructive mt-1">
                        {loginForm.formState.errors.username.message}
                      </p>
                    )}
                  </div>
                  <div>
                    <Label htmlFor="password">Password</Label>
                    <Input
                      {...loginForm.register("password")}
                      id="password"
                      type="password"
                      placeholder="Enter your password"
                      data-testid="input-password"
                    />
                    {loginForm.formState.errors.password && (
                      <p className="text-sm text-destructive mt-1">
                        {loginForm.formState.errors.password.message}
                      </p>
                    )}
                  </div>
                  <Button
                    type="submit"
                    className="w-full"
                    disabled={loginMutation.isPending}
                    data-testid="button-login-submit"
                  >
                    {loginMutation.isPending ? "Logging In..." : "Login to Play"}
                  </Button>
                </form>
              ) : (
                <form onSubmit={registerForm.handleSubmit(handleRegister)} className="space-y-4">
                  <div>
                    <Label htmlFor="register-username">Username</Label>
                    <Input
                      {...registerForm.register("username")}
                      id="register-username"
                      type="text"
                      placeholder="Choose a username"
                      data-testid="input-register-username"
                    />
                    {registerForm.formState.errors.username && (
                      <p className="text-sm text-destructive mt-1">
                        {registerForm.formState.errors.username.message}
                      </p>
                    )}
                  </div>
                  <div>
                    <Label htmlFor="register-email">Email (Optional)</Label>
                    <Input
                      {...registerForm.register("email")}
                      id="register-email"
                      type="email"
                      placeholder="your.email@example.com"
                      data-testid="input-register-email"
                    />
                    {registerForm.formState.errors.email && (
                      <p className="text-sm text-destructive mt-1">
                        {registerForm.formState.errors.email.message}
                      </p>
                    )}
                  </div>
                  <div>
                    <Label htmlFor="register-password">Password</Label>
                    <Input
                      {...registerForm.register("password")}
                      id="register-password"
                      type="password"
                      placeholder="Create a password"
                      data-testid="input-register-password"
                    />
                    {registerForm.formState.errors.password && (
                      <p className="text-sm text-destructive mt-1">
                        {registerForm.formState.errors.password.message}
                      </p>
                    )}
                  </div>
                  <div className="grid grid-cols-2 gap-2">
                    <div>
                      <Label htmlFor="firstName">First Name</Label>
                      <Input
                        {...registerForm.register("firstName")}
                        id="firstName"
                        placeholder="First"
                        data-testid="input-first-name"
                      />
                    </div>
                    <div>
                      <Label htmlFor="lastName">Last Name</Label>
                      <Input
                        {...registerForm.register("lastName")}
                        id="lastName"
                        placeholder="Last"
                        data-testid="input-last-name"
                      />
                    </div>
                  </div>
                  <Button
                    type="submit"
                    className="w-full"
                    disabled={registerMutation.isPending}
                    data-testid="button-register-submit"
                  >
                    {registerMutation.isPending ? "Creating Account..." : "Create Account"}
                  </Button>
                </form>
              )}

              <div className="text-center">
                <Button
                  variant="ghost"
                  onClick={() => setIsLogin(!isLogin)}
                  data-testid="button-toggle-auth"
                >
                  {isLogin ? "Need an account? Sign up" : "Have an account? Login"}
                </Button>
              </div>
            </CardContent>
          </Card>
        </div>

        {/* Hero Section */}
        <div className="flex items-center justify-center">
          <div className="text-center max-w-md">
            <div className="text-8xl mb-6 animate-bounce">🍬</div>
            <h2 className="text-4xl font-candy text-foreground mb-4">
              Build Your Candy Empire!
            </h2>
            <p className="text-lg text-muted-foreground mb-6">
              Click candies, buy buildings, and become the ultimate candy tycoon.
              Your progress is saved automatically!
            </p>

            <div className="grid gap-4 text-sm">
              <div className="flex items-center justify-center space-x-2">
                <span className="text-2xl">👆</span>
                <span>Click to earn candies</span>
              </div>
              <div className="flex items-center justify-center space-x-2">
                <span className="text-2xl">🏭</span>
                <span>Buy buildings for passive income</span>
              </div>
              <div className="flex items-center justify-center space-x-2">
                <span className="text-2xl">🏆</span>
                <span>Unlock achievements</span>
              </div>
              <div className="flex items-center justify-center space-x-2">
                <span className="text-2xl">📈</span>
                <span>Compete on leaderboards</span>
              </div>
            </div>
          </div>
        </div>
      </div>
    </div>
  );
}