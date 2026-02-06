import { useState } from "react";
import { useNavigate } from "react-router-dom";
import Logo from "@/components/Logo";
import { Eye, EyeOff } from "lucide-react";

// Configure the API endpoint here
const API_BASE_URL = "https://anansiai.com/dotnet-api";
const LOGIN_ENDPOINT = `${API_BASE_URL}/api/Auth/login`; // Real backend API

export default function Login() {
  const navigate = useNavigate();
  const [email, setEmail] = useState("");
  const [password, setPassword] = useState("");
  const [showPassword, setShowPassword] = useState(false);
  const [loading, setLoading] = useState(false);
  const [error, setError] = useState("");

  const handleLogin = async (e: React.FormEvent) => {
    e.preventDefault();
    setLoading(true);
    setError("");

    try {
      console.log("Attempting login with email:", email);

      const isAdminEmail = email.toLowerCase().includes("admin");

      // Bypassing API for mentors as per user request
      if (!isAdminEmail) {
        console.log("Mentor login detected, using dummy data bypass");
        localStorage.setItem("userEmail", email);
        localStorage.setItem("userRole", "mentor");
        localStorage.setItem("authToken", "dummy-mentor-token");

        setTimeout(() => {
          navigate("/mentor/dashboard");
        }, 500);
        return;
      }

      console.log("Admin login detected, using API endpoint:", LOGIN_ENDPOINT);

      const requestBody = JSON.stringify({
        email,
        password,
      });

      const response = await fetch(LOGIN_ENDPOINT, {
        method: "POST",
        headers: {
          "Content-Type": "application/json",
        },
        body: requestBody,
      });

      console.log("Response status:", response.status);
      console.log("Response statusText:", response.statusText);
      console.log("Response headers:", {
        contentType: response.headers.get("content-type"),
        contentLength: response.headers.get("content-length"),
      });

      // Check if response has content
      const contentType = response.headers.get("content-type");
      let data: any = {};
      let responseText = "";

      // Always try to get response text first for better debugging
      responseText = await response.text();
      console.log("Response text:", responseText);

      // Try to parse as JSON if it looks like JSON or header says so
      if (responseText && (responseText.trim().startsWith("{") || responseText.trim().startsWith("[") || contentType?.includes("application/json"))) {
        try {
          data = JSON.parse(responseText);
          console.log("Parsed data:", data);
        } catch (e) {
          console.log("Failed to parse JSON response");
        }
      }

      // Handle successful response (200, 204, or 2xx status)
      if (response.ok || response.status === 200 || response.status === 204) {
        console.log("Login successful (status ok)");

        // Store authentication token and user info
        if (data?.token) {
          localStorage.setItem("authToken", data.token);
          console.log("Token stored");
        }
        localStorage.setItem("userEmail", email);

        // Determine user role based on email or response data
        // Prioritize admin email for redirection
        let role = "mentor";
        const userRoleFromBackend = data?.role?.toLowerCase();

        if (userRoleFromBackend === "admin" || email.toLowerCase().includes("admin")) {
          role = "admin";
        }

        localStorage.setItem("userRole", role);

        console.log("Role determined:", role);
        console.log("Navigating to:", role === "admin" ? "/admin/dashboard" : "/mentor/dashboard");

        // Navigate to appropriate dashboard
        setTimeout(() => {
          if (role === "admin") {
            navigate("/admin/dashboard");
          } else {
            navigate("/mentor/dashboard");
          }
        }, 100);
      } else {
        // Handle error response
        let errorMsg = data?.message || data?.error || `Server returned status ${response.status}`;

        if (response.status === 404) {
          errorMsg = `Login endpoint not found: ${LOGIN_ENDPOINT}. Please verify the correct API endpoint.`;
        } else if (response.status === 400) {
          errorMsg = data?.message || data?.error || "Bad request. Check request format or credentials.";
          console.error("API validation error details:", data);
        }

        console.error("API error response:", errorMsg);
        console.error("Endpoint used:", LOGIN_ENDPOINT);
        console.error("Status code:", response.status);
        console.error("Full response data:", JSON.stringify(data, null, 2));
        console.error("Raw response text:", responseText);

        // If we have raw response text, show that instead
        if (responseText && responseText.trim()) {
          // Check if it's the known backend crash message
          if (responseText.includes("Object reference not set")) {
            throw new Error(`Backend Error (NullReferenceException): The server crashed while processing the request. This usually happens if the DTO doesn't match or a service is null in the backend controller. Raw response: "${responseText.trim()}"`);
          }
          throw new Error(`API Error: ${responseText.trim()}`);
        }
        throw new Error(errorMsg);
      }
    } catch (err) {
      const errorMessage = err instanceof Error ? err.message : "Login failed. Please try again.";
      console.error("Login error:", errorMessage);
      console.error("Full error:", err);
      setError(errorMessage);
    } finally {
      setLoading(false);
    }
  };

  return (
    <div className="min-h-screen bg-gradient-to-br from-primary/5 to-accent/5 flex items-center justify-center p-4">
      <div className="w-full max-w-md">
        {/* Card */}
        <div className="bg-background rounded-lg border-2 border-primary/15 shadow-lg p-8" style={{ background: "linear-gradient(135deg, hsl(0 0% 100%) 0%, hsla(215, 30%, 96%) 100%)" }}>
          {/* Logo */}
          <div className="flex justify-center mb-6">
            <Logo size="md" />
          </div>

          <h1 className="text-2xl font-bold text-foreground mb-2 text-center">
            Welcome Back
          </h1>
          <p className="text-sm text-muted-foreground text-center mb-8">
            Sign in to access your dashboard
          </p>

          <form onSubmit={handleLogin} className="space-y-4">
            {/* Error Message */}
            {error && (
              <div className="p-3 rounded-lg bg-red-50 dark:bg-red-950 border border-red-200 dark:border-red-800 space-y-2">
                <p className="text-sm font-semibold text-red-600 dark:text-red-400">Login Error</p>
                <p className="text-xs text-red-600 dark:text-red-400">{error}</p>
                {error.includes("404") && (
                  <p className="text-xs text-red-500 dark:text-red-300 pt-2 border-t border-red-200 dark:border-red-800">
                    <strong>Note:</strong> Update <code className="bg-red-100 dark:bg-red-900 px-1 rounded">LOGIN_ENDPOINT</code> in Login.tsx to match your actual API endpoint.
                  </p>
                )}
              </div>
            )}

            {/* Email */}
            <div>
              <label className="block text-sm font-medium text-foreground mb-2">
                Email Address
              </label>
              <input
                type="email"
                value={email}
                onChange={(e) => setEmail(e.target.value)}
                placeholder="you@example.com"
                className="w-full px-4 py-2 rounded-lg border border-border bg-background text-foreground placeholder:text-muted-foreground focus:outline-none focus:ring-2 focus:ring-primary focus:border-transparent"
                required
              />
            </div>

            {/* Password */}
            <div>
              <label className="block text-sm font-medium text-foreground mb-2">
                Password
              </label>
              <div className="relative">
                <input
                  type={showPassword ? "text" : "password"}
                  value={password}
                  onChange={(e) => setPassword(e.target.value)}
                  placeholder="••••••••"
                  className="w-full px-4 py-2 rounded-lg border border-border bg-background text-foreground placeholder:text-muted-foreground focus:outline-none focus:ring-2 focus:ring-primary focus:border-transparent"
                  required
                />
                <button
                  type="button"
                  onClick={() => setShowPassword(!showPassword)}
                  className="absolute right-3 top-2.5 text-muted-foreground hover:text-foreground transition-colors"
                >
                  {showPassword ? (
                    <EyeOff className="h-5 w-5" />
                  ) : (
                    <Eye className="h-5 w-5" />
                  )}
                </button>
              </div>
            </div>

            {/* Submit Button */}
            <button
              type="submit"
              disabled={loading}
              className="skillgo-button-primary w-full py-2 px-4 font-medium rounded-lg disabled:opacity-50 disabled:cursor-not-allowed mt-6"
            >
              {loading ? "Signing in..." : "Sign In"}
            </button>
          </form>

        </div>

        {/* Footer Text */}
        <p className="text-center text-xs text-muted-foreground mt-8 font-medium">
          Empower Your Skills with SkillGo
        </p>
      </div>
    </div>
  );
}
