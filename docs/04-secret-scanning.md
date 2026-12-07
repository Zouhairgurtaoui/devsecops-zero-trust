# Secret Scanning

Gitleaks scans repository history on pushes and pull requests.
Detected values are redacted from logs. Findings fail the job.

## First scan

The scan reported five matches at three locations in wallabag's
API tutorial. Review confirmed they were static documentation examples.

Three fingerprint exceptions were added to `.gitleaksignore`.
The rest of the file and repository remain scanned.

![Initial scan](images/02-secret-scan.png)

## Result after review

CI passed after adding the three fingerprint exceptions.
PHP syntax and secret scanning both completed successfully.

![Scan after review](images/03-secret-scan-reviewed.png)