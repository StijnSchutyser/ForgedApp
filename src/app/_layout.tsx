import { useFonts } from 'expo-font';
import { Stack, ThemeProvider } from 'expo-router';
import * as SplashScreen from 'expo-splash-screen';
import { StatusBar } from 'expo-status-bar';
import { useEffect, useState } from 'react';
import { ActivityIndicator, Platform, StyleSheet, Text, View } from 'react-native';
import { SafeAreaProvider } from 'react-native-safe-area-context';

import { AuthProvider, useAuth } from '../auth/AuthProvider';
import { signOut } from '../auth/authActions';
import { ExercisePickerProvider } from '../exercises/ExercisePickerProvider';
import ActionSheetHost from '../components/ActionSheet';
import PrimaryButton from '../components/PrimaryButton';
import ExperienceUpgradePrompt from '../experience/ExperienceUpgradePrompt';
import { FormsProvider } from '../forms/FormsProvider';
import { isSupabaseConfigured } from '../lib/supabase';
import FormNotifier from '../notifications/FormNotifier';
import NotificationTapHandler from '../notifications/NotificationTapHandler';
import ReplyNotifier from '../notifications/ReplyNotifier';
import ReportNotifier from '../notifications/ReportNotifier';
import SignalNotifier from '../notifications/SignalNotifier';
import TrainerPlanNotifier from '../notifications/TrainerPlanNotifier';
import WeeklyGoalReminder from '../notifications/WeeklyGoalReminder';
import { NotificationsProvider } from '../notifications/NotificationsProvider';
import { AppointmentsProvider } from '../planning/AppointmentsProvider';
import { MyAppointmentsProvider } from '../planning/MyAppointmentsProvider';
import { PlansProvider } from '../plans/PlansProvider';
import { ClientsProvider } from '../pro/ClientsProvider';
import { ProProvider, usePro } from '../pro/ProProvider';
import { TrainersProvider } from '../pro/TrainersProvider';
import { ProfileProvider, useProfile } from '../profile/ProfileProvider';
import { RepliesProvider } from '../replies/RepliesProvider';
import { ReportsProvider } from '../reports/ReportsProvider';
import RestTimerSync from '../rest/RestTimerSync';
import SetupNeededScreen from '../screens/SetupNeededScreen';
import { AppLockProvider, useAppLock } from '../security/AppLockProvider';
import LockScreen from '../security/LockScreen';
import { keepApp } from '../web/keepApp';
import WebExtras from '../web/WebExtras';
import { fonts } from '../design-system/fonts';
import { navigationTheme, screenLayout, stackScreenOptions } from '../design-system/navigation';
import { colors, layout, space, typography } from '../design-system/theme';
import { DraftProvider } from '../workouts/DraftProvider';
import { WorkoutsProvider } from '../workouts/WorkoutsProvider';

// Keep the splash screen until Inter is loaded, so text never jumps to another font.
SplashScreen.preventAutoHideAsync();

// A browser can load the page again on any screen, for example when Safari dropped it halfway a workout. This
// puts the tabs below that screen, so there is always a way back.
export const unstable_settings = Platform.OS === 'web' ? { anchor: '(tabs)' } : {};

/** The first screen of each part of the app. */
type Part = 'login' | 'onboarding' | '(tabs)';

/**
 * Decides which part of the app is reachable:
 * logged out -> login, logged in without profile -> onboarding, otherwise -> the tabs. Those follow
 * the side that is open: the user's own workouts, or (with a professional account) their clients.
 * Expo Router moves to the right screen by itself when these conditions change.
 */
