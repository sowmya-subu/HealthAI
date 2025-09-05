import { Card, CardContent } from "@/components/ui/card";

export default function About() {
  return (
    <div className="min-h-screen bg-gradient-to-br from-background to-secondary/20 py-12">
      <div className="max-w-4xl mx-auto px-4 sm:px-6 lg:px-8">
        <div className="text-center mb-12">
          <h1 className="text-4xl md:text-5xl font-bold text-foreground mb-6">
            About <span className="text-primary">CoreAyur</span>
          </h1>
          <p className="text-xl text-muted-foreground max-w-2xl mx-auto">
            Your personalized wellness journey rooted in ancient wisdom and modern insights.
          </p>
        </div>

        <div className="space-y-8">
          <Card className="shadow-lg">
            <CardContent className="p-8">
              <h2 className="text-2xl font-bold mb-4">Our Mission</h2>
              <p className="text-muted-foreground leading-relaxed">
                CoreAyur combines the timeless principles of Ayurveda with modern technology to create a personalized wellness platform. We believe that optimal health comes from understanding your unique constitution and building sustainable habits that work with your body's natural rhythms.
              </p>
            </CardContent>
          </Card>

          <Card className="shadow-lg">
            <CardContent className="p-8">
              <h2 className="text-2xl font-bold mb-4">Why Gut Health Matters</h2>
              <p className="text-muted-foreground leading-relaxed mb-4">
                Your digestive system is often called your "second brain" for good reason. It influences everything from your mood and energy levels to your immune system and overall wellbeing. By focusing on gut health through personalized nutrition and lifestyle recommendations, we help you build a foundation for lasting wellness.
              </p>
              <ul className="list-disc list-inside text-muted-foreground space-y-2">
                <li>Improved energy and mental clarity</li>
                <li>Better sleep quality and mood regulation</li>
                <li>Enhanced immune system function</li>
                <li>Optimal nutrient absorption</li>
              </ul>
            </CardContent>
          </Card>

          <Card className="shadow-lg">
            <CardContent className="p-8">
              <h2 className="text-2xl font-bold mb-4">Our Approach</h2>
              <div className="grid md:grid-cols-2 gap-6">
                <div>
                  <h3 className="text-lg font-semibold mb-2 text-primary">🌿 Personalized Assessment</h3>
                  <p className="text-muted-foreground text-sm">
                    Our friendly questionnaire identifies your unique constitution and current health patterns.
                  </p>
                </div>
                <div>
                  <h3 className="text-lg font-semibold mb-2 text-primary">📊 Gentle Tracking</h3>
                  <p className="text-muted-foreground text-sm">
                    Simple daily logs help you understand how your choices affect your wellbeing.
                  </p>
                </div>
                <div>
                  <h3 className="text-lg font-semibold mb-2 text-primary">🎯 Sustainable Habits</h3>
                  <p className="text-muted-foreground text-sm">
                    Small, achievable changes that build momentum over time without overwhelming you.
                  </p>
                </div>
                <div>
                  <h3 className="text-lg font-semibold mb-2 text-primary">🤝 Community Support</h3>
                  <p className="text-muted-foreground text-sm">
                    Connect with others on similar journeys for motivation and shared wisdom.
                  </p>
                </div>
              </div>
            </CardContent>
          </Card>

          <Card className="shadow-lg">
            <CardContent className="p-8">
              <h2 className="text-2xl font-bold mb-4">Privacy & Safety</h2>
              <p className="text-muted-foreground leading-relaxed">
                Your health information is precious, and we treat it with the utmost care. CoreAyur is designed with privacy-first principles - your data stays secure, and you maintain full control over what you share and with whom. We're here to support your wellness journey, not to replace professional medical advice.
              </p>
            </CardContent>
          </Card>
        </div>
      </div>
    </div>
  );
}