/** Greeting that follows the time of day: morning, afternoon, evening or night. */
export function greetingFor(date: Date = new Date()): string {
  const hour = date.getHours();
  if (hour >= 5 && hour < 12) return 'Goedemorgen';
  if (hour >= 12 && hour < 18) return 'Goedemiddag';
  if (hour >= 18 && hour < 23) return 'Goedenavond';
  return 'Goedenacht';
}

/** Short lines under the greeting: motivating, light or a bit funny. One is picked at random. */
const LINES = [
  'Je eerste set is altijd de zwaarste. Daarna rolt het.',
  'De halters liggen klaar. Jij ook?',
  'Klein beginnen telt ook. Eén set is meer dan nul.',
  'Vandaag een beetje sterker dan gisteren.',
  'Je spieren groeien niet van scrollen. Of toch niet veel.',
  'Rustdag of niet: luisteren naar je lijf is ook trainen.',
  'Consistentie wint van motivatie. Gewoon beginnen.',
  'Even zweten, de rest van de dag trots zijn.',
  'Die squat gaat zichzelf niet doen.',
  'Elke herhaling is een stem voor wie je wilt worden.',
  'Water, eiwitten, slapen. En af en toe een deadlift.',
  'Het beste moment om te trainen? Dit moment.',
];

/** A random line, different from the previous one when possible. */
export function randomLine(previous?: string): string {
  const options = previous ? LINES.filter((line) => line !== previous) : LINES;
  return options[Math.floor(Math.random() * options.length)];
}
