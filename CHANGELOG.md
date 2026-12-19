Changelog
=========

All notable changes to this project will be documented in this file.

The format is based on [Keep a Changelog][keepachangelog], and this project adheres to [Semantic Versioning][semver].

[v0.4.0] | 2026-12-19
---------------------

### Fixed

- preserve success type when `failFast` option is used

### Added

- add `xretryWithIntent` function with retry intent and history
- export `calculateRetryDelayFallback` and `createRetryErrorFallback`

[v0.3.0] | 2026-12-08
---------------------

### Breaking

- rename the `softFail` option to `failFast`

### Changed

- improve the default error type and the default error builder.

### Added

- add `timeout` to `RetryErrorReason` enum

[v0.2.0] | 2026-12-07
---------------------

### Changed

- give `CalculateDelay` function more flexibility

### Added

- add `attemptTimeout` and `calculateTimeout` options to have a per-attempt timeout

[v0.1.0] | 2026-12-04
---------------------

### Added

- initial release

[keepachangelog]: https://keepachangelog.com/en/2.0.0/
[semver]: https://semver.org/spec/v2.0.0.html
[unreleased]: https://github.com/zokugun/node-xretry/compare/v0.4.0...HEAD
[v0.4.0]: https://github.com/zokugun/node-xretry/releases/tag/v0.4.0
[v0.3.0]: https://github.com/zokugun/node-xretry/releases/tag/v0.3.0
[v0.2.0]: https://github.com/zokugun/node-xretry/releases/tag/v0.2.0
[v0.1.0]: https://github.com/zokugun/node-xretry/releases/tag/v0.1.0
