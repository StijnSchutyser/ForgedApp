import type { Trainer } from '../pro/types';

export const trainerName = (trainer: Trainer) => trainer.name ?? 'Je Personal Trainer';

/** Someone can have more than one trainer; then there is no room for all the names in a sentence. */
export const trainersText = (trainers: Trainer[]) =>
  trainers.length === 1 ? trainerName(trainers[0]) : 'Elke Personal Trainer met wie je gekoppeld bent';