function RootNavigator() {
  const { session } = useAuth();
  const { profile, loading: profileLoading, error, refresh } = useProfile();
  const { mode, loading: proLoading } = usePro();
  const { locked } = useAppLock();

  const signedIn = !!session;
  const onboarded = !!profile?.onboarding_completed_at;
  const failed = signedIn && !profile && !!error;
  const busy = signedIn && !failed && (profileLoading || proLoading);

  // Without a profile it isn't known yet whether the user still has to do the onboarding.
  const known = !busy && !failed;
  const part: Part = !signedIn ? 'login' : !onboarded ? 'onboarding' : '(tabs)';

  // The part that is open only changes once the new one is known, so a screen the user doesn't need
  // (like the onboarding, while the profile loads) never opens. null = nothing is known yet, at app start.
  const [openPart, setOpenPart] = useState<Part | null>(null);
  if (known && openPart !== part) setOpenPart(part);
  // Where to go when the open screen is no longer allowed. Without it, the router picks the
  // available screen with the shortest name.
  const home = openPart ?? undefined;

  return (
    <>
      {openPart && (
        <Stack screenOptions={{ ...stackScreenOptions, headerShown: false }} screenLayout={screenLayout}>
          <Stack.Protected guard={openPart === 'login'} redirectTo={home}>
            <Stack.Screen name="login" />
            <Stack.Screen
              name="forgot-password"
              options={{ headerShown: true, title: '' }}
            />
          </Stack.Protected>
          <Stack.Protected guard={openPart === 'onboarding'} redirectTo={home}>
            <Stack.Screen name="onboarding" />
          </Stack.Protected>
          <Stack.Protected guard={openPart === '(tabs)'} redirectTo={home}>
            {/* One tab bar for both sides, so switching between them doesn't change the screen. */}
            <Stack.Screen name="(tabs)" />
          </Stack.Protected>
          <Stack.Protected guard={openPart === '(tabs)' && mode === 'pro'} redirectTo={home}>
            <Stack.Screen name="scan-client" options={{ headerShown: true, title: 'Klant toevoegen' }} />
            <Stack.Screen name="appointment/new" options={{ headerShown: true, title: 'Nieuwe afspraak' }} />
            <Stack.Screen name="appointment/[id]" options={{ headerShown: true, title: 'Afspraak' }} />
            <Stack.Screen name="client/[id]/index" options={{ headerShown: true, title: '' }} />
            <Stack.Screen name="client/[id]/send" options={{ headerShown: true, title: 'Schema sturen' }} />
            <Stack.Screen name="client/[id]/progress" options={{ headerShown: true, title: 'Voortgang' }} />
            <Stack.Screen name="client/[id]/records" options={{ headerShown: true, title: '' }} />
            <Stack.Screen name="client/[id]/compare" options={{ headerShown: true, title: 'Toen en nu' }} />
            <Stack.Screen name="client/[id]/reports" options={{ headerShown: true, title: 'Gestuurde rapporten' }} />
            <Stack.Screen name="client/[id]/report/new" options={{ headerShown: true, title: '' }} />
            <Stack.Screen name="client/[id]/report/[reportId]" options={{ headerShown: true, title: 'Rapport' }} />
            <Stack.Screen name="client/[id]/workouts" options={{ headerShown: true, title: 'Voorbije workouts' }} />
            <Stack.Screen name="client/[id]/form/[form]" options={{ headerShown: true, title: '' }} />
            <Stack.Screen name="client/[id]/plan/[planId]" options={{ headerShown: true, title: '' }} />
            <Stack.Screen name="client/[id]/exercise/[exerciseId]" options={{ headerShown: true, title: '' }} />
            <Stack.Screen name="client/[id]/workout/[workoutId]" options={{ headerShown: true, title: '' }} />
            <Stack.Screen name="client/[id]/reply/[workoutId]" options={{ headerShown: true, title: '' }} />
          </Stack.Protected>
          <Stack.Protected guard={openPart === '(tabs)' && mode === 'personal'} redirectTo={home}>
            <Stack.Screen name="link-trainer" options={{ headerShown: true, title: 'Je Personal Trainer' }} />
            <Stack.Screen name="my-planning" options={{ headerShown: true, title: 'Planning' }} />
            <Stack.Screen name="pro-account" options={{ headerShown: true, title: 'Professioneel account' }} />
            <Stack.Screen name="form/[form]" options={{ headerShown: true, title: '' }} />
            {/* The user has to choose, so the sheet can't be swiped away. */}
            <Stack.Screen
              name="level-up"
              options={{
                presentation: 'formSheet',
                sheetAllowedDetents: 'fitToContents',
                gestureEnabled: false,
                contentStyle: { backgroundColor: colors.surfaceCard },
              }}
            />
            {/* Pages, not sheets: these open a sheet or each other, and sheets never stack (DESIGN.md). */}
            <Stack.Screen name="plan/[id]" options={{ headerShown: true, title: '' }} />
            <Stack.Screen name="plan/edit/[id]" options={{ headerShown: true, title: 'Schema bewerken' }} />
            <Stack.Screen name="workout/active" options={{ headerShown: true, title: '' }} />
            {/* Comes up from the bottom like a modal, but stays below the lock screen. */}
            <Stack.Screen name="workout/rest" options={{ animation: 'slide_from_bottom', gestureDirection: 'vertical' }} />
            <Stack.Screen name="workout/done" />
            <Stack.Screen name="workout/[id]" options={{ headerShown: true, title: '' }} />
            <Stack.Screen name="workout/all" options={{ headerShown: true, title: 'Alle workouts' }} />
            <Stack.Screen name="workout/edit/[id]" options={{ headerShown: true, title: 'Workout bewerken' }} />
            <Stack.Screen name="records" options={{ headerShown: true, title: '' }} />
            <Stack.Screen name="compare" options={{ headerShown: true, title: 'Toen en nu' }} />
            <Stack.Screen name="report/[id]" options={{ headerShown: true, title: 'Rapport' }} />
            <Stack.Screen name="report/all" options={{ headerShown: true, title: 'Rapporten' }} />
            <Stack.Screen name="exercise/[id]" options={{ headerShown: true, title: '' }} />
            <Stack.Screen name="profile-name" options={{ headerShown: true, title: 'Naam' }} />
            <Stack.Screen name="profile-edit/[field]" options={{ presentation: 'modal' }} />
          </Stack.Protected>
          <Stack.Protected guard={openPart === '(tabs)'} redirectTo={home}>
            <Stack.Screen name="settings" />
            <Stack.Screen name="notifications" options={{ headerShown: true, title: 'Meldingen' }} />
            {/* The exercise picker, for the user's own plans and those for a client. */}
            <Stack.Screen name="exercises" options={{ headerShown: true, title: '' }} />
            <Stack.Screen
              name="exercise-filter"
              options={{
                presentation: 'formSheet',
                sheetAllowedDetents: 'fitToContents',
                sheetGrabberVisible: true,
                contentStyle: { backgroundColor: colors.surfaceCard },
              }}
            />
            <Stack.Screen name="business-name" options={{ headerShown: true, title: 'Praktijknaam' }} />
          </Stack.Protected>
          {/* Opened from email links; reachable signed in or out (the link signs you in). */}
          <Stack.Screen name="reset-password" />
          <Stack.Screen name="auth/confirm" />
          <Stack.Screen name="auth/callback" />
          {/* Opened from the login screen and from Profiel. Reachable signed in or out. */}
          <Stack.Screen
            name="pro-info"
            options={{
              presentation: 'formSheet',
              sheetAllowedDetents: 'fitToContents',
              sheetGrabberVisible: true,
              contentStyle: { backgroundColor: colors.surfaceCard },
            }}
          />
        </Stack>
      )}

      {/* Opens the right screen when a lock screen notification is tapped. */}
      {signedIn && onboarded && !busy && <NotificationTapHandler />}
      {/* Plans a nudge for when the weekly goal gets tight. */}
      {signedIn && onboarded && !busy && <WeeklyGoalReminder />}
      {/* Tells when the user's trainer sent a plan. */}
      {signedIn && onboarded && !busy && <TrainerPlanNotifier />}
      {/* Tells when the user's trainer sent a report. */}
      {signedIn && onboarded && !busy && <ReportNotifier />}
      {/* Tells when the user's trainer wrote back on a workout. */}
      {signedIn && onboarded && !busy && <ReplyNotifier />}
      {/* Tells a client which forms are left to fill in, and a trainer which ones came in. */}
      {signedIn && onboarded && !busy && <FormNotifier />}
      {/* Tells a trainer when a client passed something on after a workout. */}
      {signedIn && onboarded && !busy && <SignalNotifier />}
      {/* Keeps the rest timer going outside the app, and signals when it is over. */}
      {signedIn && onboarded && !busy && <RestTimerSync />}
      {/* Only does something in the web version: a sound after the rest, and the screen stays on. */}
      {signedIn && onboarded && !busy && <WebExtras />}
      {/* Congratulates when the user has outgrown their experience level. */}
      {signedIn && onboarded && !busy && !locked && <ExperienceUpgradePrompt />}

      {/* Overlays: drawn on top of the navigator so it stays mounted. */}
      {failed && (
        <View style={[styles.overlay, styles.padded]}>
          <Text style={styles.errorTitle}>Je profiel kon niet geladen worden</Text>
          <Text style={styles.errorBody}>{error}</Text>
          <PrimaryButton label="Opnieuw proberen" onPress={refresh} />
          <Text style={styles.link} onPress={() => signOut()} accessibilityRole="button">
            Uitloggen
          </Text>
        </View>
      )}
      {busy && (
        <View style={styles.overlay}>
          <ActivityIndicator color={colors.textPrimary} />
        </View>
      )}
      {/* Gone while the app is locked: a sheet would lie on top of the lock screen. */}
      {!locked && <ActionSheetHost />}
      {locked && <LockScreen />}
    </>
  );
}

