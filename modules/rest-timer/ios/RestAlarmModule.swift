import AlarmKit
import ExpoModulesCore

/// A rest, with all its texts, so those stay in one place: src/rest/outside.ts.
struct RestRecord: Record {
  @Field var id: Double = 0
  @Field var endsAt: Double = 0
  @Field var title: String = ""
  @Field var addLabel: String = ""
  @Field var addSeconds: Double = 0
  @Field var color: String = ""
}

/// The big alarm at the end of a rest, on iOS 26 and later.
public class RestAlarmModule: Module {
  private var observer: NSObjectProtocol?

  public func definition() -> ModuleDefinition {
    Name("ForgedRestAlarm")

    Events("onButton")

    OnCreate {
      observer = NotificationCenter.default.addObserver(
        forName: .restAlarmButton, object: nil, queue: nil
      ) { [weak self] _ in
        self?.sendEvent("onButton")
      }
    }

    OnDestroy {
      if let observer { NotificationCenter.default.removeObserver(observer) }
    }

    // "unavailable" before iOS 26.
    Function("permission") { () -> String in
      guard #available(iOS 26.0, *) else { return "unavailable" }
      return Self.text(AlarmManager.shared.authorizationState)
    }

    AsyncFunction("ask") { () async -> String in
      guard #available(iOS 26.0, *) else { return "unavailable" }
      let state = try? await AlarmManager.shared.requestAuthorization()
      return Self.text(state ?? AlarmManager.shared.authorizationState)
    }

    AsyncFunction("schedule") { (record: RestRecord) async throws in
      guard #available(iOS 26.0, *) else { return }
      try await RestAlarm.schedule(
        Rest(
          id: record.id,
          endsAt: record.endsAt,
          title: record.title,
          addLabel: record.addLabel,
          addSeconds: record.addSeconds,
          color: record.color
        )
      )
    }

    AsyncFunction("cancel") {
      guard #available(iOS 26.0, *) else { return }
      RestAlarm.cancel()
      Rest.saved = nil
    }

    // When this rest ends now, after the buttons of the alarm; 0 when it was closed, null when it is another one.
    Function("endOf") { (id: Double) -> Double? in
      guard let rest = Rest.saved, rest.id == id else { return nil }
      return rest.endsAt
    }
  }

  @available(iOS 26.0, *)
  private static func text(_ state: AlarmManager.AuthorizationState) -> String {
    switch state {
    case .authorized: return "granted"
    case .notDetermined: return "undetermined"
    default: return "denied"
    }
  }
}
