import { useState, useEffect } from "react";
import { useLocation } from "wouter";
import { useMutation } from "@tanstack/react-query";
import { Card, CardContent } from "@/components/ui/card";
import { Button } from "@/components/ui/button";
import { Progress } from "@/components/ui/progress";
import { useToast } from "@/hooks/use-toast";
import { useAuth } from "@/hooks/useAuth";
import { apiRequest } from "@/lib/queryClient";

interface Question {
  id: string;
  message: string;
  multiChoice?: boolean;
  maxSelection?: number;
  options?: Array<{
    value: string;
    text: string;
  }>;
}

const questions: Question[] = [
  {
    id: "bodyConstitution",
    message: "Which of these best describes your physical characteristics?",
    multiChoice: true,
    maxSelection: 3,
    options: [
      { value: "slender_build", text: "I have a naturally slender or lean build" },
      { value: "athletic_build", text: "I have an athletic or medium build" },
      { value: "solid_build", text: "I have a solid, sturdy, or heavier build" },
      { value: "cold_sensitive", text: "I get cold easily and prefer warm weather" },
      { value: "heat_sensitive", text: "I get hot easily and prefer cool weather" },
      { value: "high_energy", text: "I have high energy but it comes in bursts" },
      { value: "calm_nature", text: "I'm naturally calm and steady" }
    ]
  },
  {
    id: "digestiveFire",
    message: "How would you describe your appetite and digestion?",
    multiChoice: true,
    maxSelection: 3,
    options: [
      { value: "strong_appetite", text: "I have a strong, regular appetite" },
      { value: "variable_appetite", text: "My appetite varies - sometimes high, sometimes low" },
      { value: "weak_appetite", text: "I have a generally weak appetite" },
      { value: "intense_hunger", text: "When I'm hungry, I get really hungry (hangry)" },
      { value: "can_skip_meals", text: "I can easily skip meals without discomfort" },
      { value: "bloated_after_meals", text: "I often feel bloated or heavy after eating" },
      { value: "heavy_after_meals", text: "I feel sluggish after large meals" }
    ]
  },
  {
    id: "eliminationPatterns",
    message: "What's your typical elimination pattern?",
    options: [
      { value: "regular_daily", text: "Regular, once or twice daily" },
      { value: "constipated", text: "Often constipated or infrequent" },
      { value: "loose_stools", text: "Tend toward loose stools" },
      { value: "irregular_timing", text: "Irregular timing and consistency" }
    ]
  },
  {
    id: "sleepQuality",
    message: "How would you describe your sleep patterns?",
    multiChoice: true,
    maxSelection: 3,
    options: [
      { value: "trouble_falling_asleep", text: "I have trouble falling asleep" },
      { value: "frequent_waking", text: "I wake up frequently during the night" },
      { value: "not_enough_hours", text: "I don't get enough hours of sleep" },
      { value: "feel_rested", text: "I generally wake up feeling rested" },
      { value: "light_sleeper", text: "I'm a light sleeper" },
      { value: "heavy_sleeper", text: "I'm a heavy sleeper" }
    ]
  },
  {
    id: "energyLevel",
    message: "Which best describes your energy patterns?",
    multiChoice: true,
    maxSelection: 3,
    options: [
      { value: "morning_person", text: "I'm naturally a morning person" },
      { value: "night_owl", text: "I'm more of a night owl" },
      { value: "afternoon_crashes", text: "I experience afternoon energy crashes" },
      { value: "steady_energy", text: "My energy stays fairly steady throughout the day" },
      { value: "always_tired", text: "I often feel tired regardless of sleep" },
      { value: "bursts_energy", text: "My energy comes in bursts" }
    ]
  },
  {
    id: "eatingHabits",
    message: "What are your current eating patterns?",
    multiChoice: true,
    maxSelection: 3,
    options: [
      { value: "regular_meal_times", text: "I eat at regular times each day" },
      { value: "irregular_meal_times", text: "My meal times vary significantly" },
      { value: "skipping_meals", text: "I often skip meals" },
      { value: "emotional_eating", text: "I eat when I'm stressed or emotional" },
      { value: "late_night_eating", text: "I often eat late at night" },
      { value: "mindful_eating", text: "I try to eat mindfully and slowly" }
    ]
  },
  {
    id: "foodReactions",
    message: "Do you experience any of these after eating?",
    multiChoice: true,
    maxSelection: 4,
    options: [
      { value: "bloating", text: "Bloating or gas" },
      { value: "heartburn", text: "Heartburn or acid reflux" },
      { value: "food_cravings", text: "Strong cravings for specific foods" },
      { value: "energy_dips", text: "Energy dips after meals" },
      { value: "mood_changes", text: "Mood changes related to eating" },
      { value: "none", text: "None of these - I generally feel fine after eating" }
    ]
  },
];

