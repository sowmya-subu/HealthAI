import { Switch, Route } from "wouter";
import { queryClient } from "./lib/queryClient";
import { QueryClientProvider } from "@tanstack/react-query";
import { Toaster } from "@/components/ui/toaster";
import { TooltipProvider } from "@/components/ui/tooltip";
import Navigation from "@/components/navigation";
import Landing from "@/pages/landing";
import Login from "@/pages/login";
import Intake from "@/pages/intake";
import Insights from "@/pages/insights";
import Dashboard from "@/pages/dashboard";
import Home from "@/pages/home";
import Profile from "@/pages/profile";
import ProfileOnboarding from "@/pages/profile-onboarding";
import Challenges from "@/pages/challenges";
import Communities from "@/pages/communities";
import About from "@/pages/about";
import NotFound from "@/pages/not-found";
import DetailedInsights from "@/pages/detailed-insights";
import ChallengeDetail from "@/pages/challenge-detail";
import { useAuth } from "@/hooks/useAuth";

function Router() {
  const { isAuthenticated, isLoading } = useAuth();

  if (isLoading) {
    return (
      <div className="min-h-screen bg-gradient-to-br from-green-50 via-blue-50 to-purple-50 flex items-center justify-center">
        <div className="text-center">
          <div className="animate-spin rounded-full h-12 w-12 border-b-2 border-green-600 mx-auto mb-4"></div>
          <p className="text-gray-600">Loading...</p>
        </div>
      </div>
    );
  }

  if (isAuthenticated) {
    return (
      <Switch>
        <Route path="/" component={Home} />
        <Route path="/home" component={Home} />
        <Route path="/dashboard" component={Dashboard} />
        <Route path="/profile" component={Profile} />
        <Route path="/challenges" component={Challenges} />
        <Route path="/challenges/:challengeId" component={ChallengeDetail} />
        <Route path="/communities" component={Communities} />
        <Route path="/intake" component={Intake} />
        <Route path="/insights/:userId" component={Insights} />
        <Route path="/insights-report/:userId" component={DetailedInsights} />
        <Route path="/profile-onboarding" component={ProfileOnboarding} />
        <Route path="/about" component={About} />
        <Route component={NotFound} />
      </Switch>
    );
  }

  return (
    <Switch>
      <Route path="/" component={Landing} />
      <Route path="/login" component={Login} />
      <Route path="/intake" component={Intake} />
      <Route path="/insights/:userId" component={Insights} />
      <Route path="/about" component={About} />
      <Route component={NotFound} />
    </Switch>
  );
}

function App() {
  return (
    <QueryClientProvider client={queryClient}>
      <TooltipProvider>
        <div className="min-h-screen bg-background">
          <Navigation />
          <Router />
        </div>
        <Toaster />
      </TooltipProvider>
    </QueryClientProvider>
  );
}

export default App;
