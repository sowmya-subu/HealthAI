import { useState } from "react";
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
    message: "Hi there! I'm here to help you on your wellness journey. Let's start with some friendly questions about your lifestyle. How are you sleeping these days?",
    options: [
      { text: "I sleep like a baby! 7-9 hours usually 😴", value: "great" },
      { text: "Pretty good, though I could use more consistency 🌙", value: "okay" },
      { text: "Struggling with sleep quality and duration 😵‍💫", value: "poor" }
    ]
  },
  {
    id: "energyLevel",
    message: "Thanks for sharing! How's your energy level throughout the day? Do you feel like you have steady energy or do you experience crashes?",
    options: [
      { text: "Pretty steady energy most days ⚡", value: "steady" },
      { text: "I have ups and downs, especially after meals 📈", value: "variable" },
      { text: "Often feeling tired and low energy 😴", value: "low" }
    ]
  },
  {
    id: "digestionHealth",
    message: "I hear you! Now let's talk about your tummy. How has your digestion been feeling lately?",
    options: [
      { text: "Generally good, no major issues 😊", value: "good" },
      { text: "Some bloating and irregularity 😕", value: "bloated" },
      { text: "Frequent digestive discomfort 😣", value: "uncomfortable" }
    ]
  },
  {
    id: "eatingHabits",
    message: "Almost done! Last question - how do you usually approach your meals and eating habits?",
    options: [
      { text: "I try to eat mindfully and cook at home 🍳", value: "mindful" },
      { text: "Mix of home cooking and convenience foods 🥗", value: "mixed" },
      { text: "Mostly quick meals and eating on-the-go 🏃‍♀️", value: "quick" }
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
  const [responses, setResponses] = useState<Record<string, string>>({});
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
  if (chatHistory.length === 0 && currentQuestion) {
    setChatHistory([{ type: 'coach', message: currentQuestion.message }]);
  }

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
                {currentQuestion.options?.map((option, index) => (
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
                ))}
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