export default function Intake() {
  const [currentStep, setCurrentStep] = useState(0);
  const [responses, setResponses] = useState<Record<string, string | string[]>>({});
  const [selectedOptions, setSelectedOptions] = useState<string[]>([]);
  const [emailInput, setEmailInput] = useState("");
  const [showSignupPrompt, setShowSignupPrompt] = useState(false);
  const [, setLocation] = useLocation();
  const { toast } = useToast();
  const { isAuthenticated, user } = useAuth();

  const submitIntakeMutation = useMutation({
    mutationFn: async (data: any) => {
      const response = await apiRequest("POST", "/api/intake", data);
      return response.json();
    },
    onSuccess: (data) => {
      toast({
        title: "Assessment Complete! 🎉",
        description: "Your personalized insights are ready.",
      });
      // Redirect to detailed insights report instead of basic insights
      setLocation(`/insights-report/${data.userId}`);
    },
    onError: (error) => {
      console.error("Intake submission failed:", error);
      toast({
        title: "Oops! Something went wrong",
        description: "Please try again in a moment.",
        variant: "destructive",
      });
    }
  });

  // Use all questions regardless of auth status (no email question anymore)
  const filteredQuestions = questions;

  const currentQuestion = filteredQuestions[currentStep];
  const progress = ((currentStep + 1) / filteredQuestions.length) * 100;

  // Reset selected options when question changes
  useEffect(() => {
    setSelectedOptions([]);
    setEmailInput("");
  }, [currentStep]);

  const handleSingleChoice = (optionValue: string) => {
    // Store single choice as array for backend compatibility
    const newResponses = { ...responses, [currentQuestion.id]: [optionValue] };
    setResponses(newResponses);
    
    setTimeout(() => {
      if (currentStep < filteredQuestions.length - 1) {
        setCurrentStep(currentStep + 1);
      } else {
        // End of questionnaire - show signup prompt or submit if authenticated
        if (isAuthenticated) {
          submitForm(newResponses);
        } else {
          // Store responses and show signup prompt
          setResponses(newResponses);
          setShowSignupPrompt(true);
        }
      }
    }, 300);
  };

  const toggleOption = (value: string) => {
    setSelectedOptions(prev => 
      prev.includes(value) 
        ? prev.filter(opt => opt !== value)
        : [...prev, value]
    );
  };

  const handleMultiChoiceContinue = () => {
    if (selectedOptions.length === 0) return;
    
    const newResponses = { ...responses, [currentQuestion.id]: selectedOptions };
    setResponses(newResponses);
    setSelectedOptions([]);

    setTimeout(() => {
      if (currentStep < filteredQuestions.length - 1) {
        setCurrentStep(currentStep + 1);
      } else {
        // End of questionnaire - show signup prompt or submit if authenticated
        if (isAuthenticated) {
          submitForm(newResponses);
        } else {
          // Store responses and show signup prompt
          setResponses(newResponses);
          setShowSignupPrompt(true);
        }
      }
    }, 300);
  };

  const handleEmailSubmit = () => {
    if (!emailInput.trim()) return;
    
    const newResponses = { ...responses, email: emailInput.trim() };
    submitForm(newResponses);
  };

  const submitForm = (finalResponses: Record<string, string | string[]>) => {
    // Ensure all required fields exist as arrays with defaults
    const submissionData = {
      sleepQuality: finalResponses.sleepQuality || [],
      energyLevel: finalResponses.energyLevel || [],
      digestionHealth: [], // Not used in current questions but required by schema
      eatingHabits: finalResponses.eatingHabits || [],
      bodyConstitution: finalResponses.bodyConstitution || [],
      digestiveFire: finalResponses.digestiveFire || [],
      eliminationPatterns: finalResponses.eliminationPatterns || [],
      foodReactions: finalResponses.foodReactions || [],
      dietaryRestrictions: [], // Not used in current questions but required by schema
      email: isAuthenticated ? user?.email || 'authenticated@user.com' : 'temp@example.com'
    };
    submitIntakeMutation.mutate(submissionData);
  };

  // When user signs up after questionnaire, submit responses and redirect to detailed insights
  const handleSignupSuccess = (userId: string) => {
    const submissionData = {
      sleepQuality: responses.sleepQuality || [],
      energyLevel: responses.energyLevel || [],
      digestionHealth: [],
      eatingHabits: responses.eatingHabits || [],
      bodyConstitution: responses.bodyConstitution || [],
      digestiveFire: responses.digestiveFire || [],
      eliminationPatterns: responses.eliminationPatterns || [],
      foodReactions: responses.foodReactions || [],
      dietaryRestrictions: [],
      email: user?.email || 'authenticated@user.com'
    };
    
    // Submit intake and redirect to detailed insights
    submitIntakeMutation.mutate(submissionData);
  };

  // Show signup prompt if questionnaire is complete and user is not authenticated
  if (showSignupPrompt && !isAuthenticated) {
    return (
      <div className="min-h-screen bg-background py-8">
        <div className="max-w-2xl mx-auto px-4 sm:px-6 lg:px-8">
          <Card className="shadow-lg">
            <CardContent className="p-6 md:p-8 text-center">
              <div className="mb-8">
                <div className="w-16 h-16 bg-primary rounded-full flex items-center justify-center mx-auto mb-4">
                  <span className="text-2xl">🎉</span>
                </div>
                <h2 className="text-2xl font-bold text-foreground mb-2">
                  Assessment Complete!
                </h2>
                <p className="text-muted-foreground">
                  Sign up to view your personalized wellness insights and start your journey to better health.
                </p>
              </div>
              
              <div className="space-y-4">
                <Button 
                  size="lg" 
                  className="w-full"
                  onClick={() => setLocation('/login')}
                  data-testid="button-signup-prompt"
                >
                  Sign Up to View Your Insights
                </Button>
                
                <p className="text-sm text-muted-foreground">
                  Already have an account?{' '}
                  <button 
                    onClick={() => setLocation('/login')}
                    className="text-primary hover:underline"
                  >
                    Sign in here
                  </button>
                </p>
              </div>
            </CardContent>
          </Card>
        </div>
      </div>
    );
  }

  if (!currentQuestion) {
    return <div>Loading...</div>;
  }

  return (
    <div className="min-h-screen bg-background py-8">
      <div className="max-w-2xl mx-auto px-4 sm:px-6 lg:px-8">
        <Card className="shadow-lg min-h-[600px] flex flex-col">
          <CardContent className="p-6 md:p-8 flex-1 flex flex-col">
            {/* Progress Indicator */}
            <div className="mb-8">
              <div className="flex items-center justify-between text-sm text-muted-foreground mb-2">
                <span>Step {currentStep + 1} of {filteredQuestions.length}</span>
                <span>{Math.round(progress)}% complete</span>
              </div>
              <Progress value={progress} className="h-2" data-testid="progress-intake" />
            </div>

            {/* Current Question - Fixed positioning */}
            <div className="mb-8 min-h-[120px] flex items-start">
              <div className="flex items-start space-x-3 w-full">
                <div className="w-10 h-10 bg-primary rounded-full flex items-center justify-center flex-shrink-0">
                  <span className="text-primary-foreground">🌿</span>
                </div>
                <div className="bg-secondary p-4 rounded-2xl rounded-tl-lg flex-1">
                  <p className="text-foreground text-lg font-medium leading-relaxed">{currentQuestion.message}</p>
                </div>
              </div>
            </div>

            {/* Response Options */}
            <div className="space-y-3 flex-1" data-testid="response-options">
              {currentQuestion.multiChoice ? (
                /* Multi-choice options */
                <>
                  {currentQuestion.options?.map((option, index) => (
                    <div
                      key={index}
                      className={`p-4 border rounded-lg cursor-pointer transition-colors ${
                        selectedOptions.includes(option.value) 
                          ? 'border-primary bg-primary/5' 
                          : 'border-border hover:bg-muted'
                      }`}
                      onClick={() => toggleOption(option.value)}
                      data-testid={`checkbox-option-${index}`}
                    >
                      <div className="flex items-center space-x-3">
                        <div className={`w-5 h-5 border-2 rounded flex items-center justify-center ${
                          selectedOptions.includes(option.value) 
                            ? 'border-primary bg-primary' 
                            : 'border-border'
                        }`}>
                          {selectedOptions.includes(option.value) && (
                            <span className="text-primary-foreground text-xs">✓</span>
                          )}
                        </div>
                        <span className="text-foreground">{option.text}</span>
                      </div>
                    </div>
                  ))}
                  <Button
                    className="w-full mt-4"
                    onClick={handleMultiChoiceContinue}
                    disabled={selectedOptions.length === 0}
                    data-testid="button-continue-multi"
                  >
                    Continue ({selectedOptions.length} selected)
                  </Button>
                </>
              ) : (
                /* Single choice options */
                currentQuestion.options?.map((option, index) => (
                  <div
                    key={index}
                    className="p-4 border border-border rounded-lg cursor-pointer transition-colors hover:bg-muted"
                    onClick={() => handleSingleChoice(option.value)}
                    data-testid={`single-option-${index}`}
                  >
                    <span className="text-foreground">{option.text}</span>
                  </div>
                ))
              )}
            </div>
          </CardContent>
        </Card>
      </div>
    </div>
  );
}