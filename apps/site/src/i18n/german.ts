import type { BlendMessageOverrides } from '@juspay/blend-design-system'

/** A few keys only, to show the rest falling back to English. */
const german: BlendMessageOverrides = {
    'upload.action.browse-files': 'Dateien durchsuchen',
    'upload-v2.action.browse-files': 'Dateien durchsuchen',
    'common.action.cancel': 'Abbrechen',
    'date-range-picker.action.apply-date': 'Datum übernehmen',
    // 'September' is the long month name that most easily wraps a calendar
    // header, which is why de-DE is worth checking visually.
    'date-range-picker.preset.this-month': 'Diesen Monat',
}

export default german
