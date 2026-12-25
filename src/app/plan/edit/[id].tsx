import { router, useLocalSearchParams } from 'expo-router';

import OwnPlanEditor from '../../../plans/OwnPlanEditor';
import PlansLoaded from '../../../plans/PlansLoaded';

/** Change a plan. Opened from the page to read it, so after deleting it that page has to go too. */
export default function EditPlanScreen() {
  const { id } = useLocalSearchParams<{ id: string }>();
  return (
    <PlansLoaded>
      <OwnPlanEditor id={id} onSaved={() => router.back()} onDeleted={() => router.dismissTo('/plans')} />
    </PlansLoaded>
  );
}
