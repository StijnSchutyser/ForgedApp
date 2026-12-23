package expo.modules.resttimer

import android.content.Context
import org.json.JSONObject

/** The rest that is going on. Kept on the device, because the buttons also work when the app is gone. */
data class Rest(
  /** Tells one rest from another. */
  val id: Long,
  /** Milliseconds since 1970; 0 after "skip". */
  val endsAt: Long,
  val title: String,
  val text: String,
  val doneTitle: String,
  val doneText: String,
  val addLabel: String,
  val addSeconds: Int,
  val skipLabel: String,
  /** Instead of "skip" once the rest is over. */
  val closeLabel: String,
  val link: String,
  val color: String
) {
  fun save(context: Context) {
    val json = JSONObject()
      .put("id", id)
      .put("endsAt", endsAt)
      .put("title", title)
      .put("text", text)
      .put("doneTitle", doneTitle)
      .put("doneText", doneText)
      .put("addLabel", addLabel)
      .put("addSeconds", addSeconds)
      .put("skipLabel", skipLabel)
      .put("closeLabel", closeLabel)
      .put("link", link)
      .put("color", color)
    preferences(context).edit().putString(KEY, json.toString()).apply()
  }

  companion object {
    private const val KEY = "rest"

    private fun preferences(context: Context) =
      context.getSharedPreferences("forged.rest-timer", Context.MODE_PRIVATE)

    fun saved(context: Context): Rest? {
      val json = JSONObject(preferences(context).getString(KEY, null) ?: return null)
      return Rest(
        id = json.getLong("id"),
        endsAt = json.getLong("endsAt"),
        title = json.getString("title"),
        text = json.getString("text"),
        doneTitle = json.getString("doneTitle"),
        doneText = json.getString("doneText"),
        addLabel = json.getString("addLabel"),
        addSeconds = json.getInt("addSeconds"),
        skipLabel = json.getString("skipLabel"),
        // Missing when an older version of the app saved it.
        closeLabel = json.optString("closeLabel", json.getString("skipLabel")),
        link = json.getString("link"),
        color = json.getString("color")
      )
    }

    fun clear(context: Context) = preferences(context).edit().remove(KEY).apply()
  }
}
