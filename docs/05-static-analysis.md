# Static Analysis

Semgrep scans wallabag's source code in GitHub Actions.

## Initial result

Semgrep 1.188.0 listed 242 scanned files and 10 rules.
The scan reported no findings or errors.

Only ERROR-level rules were selected. This result covers those
rules and does not confirm that the application is secure.

## Reports

- [JSON report](reports/semgrep/initial/semgrep.json)
- [SARIF report](reports/semgrep/initial/semgrep.sarif)

These reports preserve the initial scan with ERROR-level rules.
Later scans may produce different results.