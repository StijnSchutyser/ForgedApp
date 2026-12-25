import { ClipboardList, HeartPulse, type LucideIcon } from 'lucide-react-native';

/** The forms a client fills in for their trainer, in the order they are offered. */
export const FORM_KEYS = ['parq', 'intake'] as const;
export type FormKey = (typeof FORM_KEYS)[number];

export type Answer = string | number | boolean;
/** By question id. A question without an answer isn't in it. */
export type Answers = Record<string, Answer>;

export type Question = {
  /** Never change an id: answers in Supabase are kept by it. */
  id: string;
  text: string;
  /** short: one line. long: room for a few sentences. scale: 0 to 10. */
  kind: 'yesno' | 'scale' | 'short' | 'long';
  placeholder?: string;
  /** What 0 and 10 mean. */
  ends?: [string, string];
};

export type Form = {
  key: FormKey;
  /** At the top of the screen, and in lists. */
  title: string;
  /** In a sentence: "Vul … in". */
  inText: string;
  /** What it is for, in a to-do. */
  detail: string;
  icon: LucideIcon;
  intro: string[];
  sections: { title: string; questions: Question[] }[];
  /** Every question needs an answer before it can be sent. */
  complete: boolean;
};

const yesno = (id: string, text: string): Question => ({ id, text, kind: 'yesno' });
const short = (id: string, text: string, placeholder?: string): Question => ({ id, text, kind: 'short', placeholder });
const long = (id: string, text: string, placeholder?: string): Question => ({ id, text, kind: 'long', placeholder });
const scale = (id: string, text: string, ends: [string, string]): Question => ({ id, text, kind: 'scale', ends });

/** Physical Activity Readiness Questionnaire: the seven medical questions as they are in the official list. */
const PARQ: Form = {
  key: 'parq',
  title: 'PAR-Q',
  inText: 'de PAR-Q',
  detail: '7 korte vragen over je gezondheid',
  icon: HeartPulse,
  intro: [
    'Bewegen is leuk en gezond, en voor de meeste mensen heel veilig. Sommige mensen gaan beter eerst langs bij hun (huis)arts voor ze actiever worden. Met deze 7 vragen weet je of dat ook voor jou geldt.',
    'De vragenlijst is voor mensen van 15 tot en met 69 jaar. Ben je ouder dan 69 en niet lichamelijk actief? Raadpleeg dan je arts voordat je actiever gaat worden.',
    'Gebruik je gezond verstand, lees elke vraag rustig en antwoord eerlijk met ja of nee.',
  ],
  complete: true,
  sections: [
    {
      title: 'Je gezondheid',
      questions: [
        yesno(
          'heart_problem',
          'Heeft een arts ooit gezegd dat je een hartprobleem hebt en dat je alleen fysieke inspanning op advies van een arts zou mogen uitvoeren?',
        ),
        yesno('chest_pain_effort', 'Heb je pijn op de borst bij fysieke inspanning?'),
        yesno(
          'chest_pain_rest',
          'Heb je in de afgelopen maand pijn op de borst gehad terwijl je geen fysieke inspanning uitvoerde?',
        ),
        yesno(
          'dizziness',
          'Verlies je wel eens je evenwicht als gevolg van duizeligheid of verlies je wel eens het bewustzijn?',
        ),
        yesno(
          'bone_joint',
          'Heb je een skelet- of gewrichtsprobleem (bijvoorbeeld aan rug, knie of heup) dat kan verergeren door een verandering in je fysieke activiteiten?',
        ),
        yesno(
          'medication',
          'Schrijft je arts op dit moment medicijnen voor (bijvoorbeeld plaspillen) in verband met je bloeddruk of een hartprobleem?',
        ),
        yesno(
          'other_reason',
          'Ben je op de hoogte van andere redenen waarom je geen fysieke inspanning zou mogen uitvoeren?',
        ),
      ],
    },
  ],
};

