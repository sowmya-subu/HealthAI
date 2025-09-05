import { Link } from "wouter";
import { Button } from "@/components/ui/button";
import { Card, CardContent } from "@/components/ui/card";
import { LogIn } from "lucide-react";

export default function Landing() {
  return (
    <main className="min-h-screen bg-gradient-to-br from-background to-secondary/20">
      <div className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8">
        {/* Hero Section */}
        <div className="pt-20 pb-16 text-center">
          <div className="max-w-4xl mx-auto">
            <h1 className="text-4xl md:text-6xl font-bold text-foreground mb-6 leading-tight">
              Simple, Personalized<br />
              <span className="text-primary">Gut Health & Habits</span>
            </h1>
            <p className="text-xl text-muted-foreground mb-8 max-w-2xl mx-auto">
              Discover your wellness journey with personalized insights, gentle habit tracking, and supportive guidance tailored just for you.
            </p>
            <div className="flex flex-col sm:flex-row gap-4 justify-center">
              <Link href="/intake">
                <Button 
                  size="lg" 
                  className="px-8 py-4 text-lg font-medium shadow-lg hover:shadow-xl transform hover:-translate-y-1 duration-200"
                  data-testid="button-start-journey"
                >
                  Start Your Wellness Journey
                </Button>
              </Link>
              <Link href="/login">
                <Button 
                  variant="outline"
                  size="lg" 
                  className="px-8 py-4 text-lg font-medium shadow-lg hover:shadow-xl transform hover:-translate-y-1 duration-200"
                  data-testid="button-login"
                >
                  <LogIn className="h-5 w-5 mr-2" />
                  Log In to Dashboard
                </Button>
              </Link>
            </div>
          </div>
          
          {/* Hero Image */}
          <div className="mt-16 max-w-4xl mx-auto">
            <img 
              src="https://images.unsplash.com/photo-1544367567-0f2fcb009e0b?ixlib=rb-4.0.3&ixid=MnwxMjA3fDB8MHxwaG90by1wYWdlfHx8fGVufDB8fHx8&auto=format&fit=crop&w=1600&h=900" 
              alt="Peaceful wellness setup with plants and natural elements" 
              className="rounded-2xl shadow-2xl w-full h-auto"
              data-testid="img-hero"
            />
          </div>
        </div>

        {/* Features Preview */}
        <div className="py-20">
          <div className="text-center mb-16">
            <h2 className="text-3xl md:text-4xl font-bold text-foreground mb-4">
              Your Wellness Journey Made Simple
            </h2>
            <p className="text-lg text-muted-foreground max-w-2xl mx-auto">
              Track, learn, and grow with personalized insights that fit seamlessly into your daily routine.
            </p>
          </div>
          
          <div className="grid md:grid-cols-3 gap-8">
            <Card className="shadow-md">
              <CardContent className="p-8">
                <div className="w-12 h-12 bg-primary/10 rounded-lg flex items-center justify-center mb-4">
                  <span className="text-2xl">💬</span>
                </div>
                <h3 className="text-xl font-semibold mb-3">Friendly Assessment</h3>
                <p className="text-muted-foreground">
                  Answer simple questions about your lifestyle in a conversational, non-clinical way.
                </p>
              </CardContent>
            </Card>
            
            <Card className="shadow-md">
              <CardContent className="p-8">
                <div className="w-12 h-12 bg-primary/10 rounded-lg flex items-center justify-center mb-4">
                  <span className="text-2xl">🌱</span>
                </div>
                <h3 className="text-xl font-semibold mb-3">Personalized Insights</h3>
                <p className="text-muted-foreground">
                  Get gentle, actionable recommendations based on your unique health patterns.
                </p>
              </CardContent>
            </Card>
            
            <Card className="shadow-md">
              <CardContent className="p-8">
                <div className="w-12 h-12 bg-primary/10 rounded-lg flex items-center justify-center mb-4">
                  <span className="text-2xl">📊</span>
                </div>
                <h3 className="text-xl font-semibold mb-3">Simple Tracking</h3>
                <p className="text-muted-foreground">
                  Log your daily habits with just a few taps and watch your progress unfold.
                </p>
              </CardContent>
            </Card>
          </div>
        </div>

        {/* Community Features */}
        <div className="py-20 bg-secondary/10 rounded-3xl">
          <div className="text-center mb-16">
            <h2 className="text-3xl md:text-4xl font-bold text-foreground mb-4">
              Connect & Grow Together
            </h2>
            <p className="text-lg text-muted-foreground max-w-2xl mx-auto">
              Join our supportive community to share your journey, participate in challenges, and celebrate wins together.
            </p>
          </div>
          
          <div className="grid md:grid-cols-2 gap-8 max-w-4xl mx-auto">
            <Card className="shadow-md hover:shadow-lg transition-shadow">
              <CardContent className="p-8">
                <div className="w-12 h-12 bg-primary/10 rounded-lg flex items-center justify-center mb-4">
                  <span className="text-2xl">🎯</span>
                </div>
                <h3 className="text-xl font-semibold mb-3">Wellness Challenges</h3>
                <p className="text-muted-foreground mb-4">
                  Join group challenges like "10-Day Fiber Fix" and "Hydration Hero" to build healthy habits with others.
                </p>
                <Link href="/challenges">
                  <Button variant="outline" className="w-full" data-testid="button-explore-challenges">
                    Explore Challenges
                  </Button>
                </Link>
              </CardContent>
            </Card>
            
            <Card className="shadow-md hover:shadow-lg transition-shadow">
              <CardContent className="p-8">
                <div className="w-12 h-12 bg-primary/10 rounded-lg flex items-center justify-center mb-4">
                  <span className="text-2xl">🤝</span>
                </div>
                <h3 className="text-xl font-semibold mb-3">Community Support</h3>
                <p className="text-muted-foreground mb-4">
                  Share your progress, ask questions, and celebrate wins in a privacy-first community environment.
                </p>
                <Link href="/communities">
                  <Button variant="outline" className="w-full" data-testid="button-join-community">
                    Join Community
                  </Button>
                </Link>
              </CardContent>
            </Card>
          </div>
        </div>
      </div>
    </main>
  );
}
