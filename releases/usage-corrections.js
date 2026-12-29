// Counts our own automated tests sent by mistake on December 24, 2026: counter name to how many.
// The counter files keep them (replacing a file would wipe its real count), so they are taken off
// where the counts are read: owner.html loads this file, and .github/workflows/beta-status.yml
// reads the lines from { to } as JSON. Keep that shape: one counter a line, { and } on lines of their own.
// Also taken off: one iPhone scan of mine on December 29, 2026, cut off because I unplugged the adapter
// (1 in sfail-dropped-iphone).
var TEST_COUNTS =
{
  "adapter-stn": 68,
  "brand-chevrolet": 54,
  "brand-ford": 2,
  "brand-ram": 2,
  "conn-stn": 99,
  "connect-ok-android": 100,
  "day-android": 95,
  "demo-done-android": 16,
  "demo-inspect": 2,
  "demo-live": 2,
  "demo-start-android": 18,
  "did-inspect": 2,
  "did-live": 6,
  "did-model": 2,
  "inspect-start-android": 2,
  "install-android": 98,
  "link-classic": 94,
  "link-usb": 2,
  "make-chrysler": 2,
  "make-ford": 2,
  "make-gm": 59,
  "mod-engine-android": 100,
  "model-chevrolet-silverado": 50,
  "mods-android": 99,
  "month-android": 83,
  "scan-done-android": 100,
  "scan-start-android": 100,
  "scans-chrysler": 2,
  "scans-ford": 2,
  "scans-gm": 94,
  "sfail-dropped-iphone": 1,
  "tester-android": 64,
  "use-inspect-android": 2,
  "use-live-android": 6,
  "use-model-android": 2,
  "vehicle-id-android": 98,
  "week-android": 92,
  "year-2007": 60,
  "year-2014": 2,
  "year-2019": 2
}
;