const INTAKE: Form = {
  key: 'intake',
  title: 'Intakeformulier',
  inText: 'het intakeformulier',
  detail: 'Over je leven, je doelen, je training en je voeding',
  icon: ClipboardList,
  intro: [
    'Hiermee leert je Personal Trainer je kennen, zodat je trainings- en voedingsschema echt bij je past. Antwoord dus eerlijk en oprecht.',
    'Je hoeft niet alles in één keer in te vullen. Je antwoorden blijven op dit toestel staan tot je ze verstuurt.',
  ],
  complete: false,
  sections: [
    {
      title: 'Persoonlijke gegevens en leefstijl',
      questions: [
        short('name', 'Naam en voornaam'),
        short('age', 'Leeftijd'),
        short('height', 'Lengte'),
        short('weight', 'Gewicht'),
        short('family', 'Gezinssituatie'),
        short('job', 'Wat doe je als job?'),
        yesno('shifts', 'Werk je in shiften?'),
        yesno('work_travel', 'Reis je veel voor je werk?'),
        long('weekly_activities', 'Welke fysieke activiteiten doe je op wekelijkse basis?'),
        short('steps', 'Gemiddeld aantal stappen per dag'),
        long('stress', 'Hoe zou je je stressniveau omschrijven?'),
        scale('stress_level', 'Stresslevel', ['Geen stress', 'Heel veel stress']),
        long('stress_control', 'Is je stress hoog? Wat doe je dan om die onder controle te houden?'),
        long('energy', 'Hoe zou je je energieniveau doorheen de dag beschrijven?'),
      ],
    },
    {
      title: 'Medische achtergrond',
      questions: [
        long('medical_now', 'Hoe zou je je huidige medische toestand omschrijven?'),
        long('medical_past', 'Hoe zou je je medische verleden omschrijven?'),
        yesno('medication', 'Neem je momenteel medicatie?'),
        yesno('injuries_now', 'Heb je momenteel blessures?'),
        yesno('injuries_past', 'Heb je de afgelopen jaren of maanden blessures gehad?'),
        long(
          'other_conditions',
          'Zijn er andere ziektes of blessures waar je nu of in het verleden mee sukkelde, of waarvoor je in behandeling was?',
        ),
      ],
    },
    {
      title: 'Slaap',
      questions: [
        long('sleep_routine', 'Wat is je slaaproutine, zo’n 1 à 2 uur voor het slapengaan?'),
        yesno('bedroom_dark', 'Is je slaapkamer donker?'),
        yesno('bedroom_quiet', 'Is je slaapkamer stil?'),
        yesno('falls_asleep', 'Val je makkelijk in slaap?'),
        yesno('wakes_up', 'Word je ’s nachts wakker?'),
        scale('awake_alarm', 'Als je wekker afgaat, hoe wakker zou je jezelf dan beoordelen?', ['Nog heel moe', 'Klaarwakker']),
        scale('awake_30_min', 'En na 30 minuten wakker te zijn?', ['Nog heel moe', 'Klaarwakker']),
        short('bedtime', 'Hoe laat ga je slapen?', 'Bijvoorbeeld 22.30 uur'),
        short('wake_time', 'Hoe laat sta je op?', 'Bijvoorbeeld 7 uur'),
      ],
    },
    {
      title: 'Doelen',
      questions: [
        long('goal', 'Wat is jouw persoonlijke doel?', 'Lichaamsvet verliezen, spieren opbouwen, fitter worden, prestatiegericht…'),
        long('goal_specific', 'Kan je dit doel nog meer specificeren?'),
        short('goal_term', 'Heb je een termijn voor ogen voor dit doel?'),
        long('goal_before', 'Heb je al ooit voor dit doel getraind? Zo ja, was je doel toen behaald?'),
        long('coach_help', 'Hoe kan een coach jou helpen om dit doel te bereiken?'),
        long('pitfalls', 'Waarom lukte het in het verleden niet om je doelen te behalen? Welke zijn je valkuilen?'),
      ],
    },
    {
      title: 'Training',
      questions: [
        yesno('strength_experience', 'Heb je ervaring met krachttraining?'),
        long('facilities', 'Over welke faciliteiten beschik je?', 'Fitness, zwembad, tennis, bos…'),
        long('weak_spot', 'Wat beschouw je als een zwakker deel van je lichaam en waarom?'),
        long('current_plan', 'Train je momenteel volgens een bepaald schema? Zo ja, welk juist?'),
        long('past_sports', 'Welke sporten deed je in het verleden die je leuk vond?'),
      ],
    },
    {
      title: 'Voeding: je gewoontes',
      questions: [
        short('meals', 'Hoeveel maaltijden eet je per dag?'),
        long('eating_pattern', 'Kan je je voedingspatroon omschrijven gedurende een gemiddelde dag?'),
        yesno('breakfast', 'Ontbijt je?'),
        yesno('cooks', 'Kook je zelf?'),
        yesno('cooks_fresh', 'Kook je elke dag vers eten?'),
        yesno('takeaway', 'Eet je takeawaymaaltijden?'),
        yesno('frozen_food', 'Koop je diepvriesvoedsel?'),
        short('groceries', 'Waar doe je je inkopen?'),
        short('restaurant', 'Hoe vaak ga je op restaurant per week?'),
        short('water', 'Hoeveel water drink je gemiddeld per dag?'),
        yesno('alcohol', 'Drink je alcohol?'),
      ],
    },
    {
      title: 'Voeding: je schema',
      questions: [
        long('cannot_eat', 'Zijn er bepaalde voedingsmiddelen die we niet kunnen integreren?', 'Intoleranties, allergieën…'),
        long('dislikes', 'Is er voeding die je liever niet ziet in je schema, die je echt niet lekker vindt?'),
        long('must_have', 'Welke voedingsmiddelen kan je niet missen?'),
        yesno('knows_macros', 'Weet je hoeveel calorieën en macronutriënten je gemiddeld per dag binnenkrijgt?'),
        yesno('tracked_calories', 'Heb je ooit je calorieën getrackt?'),
        yesno('recent_diet', 'Heb je onlangs een dieet gevolgd?'),
        yesno('will_weigh_food', 'Ben je bereid je voedsel af te wegen?'),
        yesno('support', 'Word je gesteund door familie, vrienden, thuis?'),
        long('healthy_food', 'Wat is voor jou gezond eten?'),
        short('protein_foods', 'Geef 2 eiwitrijke voedingsmiddelen'),
        short('carb_foods', 'Geef 2 koolhydraatrijke voedingsmiddelen'),
      ],
    },
    {
      title: 'Afsluiting',
      questions: [
        yesno('photo', 'Kan je een foto bezorgen?'),
        yesno('photo_public', 'Mag deze foto gebruikt worden op sociale media of de website?'),
        yesno('scales', 'Heb je een digitale badkamerweegschaal en een digitale keukenweegschaal?'),
        long('habits', 'Geef 1 tot 3 gewoontes waar jij meer op moet focussen.'),
        long('anything_else', 'Is er nog iets dat je zelf graag wil toevoegen?'),
      ],
    },
  ],
};

export const FORMS: Record<FormKey, Form> = { parq: PARQ, intake: INTAKE };

export const isFormKey = (value: unknown): value is FormKey => FORM_KEYS.includes(value as FormKey);

export const questionsOf = (form: Form) => form.sections.flatMap((section) => section.questions);

/** The answers worth sending: only questions of this form, without empty text. */
export function tidyAnswers(form: Form, answers: Answers): Answers {
  const tidy: Answers = {};
  for (const { id } of questionsOf(form)) {
    const answer = answers[id];
    const value = typeof answer === 'string' ? answer.trim() : answer;
    if (value !== undefined && value !== '') tidy[id] = value;
  }
  return tidy;
}

export const openQuestions = (form: Form, answers: Answers) =>
  questionsOf(form).length - Object.keys(tidyAnswers(form, answers)).length;

export function answerText(question: Question, answer: Answer | undefined) {
  if (answer === undefined) return 'Niet ingevuld';
  if (typeof answer === 'boolean') return answer ? 'Ja' : 'Nee';
  return question.kind === 'scale' ? `${answer} op 10` : String(answer);
}
