import { useState, useEffect } from "react";
import { useLocation } from "wouter";
import { Button } from "@/components/ui/button";
import { Card, CardContent } from "@/components/ui/card";
import { Progress } from "@/components/ui/progress";
import { useMutation } from "@tanstack/react-query";
import { apiRequest } from "@/lib/queryClient";
import { useToast } from "@/hooks/use-toast";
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
    message: "Almost done! How do you approach your meals and eating habits? Select all that describe you:",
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
    id: "email",
    message: "Perfect! To create your personalized wellness plan, I'll need your email address. This helps us send you gentle reminders and track your progress.",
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

  const submitIntakeMutation = useMutation({
    mutationFn: async (data: any) => {
      const response = await apiRequest("POST", "/api/intake", data);
      return response.json();
    },
    onSuccess: (data) => {
      toast({
        title: "Intake Complete! 🎉",
        description: "We've created your personalized wellness insights.",
      });
      setLocation(`/insights/${data.userId}`);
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

  const currentQuestion = questions[currentStep];
  const progress = ((currentStep + 1) / questions.length) * 100;

  const handleResponse = (value: string, displayText: string) => {
    // Add user response to chat history
    setChatHistory(prev => [...prev, { type: 'user', message: displayText }]);
    
    // Store response
    const newResponses = { ...responses, [currentQuestion.id]: value };
    setResponses(newResponses);

    // Reset selected options for next question
    setSelectedOptions([]);

    // Move to next question or submit
    setTimeout(() => {
      if (currentStep < questions.length - 1) {
        setCurrentStep(currentStep + 1);
        setChatHistory(prev => [...prev, { type: 'coach', message: questions[currentStep + 1].message }]);
      } else {
        // Submit intake
        submitIntakeMutation.mutate(newResponses);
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
    const selectedTexts = currentQuestion.options
      ?.filter(opt => selectedOptions.includes(opt.value))
      .map(opt => opt.text) || [];
    
    const displayText = selectedTexts.length > 1 
      ? `I selected: ${selectedTexts.join(', ')}`
      : selectedTexts[0] || '';

    // Store multi-choice response as array
    const newResponses = { ...responses, [currentQuestion.id]: selectedOptions };
    
    // Add user response to chat history
    setChatHistory(prev => [...prev, { type: 'user', message: displayText }]);
    setResponses(newResponses);

    // Reset selected options
    setSelectedOptions([]);

    // Move to next question or submit
    setTimeout(() => {
      if (currentStep < questions.length - 1) {
        setCurrentStep(currentStep + 1);
        setChatHistory(prev => [...prev, { type: 'coach', message: questions[currentStep + 1].message }]);
      } else {
        // Submit intake
        submitIntakeMutation.mutate(newResponses);
      }
    }, 1000);
  };

  const handleEmailSubmit = (email: string) => {
    handleResponse(email, `My email is ${email}`);
  };

  // Initialize first question
  useEffect(() => {
    if (chatHistory.length === 0 && currentQuestion) {
      setChatHistory([{ type: 'coach', message: currentQuestion.message }]);
    }
  }, [currentQuestion, chatHistory.length]);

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
                <span>Step {currentStep + 1} of {questions.length}</span>
                <span>{Math.round(progress)}% complete</span>
              </div>
              <Progress value={progress} className="h-2" data-testid="progress-intake" />
            </div>

            {/* Chat Container */}
            <div className="space-y-4 mb-8 min-h-[400px]" data-testid="chat-container">
              {chatHistory.map((message, index) => (
                <ChatBubble 
                  key={index} 
                  type={message.type} 
                  message={message.message} 
                />
              ))}
            </div>

            {/* Response Options */}
            {currentQuestion && !currentQuestion.isEmailInput && (
              <div className="space-y-3" data-testid="response-options">
                {currentQuestion.multiChoice ? (
                  /* Multi-choice options with checkboxes */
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
                      disabled={selectedOptions.length === 0 || submitIntakeMutation.isPending}
                      data-testid="button-continue-multi"
                    >
                      Continue ({selectedOptions.length} selected)
                    </Button>
                  </>
                ) : (
                  /* Single-choice options */
                  currentQuestion.options?.map((option, index) => (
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
            {currentQuestion?.isEmailInput && (
              <EmailInput 
                onSubmit={handleEmailSubmit} 
                isLoading={submitIntakeMutation.isPending}
              />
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
