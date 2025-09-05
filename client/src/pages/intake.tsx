import { useState, useEffect } from "react";
import { useLocation } from "wouter";
import { Button } from "@/components/ui/button";
import { Card, CardContent } from "@/components/ui/card";
import { Progress } from "@/components/ui/progress";
import { useMutation } from "@tanstack/react-query";
import { apiRequest } from "@/lib/queryClient";
import { useToast } from "@/hooks/use-toast";
import { useAuth } from "@/hooks/useAuth";
import ChatBubble from "@/components/chat-bubble";

const questions = [
  {
    id: "sleepQuality",
    message: "Hi there! I'm here to help you on your wellness journey. Let's start with some friendly questions about your lifestyle. How are you sleeping these days? Select all that apply:",
    multiChoice: true,
    options: [
      { text: "I sleep 7-9 hours consistently 😴", value: "good_duration" },
      { text: "I have trouble falling asleep 🛌", value: "trouble_falling_asleep" },
      { text: "I wake up frequently during the night 🌙", value: "frequent_waking" },
      { text: "I don't get enough sleep hours ⏰", value: "not_enough_hours" },
      { text: "I feel rested when I wake up ☀️", value: "feel_rested" }
    ]
  },
  {
    id: "energyLevel",
    message: "Thanks for sharing! How's your energy throughout the day? Select any that you experience:",
    multiChoice: true,
    options: [
      { text: "Pretty steady energy most days ⚡", value: "steady_energy" },
      { text: "Morning fatigue and grogginess 🌅", value: "morning_fatigue" },
      { text: "Afternoon energy crashes 📉", value: "afternoon_crashes" },
      { text: "Evening energy dips 🌆", value: "evening_dips" },
      { text: "Energy spikes after meals 🍽️", value: "post_meal_energy" }
    ]
  },
  {
    id: "digestionHealth",
    message: "I hear you! Now let's talk about your tummy. What digestive experiences do you have? Select any that apply:",
    multiChoice: true,
    options: [
      { text: "Generally good digestion 😊", value: "good_digestion" },
      { text: "Bloating after meals 😮‍💨", value: "bloating" },
      { text: "Irregular bowel movements 😕", value: "irregularity" },
      { text: "Stomach discomfort or pain 😣", value: "discomfort" },
      { text: "Gas or flatulence issues 💨", value: "gas" }
    ]
  },
  {
    id: "eatingHabits",
    message: "How do you approach your meals and eating habits? Select all that describe you:",
    multiChoice: true,
    options: [
      { text: "I cook at home regularly 🍳", value: "cook_at_home" },
      { text: "I eat out frequently 🍽️", value: "eat_out" },
      { text: "I sometimes skip meals ⏭️", value: "skip_meals" },
      { text: "I eat late at night 🌙", value: "late_night_eating" },
      { text: "I eat mindfully and slowly 🧘‍♀️", value: "mindful_eating" },
      { text: "I eat quickly or on-the-go 🏃‍♀️", value: "quick_eating" }
    ]
  },
  {
    id: "bodyConstitution",
    message: "Great! Now let's understand your natural constitution better. How would you describe your body and preferences? Select what resonates with you:",
    multiChoice: true,
    options: [
      { text: "I tend to feel cold easily and prefer warmth 🔥", value: "cold_sensitive" },
      { text: "I tend to run hot and prefer cooler environments ❄️", value: "heat_sensitive" },
      { text: "I have a naturally slender build 🌿", value: "slender_build" },
      { text: "I have a medium, athletic build 💪", value: "athletic_build" },
      { text: "I have a heavier, solid build 🌳", value: "solid_build" },
      { text: "I'm very active and energetic ⚡", value: "high_energy" },
      { text: "I prefer calm, steady activities 🧘", value: "calm_nature" }
    ]
  },
  {
    id: "digestiveFire",
    message: "Let's talk about your appetite and hunger patterns. How does your digestive fire feel? Select what applies:",
    multiChoice: true,
    options: [
      { text: "I have a strong, regular appetite 🔥", value: "strong_appetite" },
      { text: "My appetite varies from day to day 📈", value: "variable_appetite" },
      { text: "I often don't feel very hungry 😐", value: "weak_appetite" },
      { text: "I get very hangry when I miss meals 😤", value: "intense_hunger" },
      { text: "I can easily skip meals without discomfort ✨", value: "can_skip_meals" },
      { text: "I crave warm, cooked foods 🍲", value: "crave_warm_foods" },
      { text: "I prefer cold, raw foods 🥗", value: "crave_cold_foods" }
    ]
  },
  {
    id: "eliminationPatterns",
    message: "This is important for gut health - let's talk about your elimination patterns. How regular and comfortable are your bowel movements? Select what applies:",
    multiChoice: true,
    options: [
      { text: "Very regular, once or twice daily ✅", value: "regular_daily" },
      { text: "Somewhat irregular, every 2-3 days 📅", value: "irregular_timing" },
      { text: "Often constipated or difficult 😕", value: "constipated" },
      { text: "Sometimes loose or urgent 💨", value: "loose_stools" },
      { text: "Generally comfortable and easy 😊", value: "comfortable" },
      { text: "Often accompanied by gas or bloating 💨", value: "gas_bloating" }
    ]
  },
  {
    id: "foodReactions",
    message: "Let's understand how different foods affect you. What do you notice about your food preferences and reactions? Select all that apply:",
    multiChoice: true,
    options: [
      { text: "Dairy products make me feel heavy or congested 🥛", value: "dairy_sensitivity" },
      { text: "Spicy foods upset my stomach 🌶️", value: "spice_sensitivity" },
      { text: "I feel best with warm, cooked meals 🍲", value: "prefer_warm_foods" },
      { text: "Raw foods sometimes feel hard to digest 🥗", value: "raw_food_difficulty" },
      { text: "I crave sweet foods frequently 🍯", value: "sweet_cravings" },
      { text: "Caffeine makes me jittery or anxious ☕", value: "caffeine_sensitivity" },
      { text: "I feel great after eating most foods 😊", value: "good_food_tolerance" }
    ]
  },
  {
    id: "dietaryRestrictions",
    message: "Almost done! Do you follow any specific dietary preferences or have restrictions I should know about? This helps me tailor your recommendations perfectly. Select all that apply:",
    multiChoice: true,
    options: [
      { text: "I eat everything with no restrictions 🍽️", value: "no_restrictions" },
      { text: "Vegetarian (no meat or fish) 🌱", value: "vegetarian" },
      { text: "Vegan (no animal products) 🌿", value: "vegan" },
      { text: "Gluten-free or gluten sensitive 🌾", value: "gluten_free" },
      { text: "Dairy-free or lactose intolerant 🥛", value: "dairy_free" },
      { text: "Low FODMAP for digestive issues 🥬", value: "low_fodmap" },
      { text: "Keto or low-carb lifestyle 🥑", value: "keto_low_carb" },
      { text: "Intermittent fasting practice ⏰", value: "intermittent_fasting" },
      { text: "Nut allergies or sensitivities 🥜", value: "nut_allergies" }
    ]
  },
  {
    id: "email",
    message: "Perfect! Now I have everything I need to create your personalized Ayurvedic wellness plan. I'll need your email address to send you gentle reminders and track your progress.",
    isEmailInput: true
  }
];

