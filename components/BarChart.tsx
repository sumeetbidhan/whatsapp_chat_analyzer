/**
 * Simple Bar Chart Component
 * 
 * Displays a bar chart with two series:
 * - Blue bars for Daily Active Users
 * - Orange bars for Daily New Users
 * 
 * Uses pure CSS and HTML - no external charting library needed.
 */

interface DailyMetrics {
  date: string;
  activeUsers: number;
  newUsers: number;
}

interface BarChartProps {
  data: DailyMetrics[];
}

export default function BarChart({ data }: BarChartProps) {
  // Find max value to scale bars proportionally
  const maxValue = Math.max(
    ...data.map(d => Math.max(d.activeUsers, d.newUsers)),
    1 // At least 1 to avoid division by zero
  );

  // Y-axis starts from 1 and goes up to maxValue
  // Create tick marks: 1, then evenly spaced up to maxValue
  const generateYTicks = () => {
    if (maxValue <= 1) {
      return [1];
    }
    if (maxValue <= 5) {
      return Array.from({ length: maxValue }, (_, i) => i + 1);
    }
    // For larger values, use 5-6 ticks
    const numTicks = 5;
    const step = Math.ceil((maxValue - 1) / (numTicks - 1));
    const ticks: number[] = [1];
    for (let i = step; i < maxValue; i += step) {
      ticks.push(i);
    }
    ticks.push(maxValue);
    return ticks.sort((a, b) => a - b);
  };
  
  const yTicks = generateYTicks();
  
  // Format date for display (e.g., "Mar 30" or "3/30")
  const formatDisplayDate = (dateStr: string) => {
    const date = new Date(dateStr);
    const month = date.toLocaleDateString('en-US', { month: 'short' });
    const day = date.getDate();
    return `${month} ${day}`;
  };
  
  return (
    <div className="w-full">
      <div className="grid grid-cols-[64px_1fr] gap-4">
        {/* Y-Axis with ticks */}
        <div className="flex flex-col justify-between text-xs text-gray-600 h-72 pr-2">
          {yTicks.slice().reverse().map((tick) => (
            <div key={tick} className="flex items-center gap-1">
              <span className="w-full text-right">{tick}</span>
            </div>
          ))}
          <span className="text-[11px] text-gray-500 mt-2 text-right">Users</span>
        </div>

        {/* Chart area */}
        <div className="relative">
          {/* Horizontal grid lines */}
          <div className="absolute inset-0 flex flex-col justify-between pointer-events-none">
            {yTicks.slice().reverse().map((tick) => (
              <div
                key={tick}
                className="w-full border-t border-gray-200"
                aria-hidden
              />
            ))}
          </div>

          {/* Bars */}
          <div className="relative flex items-end justify-between gap-2 h-72 pb-6">
            {data.map((day, index) => {
              // Calculate bar heights: value 1 = bottom (0%), maxValue = top (100%)
              const getBarHeight = (value: number) => {
                if (maxValue === 1) {
                  // If max is 1, all bars show minimal height
                  return value > 0 ? '10%' : '0%';
                }
                // Scale from 1 to maxValue: (value - 1) / (maxValue - 1)
                const height = ((value - 1) / (maxValue - 1)) * 100;
                return `${Math.max(0, height)}%`;
              };
              
              return (
                <div key={index} className="flex-1 flex flex-col items-center gap-2">
                  {/* Bars container - side by side */}
                  <div className="w-full flex items-end justify-center gap-1 h-full">
                    {/* Active Users bar (blue) - left side */}
                    <div
                      className="flex-1 bg-blue-500 rounded-t shadow-sm transition-all max-w-[48%]"
                      style={{
                        height: getBarHeight(day.activeUsers),
                        minHeight: day.activeUsers > 0 ? '4px' : '0',
                      }}
                      title={`${day.activeUsers} active users`}
                    />

                    {/* New Users bar (orange) - right side */}
                    <div
                      className="flex-1 bg-orange-500 rounded-t shadow-sm transition-all max-w-[48%]"
                      style={{
                        height: getBarHeight(day.newUsers),
                        minHeight: day.newUsers > 0 ? '4px' : '0',
                      }}
                      title={`${day.newUsers} new users`}
                    />
                  </div>

                  {/* Date label */}
                  <div className="text-xs text-gray-700 text-center">
                    {formatDisplayDate(day.date)}
                  </div>
                </div>
              );
            })}
          </div>

          {/* X-Axis label */}
          <div className="text-xs text-gray-500 text-center mt-2">Last 7 days</div>
        </div>
      </div>

      {/* Legend */}
      <div className="flex justify-center gap-6 mt-4">
        <div className="flex items-center gap-2">
          <div className="w-4 h-4 bg-blue-500 rounded"></div>
          <span className="text-sm text-gray-700">Daily Active Users</span>
        </div>
        <div className="flex items-center gap-2">
          <div className="w-4 h-4 bg-orange-500 rounded"></div>
          <span className="text-sm text-gray-700">Daily New Users</span>
        </div>
      </div>
    </div>
  );
}
