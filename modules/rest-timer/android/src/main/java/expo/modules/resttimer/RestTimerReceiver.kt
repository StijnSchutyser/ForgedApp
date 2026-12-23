package expo.modules.resttimer

import android.content.BroadcastReceiver
import android.content.Context
import android.content.Intent

/** Hears the buttons on the notification, and when the notification goes away. */
class RestTimerReceiver : BroadcastReceiver() {
  override fun onReceive(context: Context, intent: Intent) {
    val rest = Rest.saved(context) ?: return
    when (intent.action) {
      ADD -> {
        // Once the rest is over, the extra time starts now.
        val from = maxOf(rest.endsAt, System.currentTimeMillis())
        RestNotification.show(context, rest.copy(endsAt = from + rest.addSeconds * 1000L))
      }
      SKIP, CLOSE -> {
        // Remembered, so the app knows it when it opens again.
        rest.copy(endsAt = 0).save(context)
        RestNotification.cancelCountdown(context)
        RestNotification.cancelDone(context)
      }
      // Also when the user swipes it away before the end; that is no reason to say anything.
      GONE -> if (rest.endsAt > 0 && System.currentTimeMillis() >= rest.endsAt - MARGIN) {
        RestNotification.showDone(context, rest)
      }
    }
  }

  companion object {
    const val ADD = "expo.modules.resttimer.ADD"
    const val SKIP = "expo.modules.resttimer.SKIP"
    const val CLOSE = "expo.modules.resttimer.CLOSE"
    const val GONE = "expo.modules.resttimer.GONE"
    private const val MARGIN = 1000L
  }
}
