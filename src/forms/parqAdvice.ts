import { FORMS, questionsOf, type Answers } from './questions';

/** How many questions of the PAR-Q were answered with yes. One is enough to see a doctor first. */
export const parqYesCount = (answers: Answers) => questionsOf(FORMS.parq).filter(({ id }) => answers[id] === true).length;

export const yesText = (count: number) => (count === 1 ? '1 vraag met ja beantwoord' : `${count} vragen met ja beantwoord`);

/** The advice of the official PAR-Q when one or more answers are yes. Medical text: don't change what it says. */
export const ADVICE_YES = {
  title: 'Raadpleeg eerst je arts',
  text: 'Doe dit voordat je begint met je fysieke activiteiten of een fitheidstest uitvoert. Vertel je arts over de PAR-Q en welke vragen je met ja hebt beantwoord.',
  points: [
    'Je mag alle activiteiten uitvoeren die je wilt, als je op een laag niveau begint en de activiteiten geleidelijk opvoert. Bespreek de activiteiten die je wilt uitvoeren met je arts en volg het advies van je arts op.',
    'Ga op zoek naar veilige beweegprogramma’s die op dit moment bij jou in de buurt gegeven worden, bijvoorbeeld Hart in Beweging.',
  ],
};

/** The advice when every answer is no. */
export const ADVICE_NO = {
  title: 'Je kan beginnen',
  text: 'Heb je alle vragen eerlijk en naar waarheid met nee beantwoord? Dan kan je redelijk veilig aannemen dat je actiever kan worden.',
  points: [
    'Begin rustig en bouw de activiteiten langzaam op. Dat is de makkelijkste en veiligste manier.',
    'Laat je fitheid testen. Zo breng je je algehele fitheid in kaart en kan je het best plannen welke activiteiten bij je passen.',
    'Laat ook je bloeddruk meten. Is die hoger dan 144/94? Raadpleeg dan je arts voordat je actiever wordt.',
  ],
};

/** Applies whatever the answers are. */
export const ADVICE_WAIT = {
  title: 'Wacht met actiever worden',
  points: [
    'Als je je niet lekker voelt door een tijdelijke ziekte, zoals een verkoudheid of koorts. Wacht tot je weer beter bent.',
    'Als je zwanger bent. Raadpleeg dan je arts voordat je actiever gaat worden.',
  ],
};

export const ADVICE_OVER_69 =
  'Je bent ouder dan 69. Ben je niet lichamelijk actief? Raadpleeg dan sowieso je arts voordat je actiever gaat worden.';