export default function RootLayout() {
  const [fontsLoaded, fontError] = useFonts(fonts);
  const ready = fontsLoaded || !!fontError;

  useEffect(() => {
    if (!ready) return;
    SplashScreen.hideAsync();
    keepApp();
  }, [ready]);

  if (!ready) return null;

  return (
    <ThemeProvider value={navigationTheme}>
      <SafeAreaProvider>
        {isSupabaseConfigured ? (
          <AuthProvider>
            <ProfileProvider>
              <AppLockProvider>
                <NotificationsProvider>
                  <ProProvider>
                    <ClientsProvider>
                      <FormsProvider>
                        <PlansProvider>
                          <WorkoutsProvider>
                            <ReportsProvider>
                              <RepliesProvider>
                                <TrainersProvider>
                                  <DraftProvider>
                                    <ExercisePickerProvider>
                                      <AppointmentsProvider>
                                        <MyAppointmentsProvider>
                                          <RootNavigator />
                                        </MyAppointmentsProvider>
                                      </AppointmentsProvider>
                                    </ExercisePickerProvider>
                                  </DraftProvider>
                                </TrainersProvider>
                              </RepliesProvider>
                            </ReportsProvider>
                          </WorkoutsProvider>
                        </PlansProvider>
                      </FormsProvider>
                    </ClientsProvider>
                  </ProProvider>
                </NotificationsProvider>
              </AppLockProvider>
            </ProfileProvider>
          </AuthProvider>
        ) : (
          <SetupNeededScreen />
        )}
        <StatusBar style="light" />
      </SafeAreaProvider>
    </ThemeProvider>
  );
}

const styles = StyleSheet.create({
  overlay: {
    ...StyleSheet.absoluteFill,
    alignItems: 'center',
    justifyContent: 'center',
    backgroundColor: colors.surfaceCanvas,
  },
  padded: { padding: layout.screenMargin, gap: space[3], alignItems: 'stretch' },
  errorTitle: { ...typography.title, color: colors.textPrimary, textAlign: 'center' },
  errorBody: { ...typography.body, color: colors.textSecondary, textAlign: 'center', marginBottom: space[3] },
  link: { ...typography.headline, textAlign: 'center', color: colors.brandPrimary, padding: space[3] },
});
