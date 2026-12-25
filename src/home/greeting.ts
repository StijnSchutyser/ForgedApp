/** Greeting that follows the time of day: morning, afternoon, evening or night. */
export function greetingFor(date: Date = new Date()): string {
  const hour = date.getHours();
  if (hour >= 5 && hour < 12) return 'Goedemorgen';
  if (hour >= 12 && hour < 18) return 'Goedemiddag';
  if (hour >= 18 && hour < 23) return 'Goedenavond';
  return 'Goedenacht';
}
