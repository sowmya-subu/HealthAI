import { LineChart, Line, XAxis, YAxis, ResponsiveContainer, Tooltip } from 'recharts';

interface ProgressChartProps {
  logs: any[];
}

export default function ProgressChart({ logs }: ProgressChartProps) {
  // Process logs to create chart data
  const chartData = logs
    .slice(-7) // Last 7 days
    .sort((a, b) => new Date(a.date).getTime() - new Date(b.date).getTime())
    .map(log => {
      // Calculate gut health score based on logged data
      let score = 5; // Base score
      
      if (log.gutHealth === 'great') score += 3;
      else if (log.gutHealth === 'good') score += 1;
      else if (log.gutHealth === 'bloated') score -= 1;
      else if (log.gutHealth === 'irregular') score -= 2;
      
      if (log.waterIntake >= 8) score += 1;
      if (log.waterIntake >= 6) score += 0.5;
      
      if (log.habitCompleted) score += 1;
      
      if (log.mood === '🤩') score += 1;
      else if (log.mood === '😊') score += 0.5;
      else if (log.mood === '😔') score -= 0.5;
      else if (log.mood === '😫') score -= 1;
      
      return {
        date: new Date(log.date).toLocaleDateString('en-US', { weekday: 'short' }),
        score: Math.max(0, Math.min(10, score))
      };
    });

  if (chartData.length === 0) {
    return (
      <div className="h-48 flex items-center justify-center text-muted-foreground" data-testid="chart-no-data">
        <p>Start logging to see your progress!</p>
      </div>
    );
  }

  return (
    <div className="h-48" data-testid="progress-chart">
      <ResponsiveContainer width="100%" height="100%">
        <LineChart data={chartData}>
          <XAxis 
            dataKey="date" 
            axisLine={false}
            tickLine={false}
            tick={{ fontSize: 12, fill: 'hsl(220, 5%, 45%)' }}
          />
          <YAxis 
            domain={[0, 10]}
            axisLine={false}
            tickLine={false}
            tick={{ fontSize: 12, fill: 'hsl(220, 5%, 45%)' }}
          />
          <Tooltip 
            labelStyle={{ color: 'hsl(220, 10%, 15%)' }}
            contentStyle={{ 
              backgroundColor: 'hsl(0, 0%, 100%)',
              border: '1px solid hsl(220, 10%, 90%)',
              borderRadius: '0.5rem'
            }}
          />
          <Line 
            type="monotone" 
            dataKey="score" 
            stroke="hsl(85, 45%, 55%)" 
            strokeWidth={3}
            dot={{ fill: 'hsl(85, 45%, 55%)', strokeWidth: 2, stroke: '#ffffff', r: 6 }}
            activeDot={{ r: 8, stroke: 'hsl(85, 45%, 55%)', strokeWidth: 2 }}
          />
        </LineChart>
      </ResponsiveContainer>
    </div>
  );
}
