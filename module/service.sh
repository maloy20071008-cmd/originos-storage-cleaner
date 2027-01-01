#!/system/bin/sh
# OriginOS Storage Cleaner - late_start service.
# Waits for boot completion, runs clean.sh --auto, then repeats on a configurable
# schedule while the phone stays booted. clean.sh honors AUTO_ON_BOOT, the
# interval, battery/charging/Wi-Fi/quiet-hours/battery-temperature/screen-off
# guards, and stays silent when cleanup is not due. clean.sh also takes a stale-
# safe cleanup lock so overlapping auto/Action/WebUI runs never collide, and can
# post a summary notification when AUTO_NOTIFY=1. The auto log is trimmed to
# LOG_MAX_LINES when >64 KiB or when it exceeds the configured line cap.

MODDIR="${0%/*}"
case "$MODDIR" in
  "$0"|"") MODDIR="/data/adb/modules/vivo_storage_cleaner" ;;
esac
[ -f "$MODDIR/clean.sh" ] || MODDIR="/data/adb/modules/vivo_storage_cleaner"

[ -f "$MODDIR/disable" ] && exit 0
[ -f "$MODDIR/clean.sh" ] || exit 0

ROOT="${VSC_TEST_ROOT:-}"
case "$ROOT" in
  /*) ROOT="${ROOT%/}" ;;
  *) ROOT="" ;;
esac
CONF="${VSC_CONF:-$ROOT/data/adb/vivo_storage_cleaner.conf}"

check_interval_hours() {
  # Read AUTO_CHECK_INTERVAL_HOURS without executing the config file.
  _v=""
  if [ -f "$CONF" ]; then
    _v="$(sed -n 's/^[[:space:]]*AUTO_CHECK_INTERVAL_HOURS[[:space:]]*=[[:space:]]*\([0-9][0-9]*\).*/\1/p' "$CONF" 2>/dev/null | tr -d '\r' | tail -n 1)"
  fi
  case "$_v" in
    ''|*[!0-9]*) _v=6 ;;
  esac
  if [ "$_v" -gt 8760 ]; then
    _v=8760
  fi
  echo "$_v"
}

check_log_max_lines() {
  # Read LOG_MAX_LINES without executing the config file.
  _lm=""
  if [ -f "$CONF" ]; then
    _lm="$(sed -n 's/^[[:space:]]*LOG_MAX_LINES[[:space:]]*=[[:space:]]*\([0-9][0-9]*\).*/\1/p' "$CONF" 2>/dev/null | tr -d '\r' | tail -n 1)"
  fi
  _lm="$(printf '%s' "$_lm" | sed 's/^0*//')"
  case "$_lm" in
    ''|*[!0-9]*) _lm=200 ;;
  esac
  if [ "$_lm" -lt 1 ]; then
    _lm=200
  elif [ "$_lm" -gt 2000 ]; then
    _lm=2000
  fi
  echo "$_lm"
}

trim_log() {
  [ -f "$LOG" ] || return 0
  _tl_bytes="$(wc -c < "$LOG" 2>/dev/null | tr -d ' ')"
  _tl_lines="$(wc -l < "$LOG" 2>/dev/null | tr -d ' ')"
  _tl_max="$(check_log_max_lines)"
  case "$_tl_bytes" in ''|*[!0-9]*) _tl_bytes=0 ;; esac
  case "$_tl_lines" in ''|*[!0-9]*) _tl_lines=0 ;; esac
  if [ "$_tl_bytes" -gt 65536 ] || [ "$_tl_lines" -gt "$_tl_max" ]; then
    tail -n "$_tl_max" "$LOG" > "$LOG.tmp" 2>/dev/null && mv -f "$LOG.tmp" "$LOG" 2>/dev/null
  fi
}

(
  i=0
  while [ "$(getprop sys.boot_completed 2>/dev/null)" != "1" ] && [ "$i" -lt 180 ]; do
    sleep 1
    i=$((i + 1))
  done
  sleep 30
  [ -f "$MODDIR/disable" ] && exit 0

  command -v ionice >/dev/null 2>&1 && ionice -c 3 -p $$ >/dev/null 2>&1
  command -v renice >/dev/null 2>&1 && renice -n 19 -p $$ >/dev/null 2>&1

  LOG="${VSC_LOG_FILE:-$MODDIR/clean.log}"
  while :; do
    [ -f "$MODDIR/disable" ] && exit 0
    [ -f "$MODDIR/clean.sh" ] && [ -f "$MODDIR/device.sh" ] || exit 0
    trim_log
    sh "$MODDIR/clean.sh" --auto >> "$LOG" 2>&1
    CHECK_HOURS="$(check_interval_hours)"
    [ "$CHECK_HOURS" -gt 0 ] || exit 0
    sleep $((CHECK_HOURS * 3600)) || exit 0
  done
) &

exit 0
