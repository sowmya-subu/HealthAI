import { Switch, Route } from "wouter";
import { queryClient } from "./lib/queryClient";
import { QueryClientProvider } from "@tanstack/react-query";
import { Toaster } from "@/components/ui/toaster";
import { TooltipProvider } from "@/components/ui/tooltip";
import Navigation from "@/components/navigation";
import Landing from "@/pages/landing";
import Intake from "@/pages/intake";
import Insights from "@/pages/insights";
import Dashboard from "@/pages/dashboard";
import ProfileOnboarding from "@/pages/profile-onboarding";
import Challenges from "@/pages/challenges";
import Communities from "@/pages/communities";
import NotFound from "@/pages/not-found";

function Router() {
  return (
    <Switch>
      <Route path="/" component={Landing} />
      <Route path="/intake" component={Intake} />
      <Route path="/insights/:userId" component={Insights} />
      <Route path="/dashboard/:userId" component={Dashboard} />
      <Route path="/profile-onboarding" component={ProfileOnboarding} />
      <Route path="/challenges" component={Challenges} />
      <Route path="/communities" component={Communities} />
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
