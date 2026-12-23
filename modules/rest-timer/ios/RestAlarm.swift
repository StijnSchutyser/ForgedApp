import ActivityKit
import AlarmKit
import AppIntents
import SwiftUI

extension Notification.Name {
  static let restAlarmButton = Notification.Name("forged.rest-alarm.button")
}

@available(iOS 26.0, *)
struct RestAlarmMetadata: AlarmMetadata {}

/// The same alarm as the one of the Clock app. The system shows it and lets it ring, also when the app
/// is gone or the phone is silent.
@available(iOS 26.0, *)
enum RestAlarm {
  static func schedule(_ rest: Rest) async throws {
    cancel()
    Rest.saved = rest

    let color = Color(hex: rest.color)
    let add = AlarmButton(
      text: LocalizedStringResource(stringLiteral: rest.addLabel),
      textColor: .black,
      systemImageName: "plus"
    )
    let title = LocalizedStringResource(stringLiteral: rest.title)
    let alert: AlarmPresentation.Alert
    if #available(iOS 26.1, *) {
      alert = AlarmPresentation.Alert(title: title, secondaryButton: add, secondaryButtonBehavior: .custom)
    } else {
      let stop = AlarmButton(text: "Sluiten", textColor: .white, systemImageName: "xmark")
      alert = AlarmPresentation.Alert(
        title: title, stopButton: stop, secondaryButton: add, secondaryButtonBehavior: .custom)
    }

    // A fixed moment, not a countdown: the countdown is our own Live Activity.
    _ = try await AlarmManager.shared.schedule(
      id: UUID(),
      configuration: .alarm(
        schedule: .fixed(Date(timeIntervalSince1970: rest.endsAt / 1000)),
        attributes: AlarmAttributes(
          presentation: AlarmPresentation(alert: alert), metadata: RestAlarmMetadata(), tintColor: color),
        stopIntent: RestAlarmStop(),
        secondaryIntent: RestAlarmAdd(),
        sound: .default
      )
    )
  }

  /// Takes the alarm away, also when it is ringing.
  static func cancel() {
    let manager = AlarmManager.shared
    for alarm in (try? manager.alarms) ?? [] {
      if alarm.state == .alerting { try? manager.stop(id: alarm.id) }
      try? manager.cancel(id: alarm.id)
    }
  }
}

// The system runs these in the app, in the background, and starts it when needed. So they do their work
// here and only tell the JavaScript side afterwards.

@available(iOS 26.0, *)
struct RestAlarmAdd: LiveActivityIntent {
  static let title: LocalizedStringResource = "Langer rusten"
  static let isDiscoverable = false

  func perform() async throws -> some IntentResult {
    if var rest = Rest.saved {
      let now = Date().timeIntervalSince1970 * 1000
      rest.endsAt = max(rest.endsAt, now) + rest.addSeconds * 1000
      try await RestAlarm.schedule(rest)
      NotificationCenter.default.post(name: .restAlarmButton, object: nil)
    }
    return .result()
  }
}

@available(iOS 26.0, *)
struct RestAlarmStop: LiveActivityIntent {
  static let title: LocalizedStringResource = "Alarm sluiten"
  static let isDiscoverable = false

  func perform() async throws -> some IntentResult {
    // Remembered, so the app knows it when it opens again.
    Rest.saved?.endsAt = 0
    NotificationCenter.default.post(name: .restAlarmButton, object: nil)
    return .result()
  }
}

extension Color {
  /// "#RRGGBB"
  fileprivate init(hex: String) {
    let value = UInt32(hex.dropFirst(), radix: 16) ?? 0
    self.init(
      red: Double((value >> 16) & 0xFF) / 255,
      green: Double((value >> 8) & 0xFF) / 255,
      blue: Double(value & 0xFF) / 255
    )
  }
}