export default function Intake() {
  const [currentStep, setCurrentStep] = useState(0);
  const [responses, setResponses] = useState<Record<string, string | string[]>>({});
  const [selectedOptions, setSelectedOptions] = useState<string[]>([]);
  const [chatHistory, setChatHistory] = useState<Array<{type: 'coach' | 'user', message: string}>>([]);
  const [, setLocation] = useLocation();
  const { toast } = useToast();
  const { isAuthenticated, user } = useAuth();
  const [showLoginPrompt, setShowLoginPrompt] = useState(false);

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
      // If already authenticated, go straight to insights
      if (isAuthenticated) {
        setLocation(`/insights/${data.userId}`);
      } else {
        // Show login prompt for non-authenticated users
        setResponses(prev => ({ ...prev, userId: data.userId }));
        setCurrentStep(questions.length);
        setChatHistory(prev => [...prev, { 
          type: 'coach', 
          message: "Perfect! 🎉 Your personalized wellness insights are ready! Creating an account will let you save your progress, track habits, join challenges, and connect with our wellness community. Would you like to create an account to unlock these features?"
        }]);
      }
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

  // Use filtered questions and adjusted progress

  const handleResponse = (value: string, displayText: string) => {
    // Add user response to chat history
    setChatHistory(prev => [...prev, { type: 'user', message: displayText }]);
    
    // Store response
    const newResponses = { ...responses, [adjustedCurrentQuestion.id]: value };
    setResponses(newResponses);

    // Reset selected options for next question
    setSelectedOptions([]);

    // Move to next question or submit
    setTimeout(() => {
      if (currentStep < filteredQuestions.length - 1) {
        setCurrentStep(currentStep + 1);
        setChatHistory(prev => [...prev, { type: 'coach', message: filteredQuestions[currentStep + 1].message }]);
      } else {
        // Submit intake - add email if authenticated
        const finalResponses = isAuthenticated 
          ? { ...newResponses, email: user?.email || 'authenticated@user.com' }
          : newResponses;
        submitIntakeMutation.mutate(finalResponses);
      }
    }, 1000);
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
    
    // Create display text for selected options
    const selectedTexts = adjustedCurrentQuestion.options
      ?.filter(opt => selectedOptions.includes(opt.value))
      .map(opt => opt.text) || [];
    
    const displayText = selectedTexts.length > 1 
      ? `I selected: ${selectedTexts.join(', ')}`
      : selectedTexts[0] || '';

    // Store multi-choice response as array
    const newResponses = { ...responses, [adjustedCurrentQuestion.id]: selectedOptions };
    
    // Add user response to chat history
    setChatHistory(prev => [...prev, { type: 'user', message: displayText }]);
    setResponses(newResponses);

    // Reset selected options
    setSelectedOptions([]);

    // Move to next question or submit
    setTimeout(() => {
      if (currentStep < filteredQuestions.length - 1) {
        setCurrentStep(currentStep + 1);
        setChatHistory(prev => [...prev, { type: 'coach', message: filteredQuestions[currentStep + 1].message }]);
      } else {
        // Submit intake - add email if authenticated
        const finalResponses = isAuthenticated 
          ? { ...newResponses, email: user?.email || 'authenticated@user.com' }
          : newResponses;
        submitIntakeMutation.mutate(finalResponses);
      }
    }, 1000);
  };

  const handleEmailSubmit = (email: string) => {
    handleResponse(email, `My email is ${email}`);
  };

  // Filter out email question if user is authenticated
  const filteredQuestions = isAuthenticated 
    ? questions.filter(q => q.id !== 'email')
    : questions;

  const adjustedCurrentQuestion = filteredQuestions[currentStep];
  const adjustedProgress = ((currentStep + 1) / filteredQuestions.length) * 100;

  // Initialize first question
  useEffect(() => {
    if (chatHistory.length === 0 && adjustedCurrentQuestion) {
      setChatHistory([{ type: 'coach', message: adjustedCurrentQuestion.message }]);
    }
  }, [adjustedCurrentQuestion, chatHistory.length]);

  // Reset selected options when question changes
  useEffect(() => {
    setSelectedOptions([]);
  }, [currentStep]);

  return (
    <div className="min-h-screen bg-background py-8">
      <div className="max-w-2xl mx-auto px-4 sm:px-6 lg:px-8">
        <Card className="shadow-lg">
          <CardContent className="p-6 md:p-8">
            {/* Progress Indicator */}
            <div className="mb-8">
              <div className="flex items-center justify-between text-sm text-muted-foreground mb-2">
                <span>Step {currentStep + 1} of {filteredQuestions.length}</span>
                <span>{Math.round(adjustedProgress)}% complete</span>
              </div>
              <Progress value={adjustedProgress} className="h-2" data-testid="progress-intake" />
            </div>

            {/* Chat Container */}
            <div className="space-y-4 mb-4 min-h-[200px]" data-testid="chat-container">
              {chatHistory.map((message, index) => (
                <ChatBubble 
                  key={index} 
                  type={message.type} 
                  message={message.message} 
                />
              ))}
            </div>

            {/* Response Options */}
            {adjustedCurrentQuestion && !adjustedCurrentQuestion.isEmailInput && (
              <div className="space-y-2" data-testid="response-options">
                {adjustedCurrentQuestion.multiChoice ? (
                  /* Multi-choice options with checkboxes */
                  <>
                    {adjustedCurrentQuestion.options?.map((option, index) => (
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
                      disabled={selectedOptions.length === 0 || submitIntakeMutation.isPending}
                      data-testid="button-continue-multi"
                    >
                      Continue ({selectedOptions.length} selected)
                    </Button>
                  </>
                ) : (
                  /* Single-choice options */
                  adjustedCurrentQuestion.options?.map((option, index) => (
                    <Button
                      key={index}
                      variant="outline"
                      className="w-full p-4 h-auto text-left justify-start hover:bg-muted transition-colors"
                      onClick={() => handleResponse(option.value, option.text)}
                      disabled={submitIntakeMutation.isPending}
                      data-testid={`response-option-${index}`}
                    >
                      {option.text}
                    </Button>
                  ))
                )}
              </div>
            )}

            {/* Email Input */}
            {adjustedCurrentQuestion?.isEmailInput && (
              <EmailInput 
                onSubmit={handleEmailSubmit} 
                isLoading={submitIntakeMutation.isPending}
              />
            )}

            {/* Login Prompt after completion */}
            {currentStep >= questions.length && responses.userId && (
              <div className="space-y-4" data-testid="login-prompt">
                <div className="bg-primary/5 p-6 rounded-lg border border-primary/20">
                  <h3 className="text-lg font-semibold mb-3 text-center">🌟 Unlock Your Full Wellness Journey</h3>
                  <div className="space-y-2 text-sm text-muted-foreground mb-4">
                    <p>✅ Save your personalized insights</p>
                    <p>✅ Track daily habits and progress</p>
                    <p>✅ Join wellness challenges</p>
                    <p>✅ Connect with our supportive community</p>
                  </div>
                  <div className="flex flex-col gap-3">
                    <Button 
                      onClick={() => setLocation('/login')}
                      className="w-full"
                      data-testid="button-create-account"
                    >
                      Create Free Account
                    </Button>
                    <Button 
                      variant="outline"
                      onClick={() => setLocation(`/insights/${responses.userId}`)}
                      className="w-full"
                      data-testid="button-continue-guest"
                    >
                      Continue as Guest
                    </Button>
                  </div>
                </div>
              </div>
            )}
          </CardContent>
        </Card>
      </div>
    </div>
  );
}

function EmailInput({ onSubmit, isLoading }: { onSubmit: (email: string) => void, isLoading: boolean }) {
  const [email, setEmail] = useState("");

  const handleSubmit = (e: React.FormEvent) => {
    e.preventDefault();
    if (email && email.includes("@")) {
      onSubmit(email);
    }
  };

  return (
    <form onSubmit={handleSubmit} className="space-y-4" data-testid="form-email">
      <div className="flex gap-3">
        <input
          type="email"
          value={email}
          onChange={(e) => setEmail(e.target.value)}
          placeholder="Enter your email address"
          className="flex-1 px-4 py-3 border border-border rounded-lg focus:outline-none focus:ring-2 focus:ring-ring"
          required
          disabled={isLoading}
          data-testid="input-email"
        />
        <Button 
          type="submit" 
          disabled={!email || isLoading}
          className="px-6 py-3"
          data-testid="button-submit-email"
        >
          {isLoading ? "Processing..." : "Continue"}
        </Button>
      </div>
      <p className="text-xs text-muted-foreground text-center">
        We'll never spam you. Unsubscribe anytime.
      </p>
    </form>
  );
}
