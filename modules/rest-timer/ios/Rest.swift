import Foundation

/// The rest that is going on. Kept on the device, because the buttons also work when the app is gone.
struct Rest: Codable {
  /// Tells one rest from another.
  var id: Double
  /// Milliseconds since 1970; 0 after "stop".
  var endsAt: Double
  var title: String
  var addLabel: String
  var addSeconds: Double
  /// "#RRGGBB"
  var color: String

  private static let key = "forged.rest-alarm"

  static var saved: Rest? {
    get {
      UserDefaults.standard.data(forKey: key).flatMap { try? JSONDecoder().decode(Rest.self, from: $0) }
    }
    set {
      UserDefaults.standard.set(newValue.flatMap { try? JSONEncoder().encode($0) }, forKey: key)
    }
  }
}
