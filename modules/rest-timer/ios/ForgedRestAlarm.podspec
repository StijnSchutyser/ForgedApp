Pod::Spec.new do |s|
  s.name           = 'ForgedRestAlarm'
  s.version        = '1.0.0'
  s.summary        = 'The alarm at the end of a rest'
  s.homepage       = 'https://github.com/StijnSchutyser/ForgedApp'
  s.license        = 'UNLICENSED'
  s.author         = 'Forged'
  s.source         = { git: '' }
  s.platforms      = { :ios => '16.4' }
  s.swift_version  = '5.9'
  s.static_framework = true

  s.dependency 'ExpoModulesCore'
  # Only exists on iOS 26 and later.
  s.weak_frameworks = 'AlarmKit'

  s.pod_target_xcconfig = { 'DEFINES_MODULE' => 'YES' }
  s.source_files = '*.swift'
end
