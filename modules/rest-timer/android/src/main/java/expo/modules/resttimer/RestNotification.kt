package expo.modules.resttimer

import android.annotation.SuppressLint
import android.app.ActivityManager
import android.app.NotificationChannel
import android.app.NotificationManager
import android.app.PendingIntent
import android.content.Context
import android.content.Intent
import android.graphics.Color
import android.media.RingtoneManager
import android.net.Uri
import android.os.Build
import androidx.core.app.NotificationCompat
import androidx.core.app.NotificationManagerCompat

/**
 * Two notifications: one that counts down, and "rest over" when it reaches zero.
 *
 * Android draws the countdown itself, so nothing has to run in the background. The system also takes
 * the notification away at the right moment (setTimeoutAfter) and then tells RestTimerReceiver. That
 * is on time without the permission for exact alarms, which users have to switch on by hand.
 */
internal object RestNotification {
  private const val COUNTDOWN = 7301
  private const val DONE = 7302
  private const val COUNTDOWN_CHANNEL = "rest-timer"
  private const val DONE_CHANNEL = "rest-over"

  fun show(context: Context, rest: Rest) {
    rest.save(context)
    val left = rest.endsAt - System.currentTimeMillis()
    if (left <= 0) return
    createChannels(context)

    val notification = NotificationCompat.Builder(context, COUNTDOWN_CHANNEL)
      .setSmallIcon(smallIcon(context))
      .setColor(Color.parseColor(rest.color))
      .setContentTitle(rest.title)
      .setContentText(rest.text)
      .setContentIntent(openApp(context, rest))
      .setWhen(rest.endsAt)
      .setShowWhen(true)
      .setUsesChronometer(true)
      .setChronometerCountDown(true)
      .setOngoing(true)
      .setOnlyAlertOnce(true)
      .setCategory(NotificationCompat.CATEGORY_STOPWATCH)
      .setVisibility(NotificationCompat.VISIBILITY_PUBLIC)
      // Android 16 and later: also in the status bar, the counterpart of the Dynamic Island.
      .setRequestPromotedOngoing(true)
      .setTimeoutAfter(left)
      .setDeleteIntent(tell(context, RestTimerReceiver.GONE))
      .addAction(0, rest.addLabel, tell(context, RestTimerReceiver.ADD))
      .addAction(0, rest.skipLabel, tell(context, RestTimerReceiver.SKIP))
      .build()

    cancelDone(context)
    post(context, COUNTDOWN, notification)
  }

  /** The countdown is at zero. */
  fun showDone(context: Context, rest: Rest) {
    if (isAppOpen()) {
      // The timer on the screen already says it, so only the sound.
      val sound = RingtoneManager.getDefaultUri(RingtoneManager.TYPE_NOTIFICATION)
      RingtoneManager.getRingtone(context, sound)?.play()
      return
    }
    createChannels(context)
    val notification = NotificationCompat.Builder(context, DONE_CHANNEL)
      .setSmallIcon(smallIcon(context))
      .setColor(Color.parseColor(rest.color))
      .setContentTitle(rest.doneTitle)
      .setContentText(rest.doneText)
      .setContentIntent(openApp(context, rest))
      .setAutoCancel(true)
      .setCategory(NotificationCompat.CATEGORY_ALARM)
      .setPriority(NotificationCompat.PRIORITY_HIGH)
      .setDefaults(NotificationCompat.DEFAULT_ALL)
      .setVisibility(NotificationCompat.VISIBILITY_PUBLIC)
      .addAction(0, rest.addLabel, tell(context, RestTimerReceiver.ADD))
      .addAction(0, rest.closeLabel, tell(context, RestTimerReceiver.CLOSE))
      .build()
    post(context, DONE, notification)
  }

  fun hide(context: Context) {
    Rest.clear(context)
    cancelCountdown(context)
    cancelDone(context)
  }

  fun cancelCountdown(context: Context) = NotificationManagerCompat.from(context).cancel(COUNTDOWN)

  fun cancelDone(context: Context) = NotificationManagerCompat.from(context).cancel(DONE)

  fun endOf(context: Context, id: Long): Long? = Rest.saved(context)?.takeIf { it.id == id }?.endsAt

  // areNotificationsEnabled is false without the permission.
  @SuppressLint("MissingPermission")
  private fun post(context: Context, id: Int, notification: android.app.Notification) {
    val manager = NotificationManagerCompat.from(context)
    if (manager.areNotificationsEnabled()) manager.notify(id, notification)
  }

  private fun isAppOpen(): Boolean {
    val process = ActivityManager.RunningAppProcessInfo()
    ActivityManager.getMyMemoryState(process)
    return process.importance == ActivityManager.RunningAppProcessInfo.IMPORTANCE_FOREGROUND
  }

  private fun createChannels(context: Context) {
    if (Build.VERSION.SDK_INT < Build.VERSION_CODES.O) return
    val manager = context.getSystemService(NotificationManager::class.java)
    // Low: the countdown itself makes no sound.
    manager.createNotificationChannel(
      NotificationChannel(COUNTDOWN_CHANNEL, "Rusttimer", NotificationManager.IMPORTANCE_LOW)
    )
    manager.createNotificationChannel(
      NotificationChannel(DONE_CHANNEL, "Rust voorbij", NotificationManager.IMPORTANCE_HIGH)
    )
  }

  /** The icon that the expo-notifications plugin adds, or else the one of the app. */
  private fun smallIcon(context: Context): Int {
    val icon = context.resources.getIdentifier("notification_icon", "drawable", context.packageName)
    return if (icon != 0) icon else context.applicationInfo.icon
  }

  private fun openApp(context: Context, rest: Rest): PendingIntent {
    val intent = Intent(Intent.ACTION_VIEW, Uri.parse(rest.link)).setPackage(context.packageName)
    return PendingIntent.getActivity(context, 0, intent, FLAGS)
  }

  private fun tell(context: Context, action: String): PendingIntent {
    val intent = Intent(context, RestTimerReceiver::class.java).setAction(action)
    return PendingIntent.getBroadcast(context, 0, intent, FLAGS)
  }

  private const val FLAGS = PendingIntent.FLAG_UPDATE_CURRENT or PendingIntent.FLAG_IMMUTABLE
}
