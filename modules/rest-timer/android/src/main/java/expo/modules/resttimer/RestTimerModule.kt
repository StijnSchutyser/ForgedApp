package expo.modules.resttimer

import android.content.Context
import expo.modules.kotlin.exception.Exceptions
import expo.modules.kotlin.modules.Module
import expo.modules.kotlin.modules.ModuleDefinition
import expo.modules.kotlin.records.Field
import expo.modules.kotlin.records.Record

/** A rest, with all its texts, so those stay in one place: src/rest/outside.ts. */
class RestRecord : Record {
  @Field val id: Double = 0.0
  @Field val endsAt: Double = 0.0
  @Field val title: String = ""
  @Field val text: String = ""
  @Field val doneTitle: String = ""
  @Field val doneText: String = ""
  @Field val addLabel: String = ""
  @Field val addSeconds: Int = 0
  @Field val skipLabel: String = ""
  @Field val closeLabel: String = ""
  @Field val link: String = ""
  @Field val color: String = ""
}

/** The rest timer as a notification that counts down, also while the app is in the background. */
class RestTimerModule : Module() {
  private val context: Context
    get() = appContext.reactContext ?: throw Exceptions.ReactContextLost()

  override fun definition() = ModuleDefinition {
    Name("ForgedRestTimer")

    Function("show") { record: RestRecord ->
      RestNotification.show(
        context,
        Rest(
          id = record.id.toLong(),
          endsAt = record.endsAt.toLong(),
          title = record.title,
          text = record.text,
          doneTitle = record.doneTitle,
          doneText = record.doneText,
          addLabel = record.addLabel,
          addSeconds = record.addSeconds,
          skipLabel = record.skipLabel,
          closeLabel = record.closeLabel,
          link = record.link,
          color = record.color
        )
      )
    }

    Function("hide") {
      RestNotification.hide(context)
    }

    Function("endOf") { id: Double ->
      RestNotification.endOf(context, id.toLong())?.toDouble()
    }
  }
}
