---
'@juspay/blend-design-system': patch
---

Stop a malformed `locale` (such as `en_US`) or a mistyped `timezone` from crashing `DateRangePicker`, `SingleDatePicker` and `DataTable` date columns during render. They now log a console warning and fall back to `en-US` or the local timezone. Dates render the same as before for every valid locale and timezone.
