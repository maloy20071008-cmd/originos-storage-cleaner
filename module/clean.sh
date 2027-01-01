#!/system/bin/sh
# Vivo Storage Cleaner - cleanup engine (vivo / iQOO universal)
#
# Usage:
#   clean.sh --action     Manual cleanup (KernelSU Action button), always runs
#   clean.sh --auto       Called by service.sh after boot / on periodic checks
#   clean.sh --dry-run    Scan and print what would be cleaned; deletes nothing
#   clean.sh --info       Show detected vivo/iQOO device and catalog match
#   clean.sh --status     Show config, last run, history and storage summary
#   clean.sh --history    Show recent cleanup history entries
#   clean.sh --log        Show recent auto cleanup log lines
#   clean.sh --top-caches[=N]  List largest external cache packages
#   clean.sh --stats[=N]      Show cleanup statistics from history
#   clean.sh --clear-history  Delete recorded cleanup history
#   clean.sh --get-config | --set-config K=V ... | --reset-config
#   clean.sh --export-config | --import-config FILE|-
#   clean.sh --doctor     Check device, module files, paths and automation guards
#   clean.sh --auto-check | --why-auto
#                         Read-only explanation of whether auto cleanup would run
#   clean.sh --support-bundle
#                         Read-only diagnostics bundle (text or JSON)
#   clean.sh --version    Show module version
#   clean.sh --help       Show usage

VERSION="2.0.0"
MODE="action"
DRY_RUN=0
DO_INFO=0
DO_STATUS=0
JSON_OUT=0
DO_HISTORY=0
DO_LOG=0
DO_TOP_CACHES=0
TOP_N=10
DO_STATS=0
STATS_N=200
DO_CLEAR_HISTORY=0
DO_DOCTOR=0
DO_AUTO_CHECK=0
DO_SUPPORT_BUNDLE=0
HISTORY_N=20
LOG_N=60
DO_GET_CONFIG=0
DO_RESET_CONFIG=0
DO_SET_CONFIG=0
DO_EXPORT_CONFIG=0
DO_IMPORT_CONFIG=0
IMPORT_PATH=""
SET_PAIRS=""
ONLY_RAW=""
SKIP_RAW=""
ONLY_SET=0
SKIP_SET=0
CAT_KEYS="trash logs external thumbs media recents ota stale internal dalvik trashed bugreports"

usage() {
  cat <<'EOF'
Vivo Storage Cleaner - safe storage cleanup for vivo / iQOO devices

Usage:
  clean.sh [--action|--auto] [--dry-run|--scan] [--only=LIST] [--skip=LIST]
  clean.sh --info | --status | --history[=N] | --log[=N] | --top-caches[=N]
  clean.sh --stats[=N] | --clear-history
  clean.sh --get-config | --set-config KEY=VALUE ... | --reset-config
  clean.sh --export-config | --import-config FILE|-
  clean.sh --doctor
  clean.sh --auto-check | --why-auto
  clean.sh --support-bundle
  clean.sh --version | --help

Modes:
  --action   Clean now (KernelSU Action button default). Ignores auto interval.
  --auto     Run only when AUTO_ON_BOOT=1, interval elapsed and battery is OK.
             AUTO_LOW_SPACE_MB lets a check run early when free space is low.
             AUTO_LOW_SPACE_BACKOFF_HOURS suppresses repeated early low-space
             triggers for that many hours after a low-space auto run.
             Skips recycle bins unless AUTO_CLEAN_RECYCLE_BIN=1 and honors
             AUTO_SKIP_CATEGORIES. AUTO_REQUIRE_CHARGING=1 defers unless charging.
             AUTO_ONLY_ON_WIFI=1 defers unless Wi-Fi is connected (fail-open).
             AUTO_QUIET_START/AUTO_QUIET_END restrict auto runs to an hour window.
             AUTO_MAX_BATTERY_TEMP_C defers hot runs; AUTO_SCREEN_OFF_ONLY=1
             defers unless the screen is off (fail-open). AUTO_NOTIFY=1 posts a
             notification after an auto cleanup. A lock prevents overlapping runs.
  --dry-run  Read-only scan; prints potential reclaimable space, deletes nothing.
  Logs note  With LOG_RETENTION_HOURS=0 the log directories are wiped, except
             tombstones: /data/tombstones only loses regular files older than
             STALE_RETENTION_HOURS (default 24h), and at most 32 newest regular
             tombstone files are kept (older extras are deleted oldest-first).
             With LOG_RETENTION_HOURS>0, both logs and tombstones older than
             that many hours are removed; the 32-file tombstone cap still
             applies. Fresh tombstones and the directory itself are kept.
  --info     Detected device details and matching entry from bundled catalog.
  --status   Current switches, last run, recent history and auto log info.
  --history  Show the last N cleanup history entries (default 20, max 2000).
  --log      Show the last N lines of the auto log (default 60, max 2000).
  --top-caches[=N]  Read-only list of the N largest external cache packages
             (default 10, max 50), aggregated across all media users.
  --stats[=N]  Read-only cleanup statistics from the last N history entries
             (default 200, max 200): runs, freed totals, per-category sums.
  --clear-history  Delete recorded cleanup history (keeps log, stamp, config).
  --doctor   Read-only diagnostics: root, device, module files, commands,
             storage, config, battery, Wi-Fi and quiet-hours guards.
  --auto-check | --why-auto
             Read-only explanation of whether an automatic cleanup would run
             now: decision, reason, trigger, guards and next eligible time.
  --support-bundle
             Read-only diagnostics bundle: version, device, status, config,
             auto-check, doctor result, recent history and auto log tail.

Options:
  --only=LIST   Restrict the run/scan to these categories (comma-separated).
  --skip=LIST   Exclude these categories from the run/scan.
                Keys: trash,logs,external,thumbs,media,recents,ota,stale,
                      internal,dalvik,trashed,bugreports
                Switches in the config are always respected; --only narrows
                the set of enabled categories, --skip removes categories.
  --json        Machine-readable JSON for --info, --status, --dry-run,
                --history, --log, --top-caches, --stats, --clear-history,
                --get-config, --export-config, --import-config, --doctor,
                --auto-check/--why-auto and --support-bundle.
  --get-config  Print effective configuration as KEY=VALUE lines (or JSON).
  --set-config  Validate and save one KEY=VALUE pair (repeatable).
  --reset-config  Rewrite the config file from the bundled defaults.
  --export-config  Print a complete configuration backup (KEY=VALUE lines).
  --import-config FILE|-
                Validate and atomically apply a configuration backup from FILE
                (or standard input with -). Unknown keys or invalid values abort
                without changing the current config. Comments and blank lines
                are ignored; only keys present in the backup are updated.
EOF
}

arg_error() {
  echo "$1" >&2
  exit 2
}

while [ "$#" -gt 0 ]; do
  case "$1" in
    --auto) MODE="auto"; shift ;;
    --action) MODE="action"; shift ;;
    --dry-run|--scan) DRY_RUN=1; shift ;;
    --info) DO_INFO=1; shift ;;
    --status) DO_STATUS=1; shift ;;
    --json) JSON_OUT=1; shift ;;
    --history) DO_HISTORY=1; shift ;;
    --history=*) DO_HISTORY=1; HISTORY_N="${1#*=}"; shift ;;
    --log) DO_LOG=1; shift ;;
    --log=*) DO_LOG=1; LOG_N="${1#*=}"; shift ;;
    --top-caches) DO_TOP_CACHES=1; shift ;;
    --top-caches=*) DO_TOP_CACHES=1; TOP_N="${1#*=}"; shift ;;
    --stats) DO_STATS=1; shift ;;
    --stats=*) DO_STATS=1; STATS_N="${1#*=}"; shift ;;
    --clear-history) DO_CLEAR_HISTORY=1; shift ;;
    --doctor) DO_DOCTOR=1; shift ;;
    --auto-check|--why-auto) DO_AUTO_CHECK=1; shift ;;
    --support-bundle) DO_SUPPORT_BUNDLE=1; shift ;;
    --only)
      [ "$#" -ge 2 ] || arg_error "Option --only needs a category list"
      ONLY_SET=1
      ONLY_RAW="$2"
      shift 2
      ;;
    --only=*) ONLY_SET=1; ONLY_RAW="${1#*=}"; shift ;;
    --skip)
      [ "$#" -ge 2 ] || arg_error "Option --skip needs a category list"
      SKIP_SET=1
      SKIP_RAW="$2"
      shift 2
      ;;
    --skip=*) SKIP_SET=1; SKIP_RAW="${1#*=}"; shift ;;
    --get-config) DO_GET_CONFIG=1; shift ;;
    --reset-config) DO_RESET_CONFIG=1; shift ;;
    --export-config) DO_EXPORT_CONFIG=1; shift ;;
    --import-config)
      [ "$#" -ge 2 ] || arg_error "Option --import-config needs a file path or -"
      DO_IMPORT_CONFIG=1
      IMPORT_PATH="$2"
      shift 2
      ;;
    --import-config=*)
      DO_IMPORT_CONFIG=1
      IMPORT_PATH="${1#*=}"
      shift
      ;;
    --set-config)
      [ "$#" -ge 2 ] || arg_error "Option --set-config needs KEY=VALUE"
      DO_SET_CONFIG=1
      SET_PAIRS="${SET_PAIRS}$2
"
      shift 2
      ;;
    --version|-V) echo "Vivo Storage Cleaner $VERSION"; exit 0 ;;
    --help|-h) usage; exit 0 ;;
    *)
      echo "Unknown option: $1" >&2
      usage >&2
      exit 2
      ;;
  esac
done

case "$HISTORY_N" in
  ''|*[!0-9]*) arg_error "--history needs a number between 1 and 2000" ;;
esac
[ "$HISTORY_N" -ge 1 ] && [ "$HISTORY_N" -le 2000 ] || arg_error "--history needs a number between 1 and 2000"
case "$LOG_N" in
  ''|*[!0-9]*) arg_error "--log needs a number between 1 and 2000" ;;
esac
[ "$LOG_N" -ge 1 ] && [ "$LOG_N" -le 2000 ] || arg_error "--log needs a number between 1 and 2000"
case "$TOP_N" in
  ''|*[!0-9]*) arg_error "--top-caches needs a number between 1 and 50" ;;
esac
[ "$TOP_N" -ge 1 ] && [ "$TOP_N" -le 50 ] || arg_error "--top-caches needs a number between 1 and 50"
case "$STATS_N" in
  ''|*[!0-9]*) arg_error "--stats needs a number between 1 and 200" ;;
esac
[ "$STATS_N" -ge 1 ] && [ "$STATS_N" -le 200 ] || arg_error "--stats needs a number between 1 and 200"

if [ "$JSON_OUT" = 1 ] && [ "$DO_INFO" = 0 ] && [ "$DO_STATUS" = 0 ] && [ "$DO_HISTORY" = 0 ] && [ "$DO_LOG" = 0 ] && [ "$DO_TOP_CACHES" = 0 ] && [ "$DO_STATS" = 0 ] && [ "$DO_CLEAR_HISTORY" = 0 ] && [ "$DO_GET_CONFIG" = 0 ] && [ "$DO_EXPORT_CONFIG" = 0 ] && [ "$DO_IMPORT_CONFIG" = 0 ] && [ "$DO_DOCTOR" = 0 ] && [ "$DO_AUTO_CHECK" = 0 ] && [ "$DO_SUPPORT_BUNDLE" = 0 ] && [ "$DRY_RUN" = 0 ]; then
  arg_error "--json requires --info, --status, --dry-run, --history, --log, --top-caches, --stats, --clear-history, --get-config, --export-config, --import-config, --doctor, --auto-check or --support-bundle"
fi

normalize_cat_list() {
  _ncl_old_ifs="$IFS"
  _ncl_raw="$(printf '%s' "$1" | tr ', ' '  ')"
  _ncl_out=""
  IFS=" 	
"
  for _ncl_w in $_ncl_raw; do
    case " $CAT_KEYS " in
      *" $_ncl_w "*)
        case " $_ncl_out " in
          *" $_ncl_w "*) ;;
          *) _ncl_out="${_ncl_out}${_ncl_out:+ }$_ncl_w" ;;
        esac
        ;;
      *) IFS="$_ncl_old_ifs"; return 1 ;;
    esac
  done
  IFS="$_ncl_old_ifs"
  printf '%s' "$_ncl_out"
}

ONLY_NORM="$(normalize_cat_list "$ONLY_RAW")" || arg_error "Unknown category in --only. Valid keys: $CAT_KEYS"
if [ "$ONLY_SET" = 1 ] && [ -z "$ONLY_NORM" ]; then
  arg_error "--only needs at least one category. Valid keys: $CAT_KEYS"
fi
SKIP_NORM="$(normalize_cat_list "$SKIP_RAW")" || arg_error "Unknown category in --skip. Valid keys: $CAT_KEYS"
if [ "$SKIP_SET" = 1 ] && [ -z "$SKIP_NORM" ]; then
  arg_error "--skip needs at least one category. Valid keys: $CAT_KEYS"
fi

ROOT="${VSC_TEST_ROOT:-}"
case "$ROOT" in
  /*) ROOT="${ROOT%/}" ;;
  *) ROOT="" ;;
esac

case "$0" in
  */*) SELF_DIR="${0%/*}" ;;
  *) SELF_DIR="$(pwd 2>/dev/null)" ;;
esac
if [ -z "$SELF_DIR" ] || [ ! -f "$SELF_DIR/device.sh" ]; then
  SELF_DIR="/data/adb/modules/vivo_storage_cleaner"
fi
VSC_SELF_DIR="$SELF_DIR"

CONF="${VSC_CONF:-$ROOT/data/adb/vivo_storage_cleaner.conf}"
CONF_DIR="${CONF%/*}"
[ "$CONF_DIR" = "$CONF" ] && CONF_DIR="."
STAMP="$ROOT/data/adb/vivo_storage_cleaner.last"
LOW_SPACE_STAMP="$ROOT/data/adb/vivo_storage_cleaner.lowspace"
HISTORY="$ROOT/data/adb/vivo_storage_cleaner.history"
LOG_FILE="${VSC_LOG_FILE:-$SELF_DIR/clean.log}"
DEFAULT_CONF="$SELF_DIR/default.conf"

# Defaults; /data/adb/vivo_storage_cleaner.conf overrides these.
AUTO_ON_BOOT=1
AUTO_MIN_INTERVAL_HOURS=72
AUTO_CHECK_INTERVAL_HOURS=6
AUTO_MIN_BATTERY_PERCENT=15
AUTO_LOW_SPACE_MB=0
AUTO_LOW_SPACE_BACKOFF_HOURS=0
AUTO_REQUIRE_CHARGING=0
AUTO_ONLY_ON_WIFI=0
AUTO_QUIET_START=0
AUTO_QUIET_END=0
AUTO_MAX_BATTERY_TEMP_C=0
AUTO_SCREEN_OFF_ONLY=0
AUTO_NOTIFY=0
AUTO_CLEAN_RECYCLE_BIN=0
AUTO_SKIP_CATEGORIES=""
CLEAN_RECYCLE_BIN=1
CLEAN_SYSTEM_LOGS=1
TRIM_INTERNAL_CACHES=1
CLEAN_EXTERNAL_CACHES=1
CLEAN_THUMBNAILS=1
CLEAN_MEDIA_CACHES=1
CLEAN_RECENTS_SNAPSHOTS=1
CLEAN_OTA_LEFTOVERS=1
CLEAN_STALE_INSTALLS=1
CLEAN_DALVIK_CACHE=0
CLEAN_MEDIASTORE_TRASH=0
CLEAN_SHELL_BUGREPORTS=0
STALE_RETENTION_HOURS=24
TRASH_RETENTION_DAYS=30
LOG_RETENTION_HOURS=0
HISTORY_MAX_LINES=200
LOG_MAX_LINES=200
EXTERNAL_CACHE_SKIP=""

# Canonicalize an unsigned integer (strip leading zeros, reject absurd sizes).
normalize_uint() {
  case "$1" in ''|*[!0-9]*) return 1 ;; esac
  _nu="$(printf '%s' "$1" | sed 's/^0*//')"
  [ -n "$_nu" ] || _nu=0
  [ "${#_nu}" -le 9 ] || return 1
  printf '%s' "$_nu"
}

load_config() {
  [ -f "$CONF" ] || return 0
  while IFS='=' read -r c_key c_val || [ -n "$c_key" ]; do
    c_key="$(printf '%s' "$c_key" | tr -d '\r' | sed 's/^[[:space:]]*//; s/[[:space:]]*$//')"
    case "$c_key" in ''|\#*) continue ;; esac
    case "$c_val" in *'#'*) c_val="${c_val%%#*}" ;; esac
    c_val="$(printf '%s' "$c_val" | tr -d '\r' | sed 's/^[[:space:]]*//; s/[[:space:]]*$//')"
    case "$c_key" in
      AUTO_ON_BOOT|AUTO_REQUIRE_CHARGING|AUTO_ONLY_ON_WIFI|AUTO_SCREEN_OFF_ONLY|AUTO_NOTIFY|AUTO_CLEAN_RECYCLE_BIN|CLEAN_RECYCLE_BIN|CLEAN_SYSTEM_LOGS|TRIM_INTERNAL_CACHES|CLEAN_EXTERNAL_CACHES|CLEAN_THUMBNAILS|CLEAN_MEDIA_CACHES|CLEAN_RECENTS_SNAPSHOTS|CLEAN_OTA_LEFTOVERS|CLEAN_STALE_INSTALLS|CLEAN_DALVIK_CACHE|CLEAN_MEDIASTORE_TRASH|CLEAN_SHELL_BUGREPORTS)
        case "$c_val" in
          1|true|TRUE|yes|YES|on|ON) c_val=1 ;;
          0|false|FALSE|no|NO|off|OFF) c_val=0 ;;
          *) continue ;;
        esac
        case "$c_key" in
          AUTO_ON_BOOT) AUTO_ON_BOOT="$c_val" ;;
          AUTO_REQUIRE_CHARGING) AUTO_REQUIRE_CHARGING="$c_val" ;;
          AUTO_ONLY_ON_WIFI) AUTO_ONLY_ON_WIFI="$c_val" ;;
          AUTO_SCREEN_OFF_ONLY) AUTO_SCREEN_OFF_ONLY="$c_val" ;;
          AUTO_NOTIFY) AUTO_NOTIFY="$c_val" ;;
          AUTO_CLEAN_RECYCLE_BIN) AUTO_CLEAN_RECYCLE_BIN="$c_val" ;;
          CLEAN_RECYCLE_BIN) CLEAN_RECYCLE_BIN="$c_val" ;;
          CLEAN_SYSTEM_LOGS) CLEAN_SYSTEM_LOGS="$c_val" ;;
          TRIM_INTERNAL_CACHES) TRIM_INTERNAL_CACHES="$c_val" ;;
          CLEAN_EXTERNAL_CACHES) CLEAN_EXTERNAL_CACHES="$c_val" ;;
          CLEAN_THUMBNAILS) CLEAN_THUMBNAILS="$c_val" ;;
          CLEAN_MEDIA_CACHES) CLEAN_MEDIA_CACHES="$c_val" ;;
          CLEAN_RECENTS_SNAPSHOTS) CLEAN_RECENTS_SNAPSHOTS="$c_val" ;;
          CLEAN_OTA_LEFTOVERS) CLEAN_OTA_LEFTOVERS="$c_val" ;;
          CLEAN_STALE_INSTALLS) CLEAN_STALE_INSTALLS="$c_val" ;;
          CLEAN_DALVIK_CACHE) CLEAN_DALVIK_CACHE="$c_val" ;;
          CLEAN_MEDIASTORE_TRASH) CLEAN_MEDIASTORE_TRASH="$c_val" ;;
          CLEAN_SHELL_BUGREPORTS) CLEAN_SHELL_BUGREPORTS="$c_val" ;;
        esac
        ;;
      AUTO_MIN_INTERVAL_HOURS)
        if _nv="$(normalize_uint "$c_val")" && [ "$_nv" -le 876000 ]; then
          AUTO_MIN_INTERVAL_HOURS="$_nv"
        fi
        ;;
      AUTO_CHECK_INTERVAL_HOURS)
        if _nv="$(normalize_uint "$c_val")" && [ "$_nv" -le 8760 ]; then
          AUTO_CHECK_INTERVAL_HOURS="$_nv"
        fi
        ;;
      AUTO_MIN_BATTERY_PERCENT)
        if _nv="$(normalize_uint "$c_val")" && [ "$_nv" -le 100 ]; then
          AUTO_MIN_BATTERY_PERCENT="$_nv"
        fi
        ;;
      AUTO_LOW_SPACE_MB)
        if _nv="$(normalize_uint "$c_val")" && [ "$_nv" -le 1048576 ]; then
          AUTO_LOW_SPACE_MB="$_nv"
        fi
        ;;
      AUTO_LOW_SPACE_BACKOFF_HOURS)
        if _nv="$(normalize_uint "$c_val")" && [ "$_nv" -le 8760 ]; then
          AUTO_LOW_SPACE_BACKOFF_HOURS="$_nv"
        fi
        ;;
      AUTO_QUIET_START)
        if _nv="$(normalize_uint "$c_val")" && [ "$_nv" -le 23 ]; then
          AUTO_QUIET_START="$_nv"
        fi
        ;;
      AUTO_QUIET_END)
        if _nv="$(normalize_uint "$c_val")" && [ "$_nv" -le 23 ]; then
          AUTO_QUIET_END="$_nv"
        fi
        ;;
      AUTO_MAX_BATTERY_TEMP_C)
        if _nv="$(normalize_uint "$c_val")" && [ "$_nv" -le 100 ]; then
          AUTO_MAX_BATTERY_TEMP_C="$_nv"
        fi
        ;;
      STALE_RETENTION_HOURS)
        if _nv="$(normalize_uint "$c_val")" && [ "$_nv" -ge 1 ] && [ "$_nv" -le 8760 ]; then
          STALE_RETENTION_HOURS="$_nv"
        fi
        ;;
      TRASH_RETENTION_DAYS)
        if _nv="$(normalize_uint "$c_val")" && [ "$_nv" -ge 1 ] && [ "$_nv" -le 3650 ]; then
          TRASH_RETENTION_DAYS="$_nv"
        fi
        ;;
      LOG_RETENTION_HOURS)
        if _nv="$(normalize_uint "$c_val")" && [ "$_nv" -le 8760 ]; then
          LOG_RETENTION_HOURS="$_nv"
        fi
        ;;
      HISTORY_MAX_LINES)
        if _nv="$(normalize_uint "$c_val")" && [ "$_nv" -ge 1 ] && [ "$_nv" -le 2000 ]; then
          HISTORY_MAX_LINES="$_nv"
        fi
        ;;
      LOG_MAX_LINES)
        if _nv="$(normalize_uint "$c_val")" && [ "$_nv" -ge 1 ] && [ "$_nv" -le 2000 ]; then
          LOG_MAX_LINES="$_nv"
        fi
        ;;
      AUTO_SKIP_CATEGORIES)
        if [ "${#c_val}" -le 512 ] && _nv="$(normalize_cat_list "$c_val")"; then
          AUTO_SKIP_CATEGORIES="$_nv"
        fi
        ;;
      EXTERNAL_CACHE_SKIP)
        # Only package-name characters, dots, spaces and commas are accepted.
        if [ "${#c_val}" -le 1024 ] && [ -z "$(printf '%s' "$c_val" | tr -d 'A-Za-z0-9._, ')" ]; then
          EXTERNAL_CACHE_SKIP="$c_val"
        fi
        ;;
    esac
  done < "$CONF"
}

is_on() {
  case "$1" in
    1|true|TRUE|yes|YES|on|ON) return 0 ;;
  esac
  return 1
}

load_config
SKIP_LIST="$(printf '%s' "$EXTERNAL_CACHE_SKIP" | tr ',' ' ')"
STALE_MMIN=$((STALE_RETENTION_HOURS * 60))
TRASH_MMIN=$((TRASH_RETENTION_DAYS * 1440))
LOG_RETENTION_MMIN=$((LOG_RETENTION_HOURS * 60))
TOMBSTONE_RETENTION_HOURS="$LOG_RETENTION_HOURS"
[ "$TOMBSTONE_RETENTION_HOURS" -gt 0 ] || TOMBSTONE_RETENTION_HOURS="$STALE_RETENTION_HOURS"
TOMBSTONE_RETENTION_MMIN=$((TOMBSTONE_RETENTION_HOURS * 60))
TOMBSTONE_MAX=32
RUN_TRIGGER="manual"
LOW_SPACE_TRIGGERED=0

if [ "$(id -u 2>/dev/null)" != "0" ]; then
  # --doctor is read-only diagnostics and reports a failed root check itself;
  # every other mode (including config/history mutations) still requires root.
  if { [ "$DO_DOCTOR" != 1 ] && [ "$DO_AUTO_CHECK" != 1 ] && [ "$DO_SUPPORT_BUNDLE" != 1 ]; } || [ "$DO_SET_CONFIG" = 1 ] || [ "$DO_RESET_CONFIG" = 1 ] || [ "$DO_IMPORT_CONFIG" = 1 ] || [ "$DO_CLEAR_HISTORY" = 1 ]; then
    echo "! Vivo Storage Cleaner must run as root."
    exit 1
  fi
fi

if [ ! -f "$SELF_DIR/device.sh" ]; then
  echo "! device.sh is missing; reinstall the Vivo Storage Cleaner module."
  exit 1
fi
. "$SELF_DIR/device.sh"
vsc_device_init

# This module is intentionally limited to vivo / iQOO devices.
if [ "$VSC_IS_VIVO" != 1 ]; then
  echo "! Vivo Storage Cleaner supports only vivo / iQOO devices."
  echo "  Detected: brand='${VSC_DEV_BRAND:-unknown}' model='${VSC_DEV_MODEL:-unknown}'"
  exit 1
fi

# --- helpers ---------------------------------------------------------------

human_kb() {
  awk -v k="${1:-0}" 'BEGIN {
    if (k < 0) k = 0;
    if (k >= 1048576) printf "%.2f GB", k / 1048576;
    else if (k >= 1024) printf "%.1f MB", k / 1024;
    else printf "%.0f KB", k;
  }'
}

df_stats() {
  # Prints: total_kb used_kb avail_kb used_percent
  df -k "$ROOT/data" 2>/dev/null | awk 'NR==2 {
    pct=$5; gsub(/%/, "", pct);
    print $2+0, $3+0, $4+0, pct+0
  }'
}

free_kb() {
  v="$(df -k "$ROOT/data" 2>/dev/null | awk 'NR==2 {print $4+0}')"
  case "$v" in
    ''|*[!0-9]*) v=0 ;;
  esac
  echo "$v"
}

low_space_due() {
  [ "$AUTO_LOW_SPACE_MB" -gt 0 ] || return 1
  set -- $(df_stats)
  _lsd_total="${1:-0}"
  _lsd_free="${3:-0}"
  case "$_lsd_total" in ''|*[!0-9]*) return 1 ;; esac
  case "$_lsd_free" in ''|*[!0-9]*) return 1 ;; esac
  [ "$_lsd_total" -gt 0 ] || return 1
  [ "$_lsd_free" -lt $((AUTO_LOW_SPACE_MB * 1024)) ]
}

path_kb() {
  if [ ! -e "$1" ]; then
    echo 0
    return
  fi
  v="$(du -xsk "$1" 2>/dev/null | awk '{print $1+0}')"
  case "$v" in
    ''|*[!0-9]*) v=0 ;;
  esac
  echo "$v"
}

battery_capacity() {
  for _bp in \
    "$ROOT/sys/class/power_supply/battery/capacity" \
    "$ROOT/sys/class/power_supply/BAT0/capacity"; do
    [ -r "$_bp" ] || continue
    _cap="$(tr -d ' \r\n' < "$_bp" 2>/dev/null)"
    case "$_cap" in
      ''|*[!0-9]*) ;;
      *) echo "$_cap"; return 0 ;;
    esac
  done
  return 1
}

battery_charging() {
  # Fail-open when no status file is readable; otherwise require Charging/Full.
  for _cp in \
    "$ROOT/sys/class/power_supply/battery/status" \
    "$ROOT/sys/class/power_supply/BAT0/status"; do
    [ -r "$_cp" ] || continue
    _cst="$(tr -d '\r\n' < "$_cp" 2>/dev/null | tr 'A-Z' 'a-z' | sed 's/^[[:space:]]*//; s/[[:space:]]*$//')"
    [ -n "$_cst" ] || continue
    case "$_cst" in
      charging|full) return 0 ;;
      *) return 1 ;;
    esac
  done
  return 0
}

battery_temp_tenths() {
  # Prints battery temperature in tenths of a degree Celsius (e.g. 245 = 24.5C).
  # Returns non-zero when unreadable or out of a plausible range (-50.0..150.0C).
  for _tp in \
    "$ROOT/sys/class/power_supply/battery/temp" \
    "$ROOT/sys/class/power_supply/BAT0/temp"; do
    [ -r "$_tp" ] || continue
    _traw="$(tr -d ' \r\n' < "$_tp" 2>/dev/null)"
    _tsign=""
    case "$_traw" in
      -*) _tsign="-"; _traw="${_traw#-}" ;;
    esac
    case "$_traw" in
      ''|*[!0-9]*) continue ;;
    esac
    [ "${#_traw}" -le 5 ] || continue
    _traw="$(printf '%s' "$_traw" | sed 's/^0*//')"
    [ -n "$_traw" ] || _traw=0
    _tnum="${_tsign}${_traw}"
    [ "$_tnum" -ge -500 ] && [ "$_tnum" -le 1500 ] || continue
    printf '%s' "$_tnum"
    return 0
  done
  return 1
}

format_temp_c() {
  awk -v t="${1:-0}" 'BEGIN { printf "%.1f", t / 10 }'
}

screen_state() {
  # Prints on, off, or unknown. Used by AUTO_SCREEN_OFF_ONLY (fail-open).
  if [ -n "$ROOT" ] && [ -n "$VSC_FAKE_SCREEN" ]; then
    case "$VSC_FAKE_SCREEN" in
      on|awake|On|Awake) echo on ;;
      off|asleep|dozing|Off|Asleep|Dozing) echo off ;;
      *) echo unknown ;;
    esac
    return 0
  fi
  if ! command -v dumpsys >/dev/null 2>&1; then
    echo unknown
    return 0
  fi
  _dsp="$(dumpsys power 2>/dev/null)"
  if [ -z "$_dsp" ]; then
    echo unknown
    return 0
  fi
  case "$_dsp" in
    *mWakefulness=Awake*) echo on; return 0 ;;
    *mWakefulness=Asleep*|*mWakefulness=Dozing*) echo off; return 0 ;;
  esac
  case "$_dsp" in
    *"Display Power: state=ON"*|*mScreenOn=true*) echo on; return 0 ;;
    *"Display Power: state=OFF"*|*mScreenOn=false*) echo off; return 0 ;;
  esac
  echo unknown
}

notify_auto() {
  # Fail-silent summary notification after a completed automatic cleanup.
  is_on "$AUTO_NOTIFY" || return 0
  [ "$MODE" = "auto" ] || return 0
  [ "$DRY_RUN" = 1 ] && return 0
  _na_msg="Cleaned $(human_kb "$CLEANED_KB"), free $(human_kb "$AFTER_KB")"
  if [ -n "$ROOT" ]; then
    # Fixture mode never posts a real notification.
    if [ -n "$VSC_TEST_NOTIFY_LOG" ]; then
      printf 'title=%s|tag=%s|msg=%s\n' "Vivo Storage Cleaner" "vivo_storage_cleaner_auto" "$_na_msg" >> "$VSC_TEST_NOTIFY_LOG" 2>/dev/null
    fi
    return 0
  fi
  command -v cmd >/dev/null 2>&1 || return 0
  cmd notification post -S bigtext -t "Vivo Storage Cleaner" vivo_storage_cleaner_auto "$_na_msg" >/dev/null 2>&1 || true
  return 0
}

LOCK_FILE="$ROOT/data/adb/vivo_storage_cleaner.lock"
LOCK_HELD=0
LOCK_BUSY_PID=""
LOCK_BUSY_MODE=""

acquire_lock() {
  # Atomic lock creation: prepare a complete file, then hard-link it into place.
  # The lock stores "<pid> <mode>"; dead PIDs are recovered as stale.
  LOCK_BUSY_PID=""
  LOCK_BUSY_MODE=""
  mkdir -p "$ROOT/data/adb" 2>/dev/null
  _al_tries=0
  while [ "$_al_tries" -lt 3 ]; do
    _al_tries=$((_al_tries + 1))
    _al_tmp="${LOCK_FILE}.$$"
    if printf '%s %s\n' "$$" "$MODE" > "$_al_tmp" 2>/dev/null; then
      if ln "$_al_tmp" "$LOCK_FILE" 2>/dev/null; then
        rm -f "$_al_tmp" 2>/dev/null
        LOCK_HELD=1
        return 0
      fi
      rm -f "$_al_tmp" 2>/dev/null
    fi
    if [ ! -e "$LOCK_FILE" ]; then
      continue
    fi
    _al_line="$(cat "$LOCK_FILE" 2>/dev/null | tr -d '\r' | sed -n '1p')"
    _al_pid="${_al_line%% *}"
    _al_mode=""
    case "$_al_line" in
      *' '*) _al_mode="${_al_line#* }" ;;
    esac
    case "$_al_pid" in
      ''|*[!0-9]*) ;;
      *)
        if kill -0 "$_al_pid" 2>/dev/null; then
          LOCK_BUSY_PID="$_al_pid"
          LOCK_BUSY_MODE="$_al_mode"
          return 1
        fi
        ;;
    esac
    # Stale lock (dead PID or unreadable content). Move it aside; if another
    # process replaced it meanwhile, put it back and report busy.
    _al_stale="${LOCK_FILE}.stale.$$"
    rm -f "$_al_stale" 2>/dev/null
    if mv -f "$LOCK_FILE" "$_al_stale" 2>/dev/null; then
      _al_sline="$(cat "$_al_stale" 2>/dev/null | tr -d '\r' | sed -n '1p')"
      if [ "$_al_sline" = "$_al_line" ]; then
        rm -f "$_al_stale" 2>/dev/null
      else
        ln "$_al_stale" "$LOCK_FILE" 2>/dev/null
        rm -f "$_al_stale" 2>/dev/null
        _al_pid="${_al_sline%% *}"
        _al_mode=""
        case "$_al_sline" in *' '*) _al_mode="${_al_sline#* }" ;; esac
        LOCK_BUSY_PID="$_al_pid"
        LOCK_BUSY_MODE="$_al_mode"
        return 1
      fi
    fi
  done
  _al_line="$(cat "$LOCK_FILE" 2>/dev/null | tr -d '\r' | sed -n '1p')"
  _al_pid="${_al_line%% *}"
  _al_mode=""
  case "$_al_line" in *' '*) _al_mode="${_al_line#* }" ;; esac
  LOCK_BUSY_PID="$_al_pid"
  LOCK_BUSY_MODE="$_al_mode"
  return 1
}

release_lock() {
  [ "$LOCK_HELD" = 1 ] || return 0
  LOCK_HELD=0
  if [ -f "$LOCK_FILE" ]; then
    _rl_line="$(cat "$LOCK_FILE" 2>/dev/null | tr -d '\r' | sed -n '1p')"
    _rl_pid="${_rl_line%% *}"
    if [ "$_rl_pid" = "$$" ]; then
      rm -f "$LOCK_FILE" 2>/dev/null
    fi
  fi
  return 0
}

wifi_state() {
  # Prints connected, disconnected, or unknown. Unreadable/ambiguous state is
  # reported as unknown so AUTO_ONLY_ON_WIFI fails open instead of blocking.
  _ws_base="$ROOT/sys/class/net"
  if [ ! -d "$_ws_base" ]; then
    echo unknown
    return 0
  fi
  _ws_seen=0
  _ws_unknown=0
  for _ws_if in "$_ws_base"/*; do
    [ -e "$_ws_if" ] || continue
    _ws_name="${_ws_if##*/}"
    _ws_wireless=0
    [ -e "$_ws_if/wireless" ] && _ws_wireless=1
    [ -e "$_ws_if/phy80211" ] && _ws_wireless=1
    case "$_ws_name" in
      wlan*|wifi*|wl*) _ws_wireless=1 ;;
    esac
    [ "$_ws_wireless" = 1 ] || continue
    _ws_seen=$((_ws_seen + 1))
    _ws_op=""
    if [ -r "$_ws_if/operstate" ]; then
      _ws_op="$(tr -d ' \r\n' < "$_ws_if/operstate" 2>/dev/null | tr 'A-Z' 'a-z')"
    fi
    _ws_carrier=""
    if [ -r "$_ws_if/carrier" ]; then
      _ws_carrier="$(tr -d ' \r\n' < "$_ws_if/carrier" 2>/dev/null)"
    fi
    case "$_ws_carrier" in
      ''|0|1) ;;
      *) _ws_carrier="" ;;
    esac
    if [ "$_ws_op" = "up" ] && [ "$_ws_carrier" != "0" ]; then
      echo connected
      return 0
    fi
    if [ "$_ws_carrier" = "1" ]; then
      echo connected
      return 0
    fi
    if [ "$_ws_op" = "down" ] || [ "$_ws_carrier" = "0" ]; then
      continue
    fi
    # Empty/unrecognized operstate and no carrier reading: cannot decide.
    if [ -z "$_ws_op" ] && [ -z "$_ws_carrier" ]; then
      _ws_unknown=1
    elif [ "$_ws_op" != "up" ] && [ "$_ws_op" != "down" ] && [ -z "$_ws_carrier" ]; then
      _ws_unknown=1
    fi
  done
  if [ "$_ws_seen" -eq 0 ] || [ "$_ws_unknown" = 1 ]; then
    echo unknown
  else
    echo disconnected
  fi
}

current_hour() {
  # Fixture test hook (only active with VSC_TEST_ROOT set): BusyBox ash in
  # standalone mode resolves `date` as a built-in applet, bypassing PATH.
  if [ -n "$ROOT" ] && [ -n "$VSC_FAKE_HOUR" ]; then
    case "$VSC_FAKE_HOUR" in
      *[!0-9]*) return 1 ;;
    esac
    _ch="$(printf '%s' "$VSC_FAKE_HOUR" | sed 's/^0*//')"
    [ -n "$_ch" ] || _ch=0
    printf '%s' "$_ch"
    return 0
  fi
  _ch="$(date +%H 2>/dev/null | tr -d ' \r\n')"
  case "$_ch" in ''|*[!0-9]*) return 1 ;; esac
  _ch="${_ch#0}"
  [ -n "$_ch" ] || _ch=0
  printf '%s' "$_ch"
}

quiet_hours_state() {
  # Prints disabled, allowed, deferred, or unknown. The window is
  # [AUTO_QUIET_START, AUTO_QUIET_END) in local time and wraps past midnight.
  _qs_start="$AUTO_QUIET_START"
  _qs_end="$AUTO_QUIET_END"
  case "$_qs_start:$_qs_end" in *[!0-9:]*) echo unknown; return 0 ;; esac
  if [ "$_qs_start" -eq 0 ] && [ "$_qs_end" -eq 0 ]; then
    echo disabled
    return 0
  fi
  if [ "$_qs_start" -eq "$_qs_end" ]; then
    echo disabled
    return 0
  fi
  _qs_hour="$(current_hour)" || { echo unknown; return 0; }
  if [ "$_qs_start" -lt "$_qs_end" ]; then
    if [ "$_qs_hour" -ge "$_qs_start" ] && [ "$_qs_hour" -lt "$_qs_end" ]; then
      echo allowed
    else
      echo deferred
    fi
  else
    if [ "$_qs_hour" -ge "$_qs_start" ] || [ "$_qs_hour" -lt "$_qs_end" ]; then
      echo allowed
    else
      echo deferred
    fi
  fi
}

low_space_last_epoch() {
  _lsle="$(cat "$LOW_SPACE_STAMP" 2>/dev/null)"
  case "$_lsle" in ''|*[!0-9]*) _lsle=0 ;; esac
  printf '%s' "$_lsle"
}

epoch_human() {
  if [ "${1:-0}" -gt 0 ]; then
    date -d "@$1" '+%F %T' 2>/dev/null || printf '%s' "$1"
  else
    printf 'never'
  fi
}

lock_active_info() {
  # Read-only lock inspection: sets LOCK_INFO_ACTIVE/PID/MODE.
  LOCK_INFO_ACTIVE=0
  LOCK_INFO_PID=""
  LOCK_INFO_MODE=""
  [ -f "$LOCK_FILE" ] || return 0
  _lai_line="$(cat "$LOCK_FILE" 2>/dev/null | tr -d '\r' | sed -n '1p')"
  _lai_pid="${_lai_line%% *}"
  _lai_mode=""
  case "$_lai_line" in *' '*) _lai_mode="${_lai_line#* }" ;; esac
  case "$_lai_pid" in ''|*[!0-9]*) return 0 ;; esac
  if kill -0 "$_lai_pid" 2>/dev/null; then
    LOCK_INFO_ACTIVE=1
    LOCK_INFO_PID="$_lai_pid"
    LOCK_INFO_MODE="$_lai_mode"
  fi
  return 0
}

auto_evaluate() {
  # Read-only evaluation of whether an automatic cleanup would run right now.
  # Populates AE_* globals used by --auto mode, --auto-check/--why-auto,
  # --doctor and --support-bundle. Never writes any file.
  AE_NOW="$(date +%s 2>/dev/null)"
  case "$AE_NOW" in ''|*[!0-9]*) AE_NOW=0 ;; esac
  AE_LAST="$(cat "$STAMP" 2>/dev/null)"
  case "$AE_LAST" in ''|*[!0-9]*) AE_LAST=0 ;; esac
  AE_LOW_LAST="$(low_space_last_epoch)"
  set -- $(df_stats)
  AE_DF_TOTAL="${1:-0}"
  AE_DF_FREE="${3:-0}"
  case "$AE_DF_TOTAL" in ''|*[!0-9]*) AE_DF_TOTAL=0 ;; esac
  case "$AE_DF_FREE" in ''|*[!0-9]*) AE_DF_FREE=0 ;; esac

  AE_LOW_DUE=0
  if [ "$AUTO_LOW_SPACE_MB" -gt 0 ] && [ "$AE_DF_TOTAL" -gt 0 ] \
     && [ "$AE_DF_FREE" -lt $((AUTO_LOW_SPACE_MB * 1024)) ]; then
    AE_LOW_DUE=1
  fi
  AE_BACKOFF_UNTIL=0
  AE_BACKOFF_REMAINING=0
  AE_BACKOFF_ACTIVE=0
  if [ "$AE_LOW_LAST" -gt 0 ] && [ "$AUTO_LOW_SPACE_BACKOFF_HOURS" -gt 0 ]; then
    AE_BACKOFF_UNTIL=$((AE_LOW_LAST + AUTO_LOW_SPACE_BACKOFF_HOURS * 3600))
    if [ "$AE_NOW" -lt "$AE_BACKOFF_UNTIL" ]; then
      AE_BACKOFF_ACTIVE=1
      AE_BACKOFF_REMAINING=$((AE_BACKOFF_UNTIL - AE_NOW))
    fi
  fi
  AE_INTERVAL_SECONDS=$((AUTO_MIN_INTERVAL_HOURS * 3600))
  AE_INTERVAL_NEXT=0
  if [ "$AUTO_MIN_INTERVAL_HOURS" -gt 0 ] && [ "$AE_LAST" -gt 0 ]; then
    AE_INTERVAL_NEXT=$((AE_LAST + AE_INTERVAL_SECONDS))
  fi
  AE_INTERVAL_OK=1
  if [ "$AUTO_MIN_INTERVAL_HOURS" -gt 0 ] && [ "$AE_LAST" -gt 0 ]; then
    AE_ELAPSED=$((AE_NOW - AE_LAST))
    if [ "$AE_ELAPSED" -ge 0 ] && [ "$AE_ELAPSED" -lt "$AE_INTERVAL_SECONDS" ]; then
      AE_INTERVAL_OK=0
    fi
  fi

  # Guards are always evaluated so explanations show the complete picture.
  AE_BATT_CAP="$(battery_capacity 2>/dev/null)" || AE_BATT_CAP=""
  AE_BATT_OK=1
  if [ "$AUTO_MIN_BATTERY_PERCENT" -gt 0 ] && [ -n "$AE_BATT_CAP" ] \
     && [ "$AE_BATT_CAP" -lt "$AUTO_MIN_BATTERY_PERCENT" ]; then
    AE_BATT_OK=0
  fi
  if battery_charging; then AE_CHARGING=1; else AE_CHARGING=0; fi
  AE_CHARGING_OK=1
  if is_on "$AUTO_REQUIRE_CHARGING" && [ "$AE_CHARGING" != 1 ]; then
    AE_CHARGING_OK=0
  fi
  AE_WIFI="$(wifi_state)"
  AE_WIFI_OK=1
  if is_on "$AUTO_ONLY_ON_WIFI" && [ "$AE_WIFI" = "disconnected" ]; then
    AE_WIFI_OK=0
  fi
  AE_HOUR="$(current_hour 2>/dev/null)" || AE_HOUR=""
  AE_QUIET="$(quiet_hours_state)"
  AE_QUIET_OK=1
  if [ "$AE_QUIET" = "deferred" ]; then
    AE_QUIET_OK=0
  fi
  AE_TEMP="$(battery_temp_tenths 2>/dev/null)" || AE_TEMP=""
  AE_TEMP_OK=1
  if [ "$AUTO_MAX_BATTERY_TEMP_C" -gt 0 ] && [ -n "$AE_TEMP" ] \
     && [ "$AE_TEMP" -gt $((AUTO_MAX_BATTERY_TEMP_C * 10)) ]; then
    AE_TEMP_OK=0
  fi
  AE_SCREEN="$(screen_state)"
  AE_SCREEN_OK=1
  if is_on "$AUTO_SCREEN_OFF_ONLY" && [ "$AE_SCREEN" = "on" ]; then
    AE_SCREEN_OK=0
  fi
  lock_active_info
  AE_LOCK_ACTIVE="$LOCK_INFO_ACTIVE"
  AE_LOCK_PID="$LOCK_INFO_PID"
  AE_LOCK_MODE="$LOCK_INFO_MODE"
  AE_LOCK_OK=1
  [ "$AE_LOCK_ACTIVE" = 1 ] && AE_LOCK_OK=0

  AE_SHOULD_RUN=0
  AE_REASON=""
  AE_TRIGGER="interval"
  AE_BLOCKED_BY=""
  AE_NEXT_EPOCH=0
  AE_NEXT_SECONDS=0

  if ! is_on "$AUTO_ON_BOOT"; then
    AE_REASON="auto_disabled"
    AE_TRIGGER="none"
  elif [ "$AE_LOW_DUE" = 1 ] && [ "$AE_BACKOFF_ACTIVE" = 0 ]; then
    AE_TRIGGER="low_space"
  elif [ "$AE_INTERVAL_OK" = 0 ]; then
    AE_TRIGGER="interval"
    if [ "$AE_LOW_DUE" = 1 ] && [ "$AE_BACKOFF_ACTIVE" = 1 ]; then
      AE_REASON="low_space_backoff"
    else
      AE_REASON="interval_not_elapsed"
    fi
  else
    AE_TRIGGER="interval"
  fi

  if [ -z "$AE_REASON" ]; then
    if [ "$AE_BATT_OK" != 1 ]; then
      AE_REASON="battery_low"
      AE_BLOCKED_BY="battery"
    elif [ "$AE_CHARGING_OK" != 1 ]; then
      AE_REASON="not_charging"
      AE_BLOCKED_BY="charging"
    elif [ "$AE_WIFI_OK" != 1 ]; then
      AE_REASON="wifi_disconnected"
      AE_BLOCKED_BY="wifi"
    elif [ "$AE_QUIET_OK" != 1 ]; then
      AE_REASON="quiet_hours"
      AE_BLOCKED_BY="quiet_hours"
    elif [ "$AE_TEMP_OK" != 1 ]; then
      AE_REASON="battery_hot"
      AE_BLOCKED_BY="battery_temperature"
    elif [ "$AE_SCREEN_OK" != 1 ]; then
      AE_REASON="screen_on"
      AE_BLOCKED_BY="screen"
    elif [ "$AE_LOCK_OK" != 1 ]; then
      AE_REASON="locked"
      AE_BLOCKED_BY="lock"
    else
      AE_SHOULD_RUN=1
      if [ "$AE_TRIGGER" = "low_space" ]; then
        AE_REASON="low_space"
      elif [ "$AE_LAST" -eq 0 ]; then
        AE_REASON="first_run"
      else
        AE_REASON="interval_elapsed"
      fi
    fi
  fi

  if [ "$AE_SHOULD_RUN" = 1 ]; then
    AE_NEXT_EPOCH=$AE_NOW
    AE_NEXT_SECONDS=0
  elif [ "$AE_REASON" = "interval_not_elapsed" ]; then
    AE_NEXT_EPOCH=$AE_INTERVAL_NEXT
    AE_NEXT_SECONDS=$((AE_INTERVAL_NEXT - AE_NOW))
  elif [ "$AE_REASON" = "low_space_backoff" ]; then
    AE_NEXT_EPOCH=$AE_BACKOFF_UNTIL
    if [ "$AE_INTERVAL_NEXT" -gt 0 ] && [ "$AE_INTERVAL_NEXT" -lt "$AE_NEXT_EPOCH" ]; then
      AE_NEXT_EPOCH=$AE_INTERVAL_NEXT
    fi
    AE_NEXT_SECONDS=$((AE_NEXT_EPOCH - AE_NOW))
  fi
  [ "$AE_NEXT_SECONDS" -lt 0 ] && AE_NEXT_SECONDS=0
  return 0
}

auto_check_summary() {
  if [ "$AE_SHOULD_RUN" = 1 ]; then
    printf 'run now: %s (trigger: %s)' "$AE_REASON" "$AE_TRIGGER"
  else
    _acs="skip: $AE_REASON"
    if [ "$AE_NEXT_EPOCH" -gt 0 ] && [ "$AE_NEXT_SECONDS" -gt 0 ]; then
      _acs="$_acs (next eligible in $(awk -v s="$AE_NEXT_SECONDS" 'BEGIN { printf "%.2f", s / 3600 }')h)"
    fi
    printf '%s' "$_acs"
  fi
}

format_auto_check_json() {
  auto_evaluate
  _ac_summary="$(auto_check_summary)"
  _ac_last_h="$(epoch_human "$AE_LAST")"
  if [ "$AE_LAST" -gt 0 ]; then _ac_last_never=false; else _ac_last_never=true; fi
  _ac_low_h="$(epoch_human "$AE_LOW_LAST")"
  if [ "$AE_LOW_LAST" -gt 0 ]; then _ac_low_never=false; else _ac_low_never=true; fi
  _ac_until_json=null
  _ac_until_h_json=null
  if [ "$AE_BACKOFF_UNTIL" -gt 0 ]; then
    _ac_until_json="$(json_num "$AE_BACKOFF_UNTIL")"
    _ac_until_h_json="$(json_str "$(epoch_human "$AE_BACKOFF_UNTIL")")"
  fi
  _ac_next_epoch_json=null
  _ac_next_h_json=null
  _ac_next_sec_json=null
  _ac_next_hours_json=null
  if [ "$AE_NEXT_EPOCH" -gt 0 ]; then
    _ac_next_epoch_json="$(json_num "$AE_NEXT_EPOCH")"
    _ac_next_sec_json="$(json_num "$AE_NEXT_SECONDS")"
    _ac_next_hours_json="$(awk -v s="$AE_NEXT_SECONDS" 'BEGIN { printf "%.2f", s / 3600 }')"
    if [ "$AE_SHOULD_RUN" = 1 ]; then
      _ac_next_h_json="\"now\""
    else
      _ac_next_h_json="$(json_str "$(epoch_human "$AE_NEXT_EPOCH")")"
    fi
  fi
  _ac_batt_json=null
  [ -n "$AE_BATT_CAP" ] && _ac_batt_json="$(json_num "$AE_BATT_CAP")"
  _ac_temp_json=null
  [ -n "$AE_TEMP" ] && _ac_temp_json="$(format_temp_c "$AE_TEMP")"
  _ac_hour_json=null
  [ -n "$AE_HOUR" ] && _ac_hour_json="$(json_num "$AE_HOUR")"
  if [ "$AE_CHARGING" = 1 ]; then _ac_charging=true; else _ac_charging=false; fi
  if [ "$AE_LOCK_ACTIVE" = 1 ]; then _ac_locked=true; else _ac_locked=false; fi
  _ac_auto_enabled=false
  is_on "$AUTO_ON_BOOT" && _ac_auto_enabled=true
  _ac_run_json=false
  [ "$AE_SHOULD_RUN" = 1 ] && _ac_run_json=true
  if [ "$_ac_run_json" = true ]; then _ac_decision='"run"'; else _ac_decision='"skip"'; fi
  printf '{"ok":true,"version":%s,"should_run":%s,"decision":%s,"reason":%s,"trigger":%s,"blocked_by":%s,"summary":%s,"now":%s,"auto_enabled":%s,"interval_hours":%s,"check_interval_hours":%s,"last_run":{"epoch":%s,"human":%s,"never":%s},"low_space":{"threshold_mb":%s,"free_kb":%s,"free_human":%s,"due":%s,"backoff_hours":%s,"backoff_active":%s,"last_epoch":%s,"last_human":%s,"last_never":%s,"backoff_until_epoch":%s,"backoff_until_human":%s,"backoff_remaining_seconds":%s},"next_eligible":{"epoch":%s,"human":%s,"seconds":%s,"hours":%s},"guards":{"battery":{"ok":%s,"percent":%s,"min_percent":%s},"charging":{"ok":%s,"required":%s,"charging":%s},"wifi":{"ok":%s,"required":%s,"state":%s},"quiet_hours":{"ok":%s,"state":%s,"start":%s,"end":%s,"hour":%s},"battery_temperature":{"ok":%s,"temp_c":%s,"max_c":%s},"screen":{"ok":%s,"required":%s,"state":%s},"lock":{"ok":%s,"locked":%s,"pid":%s,"mode":%s}}}' \
    "$(json_str "$VERSION")" \
    "$_ac_run_json" \
    "$_ac_decision" \
    "$(json_str "$AE_REASON")" \
    "$(json_str "$AE_TRIGGER")" \
    "$(json_str "$AE_BLOCKED_BY")" \
    "$(json_str "$_ac_summary")" \
    "$(json_num "$AE_NOW")" \
    "$_ac_auto_enabled" \
    "$(json_num "$AUTO_MIN_INTERVAL_HOURS")" \
    "$(json_num "$AUTO_CHECK_INTERVAL_HOURS")" \
    "$(json_num "$AE_LAST")" \
    "$(json_str "$_ac_last_h")" \
    "$_ac_last_never" \
    "$(json_num "$AUTO_LOW_SPACE_MB")" \
    "$(json_num "$AE_DF_FREE")" \
    "$(json_str "$(human_kb "$AE_DF_FREE")")" \
    "$( [ "$AE_LOW_DUE" = 1 ] && echo true || echo false )" \
    "$(json_num "$AUTO_LOW_SPACE_BACKOFF_HOURS")" \
    "$( [ "$AE_BACKOFF_ACTIVE" = 1 ] && echo true || echo false )" \
    "$(json_num "$AE_LOW_LAST")" \
    "$(json_str "$_ac_low_h")" \
    "$_ac_low_never" \
    "$_ac_until_json" \
    "$_ac_until_h_json" \
    "$(json_num "$AE_BACKOFF_REMAINING")" \
    "$_ac_next_epoch_json" \
    "$_ac_next_h_json" \
    "$_ac_next_sec_json" \
    "$_ac_next_hours_json" \
    "$( [ "$AE_BATT_OK" = 1 ] && echo true || echo false )" \
    "$_ac_batt_json" \
    "$(json_num "$AUTO_MIN_BATTERY_PERCENT")" \
    "$( [ "$AE_CHARGING_OK" = 1 ] && echo true || echo false )" \
    "$(json_num "$AUTO_REQUIRE_CHARGING")" \
    "$_ac_charging" \
    "$( [ "$AE_WIFI_OK" = 1 ] && echo true || echo false )" \
    "$(json_num "$AUTO_ONLY_ON_WIFI")" \
    "$(json_str "$AE_WIFI")" \
    "$( [ "$AE_QUIET_OK" = 1 ] && echo true || echo false )" \
    "$(json_str "$AE_QUIET")" \
    "$(json_num "$AUTO_QUIET_START")" \
    "$(json_num "$AUTO_QUIET_END")" \
    "$_ac_hour_json" \
    "$( [ "$AE_TEMP_OK" = 1 ] && echo true || echo false )" \
    "$_ac_temp_json" \
    "$(json_num "$AUTO_MAX_BATTERY_TEMP_C")" \
    "$( [ "$AE_SCREEN_OK" = 1 ] && echo true || echo false )" \
    "$(json_num "$AUTO_SCREEN_OFF_ONLY")" \
    "$(json_str "$AE_SCREEN")" \
    "$( [ "$AE_LOCK_OK" = 1 ] && echo true || echo false )" \
    "$_ac_locked" \
    "$(json_num "${AE_LOCK_PID:-0}")" \
    "$(json_str "$AE_LOCK_MODE")"
}

format_auto_check_text() {
  auto_evaluate
  _act_last_h="$(epoch_human "$AE_LAST")"
  _act_low_h="$(epoch_human "$AE_LOW_LAST")"
  echo "=== Vivo Storage Cleaner v$VERSION - auto check ==="
  if [ "$AE_SHOULD_RUN" = 1 ]; then
    echo "Decision    : RUN now ($AE_REASON)"
  else
    echo "Decision    : SKIP ($AE_REASON)"
  fi
  echo "Trigger     : $AE_TRIGGER"
  echo "Auto enabled: $AUTO_ON_BOOT (interval=${AUTO_MIN_INTERVAL_HOURS}h check=${AUTO_CHECK_INTERVAL_HOURS}h)"
  echo "Last run    : $_act_last_h"
  echo "Low space   : threshold=${AUTO_LOW_SPACE_MB}MB free=$(human_kb "$AE_DF_FREE") due=$( [ "$AE_LOW_DUE" = 1 ] && echo yes || echo no) backoff=${AUTO_LOW_SPACE_BACKOFF_HOURS}h active=$( [ "$AE_BACKOFF_ACTIVE" = 1 ] && echo yes || echo no) last=$_act_low_h"
  if [ "$AE_BACKOFF_UNTIL" -gt 0 ]; then
    echo "              low-space cooldown until $(epoch_human "$AE_BACKOFF_UNTIL") (${AE_BACKOFF_REMAINING}s left)"
  fi
  if [ "$AE_NEXT_EPOCH" -gt 0 ]; then
    if [ "$AE_SHOULD_RUN" = 1 ]; then
      echo "Next eligible: now"
    else
      echo "Next eligible: $(epoch_human "$AE_NEXT_EPOCH") (in $(awk -v s="$AE_NEXT_SECONDS" 'BEGIN { printf "%.2f", s / 3600 }')h)"
    fi
  else
    echo "Next eligible: not scheduled"
  fi
  echo "Guards      : battery=$( [ "$AE_BATT_OK" = 1 ] && echo ok || echo blocked)(${AE_BATT_CAP:-?}% min=${AUTO_MIN_BATTERY_PERCENT}%) charging=$( [ "$AE_CHARGING_OK" = 1 ] && echo ok || echo blocked)(required=$AUTO_REQUIRE_CHARGING) wifi=$( [ "$AE_WIFI_OK" = 1 ] && echo ok || echo blocked)(required=$AUTO_ONLY_ON_WIFI,state=$AE_WIFI) quiet=$( [ "$AE_QUIET_OK" = 1 ] && echo ok || echo blocked)(state=$AE_QUIET) temp=$( [ "$AE_TEMP_OK" = 1 ] && echo ok || echo blocked)(max=${AUTO_MAX_BATTERY_TEMP_C}C) screen=$( [ "$AE_SCREEN_OK" = 1 ] && echo ok || echo blocked)(required=$AUTO_SCREEN_OFF_ONLY,state=$AE_SCREEN) lock=$( [ "$AE_LOCK_OK" = 1 ] && echo ok || echo blocked)"
  echo "Summary     : $(auto_check_summary)"
}

pkg_skipped() {
  [ -n "$SKIP_LIST" ] || return 1
  for _skip in $SKIP_LIST; do
    if [ "$1" = "$_skip" ]; then
      return 0
    fi
  done
  return 1
}

in_list() { # value "space separated list"
  case " $2 " in
    *" $1 "*) return 0 ;;
  esac
  return 1
}

cat_selected() {
  if [ -n "$ONLY_NORM" ] && ! in_list "$1" "$ONLY_NORM"; then
    return 1
  fi
  if [ -n "$SKIP_NORM" ] && in_list "$1" "$SKIP_NORM"; then
    return 1
  fi
  return 0
}

is_auto_skipped() {
  [ "$MODE" = "auto" ] || return 1
  [ -n "$AUTO_SKIP_CATEGORIES" ] || return 1
  in_list "$1" "$AUTO_SKIP_CATEGORIES"
}

cat_switch_on() {
  case "$1" in
    trash) is_on "$CLEAN_RECYCLE_BIN" ;;
    logs) is_on "$CLEAN_SYSTEM_LOGS" ;;
    external) is_on "$CLEAN_EXTERNAL_CACHES" ;;
    thumbs) is_on "$CLEAN_THUMBNAILS" ;;
    media) is_on "$CLEAN_MEDIA_CACHES" ;;
    recents) is_on "$CLEAN_RECENTS_SNAPSHOTS" ;;
    ota) is_on "$CLEAN_OTA_LEFTOVERS" ;;
    stale) is_on "$CLEAN_STALE_INSTALLS" ;;
    internal) is_on "$TRIM_INTERNAL_CACHES" ;;
    dalvik) is_on "$CLEAN_DALVIK_CACHE" ;;
    trashed) is_on "$CLEAN_MEDIASTORE_TRASH" ;;
    bugreports) is_on "$CLEAN_SHELL_BUGREPORTS" ;;
    *) return 1 ;;
  esac
}

cat_label() {
  case "$1" in
    trash) echo "Vivo trash bins" ;;
    logs)
      if [ "$LOG_RETENTION_HOURS" -gt 0 ]; then
        echo "System / vivo / MTK logs (>${LOG_RETENTION_HOURS}h)"
      else
        echo "System / vivo / MTK logs"
      fi
      ;;
    external) echo "External app caches" ;;
    thumbs) echo "Media thumbnails" ;;
    media) echo "Media transform caches" ;;
    recents) echo "Recent-task snapshots" ;;
    ota) echo "Stale OTA staging" ;;
    stale) echo "Stale install sessions" ;;
    internal) echo "Internal app caches" ;;
    dalvik) echo "Dalvik cache" ;;
    trashed) echo "MediaStore trash (>$TRASH_RETENTION_DAYS days)" ;;
    bugreports) echo "Shell bugreports (>${STALE_RETENTION_HOURS}h)" ;;
    *) echo "$1" ;;
  esac
}

normalize_bool() {
  case "$1" in
    1|true|TRUE|yes|YES|on|ON) echo 1 ;;
    0|false|FALSE|no|NO|off|OFF) echo 0 ;;
    *) return 1 ;;
  esac
}

validate_conf_value() { # key raw -> prints normalized value
  _vv_key="$1"
  _vv_val="$2"
  case "$_vv_key" in
    AUTO_ON_BOOT|AUTO_REQUIRE_CHARGING|AUTO_ONLY_ON_WIFI|AUTO_SCREEN_OFF_ONLY|AUTO_NOTIFY|AUTO_CLEAN_RECYCLE_BIN|CLEAN_RECYCLE_BIN|CLEAN_SYSTEM_LOGS|TRIM_INTERNAL_CACHES|CLEAN_EXTERNAL_CACHES|CLEAN_THUMBNAILS|CLEAN_MEDIA_CACHES|CLEAN_RECENTS_SNAPSHOTS|CLEAN_OTA_LEFTOVERS|CLEAN_STALE_INSTALLS|CLEAN_DALVIK_CACHE|CLEAN_MEDIASTORE_TRASH|CLEAN_SHELL_BUGREPORTS)
      normalize_bool "$_vv_val" || return 1
      ;;
    AUTO_MIN_INTERVAL_HOURS)
      _vv_n="$(normalize_uint "$_vv_val")" || return 1
      [ "$_vv_n" -le 876000 ] || return 1
      echo "$_vv_n"
      ;;
    AUTO_CHECK_INTERVAL_HOURS)
      _vv_n="$(normalize_uint "$_vv_val")" || return 1
      [ "$_vv_n" -le 8760 ] || return 1
      echo "$_vv_n"
      ;;
    AUTO_MIN_BATTERY_PERCENT)
      _vv_n="$(normalize_uint "$_vv_val")" || return 1
      [ "$_vv_n" -le 100 ] || return 1
      echo "$_vv_n"
      ;;
    AUTO_LOW_SPACE_MB)
      _vv_n="$(normalize_uint "$_vv_val")" || return 1
      [ "$_vv_n" -le 1048576 ] || return 1
      echo "$_vv_n"
      ;;
    AUTO_LOW_SPACE_BACKOFF_HOURS)
      _vv_n="$(normalize_uint "$_vv_val")" || return 1
      [ "$_vv_n" -le 8760 ] || return 1
      echo "$_vv_n"
      ;;
    AUTO_QUIET_START|AUTO_QUIET_END)
      _vv_n="$(normalize_uint "$_vv_val")" || return 1
      [ "$_vv_n" -le 23 ] || return 1
      echo "$_vv_n"
      ;;
    AUTO_MAX_BATTERY_TEMP_C)
      _vv_n="$(normalize_uint "$_vv_val")" || return 1
      [ "$_vv_n" -le 100 ] || return 1
      echo "$_vv_n"
      ;;
    STALE_RETENTION_HOURS)
      _vv_n="$(normalize_uint "$_vv_val")" || return 1
      [ "$_vv_n" -ge 1 ] || return 1
      [ "$_vv_n" -le 8760 ] || return 1
      echo "$_vv_n"
      ;;
    TRASH_RETENTION_DAYS)
      _vv_n="$(normalize_uint "$_vv_val")" || return 1
      [ "$_vv_n" -ge 1 ] || return 1
      [ "$_vv_n" -le 3650 ] || return 1
      echo "$_vv_n"
      ;;
    LOG_RETENTION_HOURS)
      _vv_n="$(normalize_uint "$_vv_val")" || return 1
      [ "$_vv_n" -le 8760 ] || return 1
      echo "$_vv_n"
      ;;
    HISTORY_MAX_LINES|LOG_MAX_LINES)
      _vv_n="$(normalize_uint "$_vv_val")" || return 1
      [ "$_vv_n" -ge 1 ] || return 1
      [ "$_vv_n" -le 2000 ] || return 1
      echo "$_vv_n"
      ;;
    AUTO_SKIP_CATEGORIES)
      _vv_val="$(printf '%s' "$_vv_val" | tr -d '\r' | sed 's/^[[:space:]]*//; s/[[:space:]]*$//')"
      if [ -z "$_vv_val" ]; then
        echo ""
        return 0
      fi
      [ "${#_vv_val}" -le 512 ] || return 1
      _vv_norm="$(normalize_cat_list "$_vv_val")" || return 1
      [ -n "$_vv_norm" ] || return 1
      echo "$_vv_norm"
      ;;
    EXTERNAL_CACHE_SKIP)
      _vv_val="$(printf '%s' "$_vv_val" | tr -d '\r' | sed 's/^[[:space:]]*//; s/[[:space:]]*$//')"
      [ "${#_vv_val}" -le 1024 ] || return 1
      [ -z "$(printf '%s' "$_vv_val" | tr -d 'A-Za-z0-9._, ')" ] || return 1
      echo "$_vv_val"
      ;;
    *) return 1 ;;
  esac
}

json_escape() {
  # Escape a single line for use inside a JSON string. A character loop avoids
  # awk gsub() backslash-replacement differences between toybox/busybox/gawk.
  printf '%s' "$1" | awk 'BEGIN { ORS = "" } {
    s = $0
    out = ""
    for (i = 1; i <= length(s); i++) {
      c = substr(s, i, 1)
      if (c == "\\") out = out "\\\\"
      else if (c == "\"") out = out "\\\""
      else if (c == "\t") out = out "\\t"
      else if (c == "\r") out = out "\\r"
      else out = out c
    }
    print out
  }'
}

json_str() {
  printf '"%s"' "$(json_escape "$1")"
}

json_num() {
  case "$1" in
    ''|*[!0-9]*) printf '0'; return ;;
  esac
  _jn="$(printf '%s' "$1" | sed 's/^0*//')"
  [ -n "$_jn" ] || _jn=0
  printf '%s' "$_jn"
}

json_bool() {
  if is_on "$1"; then printf 'true'; else printf 'false'; fi
}

json_media_array() {
  _jma_sep=""
  printf '['
  for _jma_m in $MEDIA_BASES; do
    printf '%s%s' "$_jma_sep" "$(json_str "$_jma_m")"
    _jma_sep=","
  done
  printf ']'
}

json_device_obj() {
  printf '"device":{"brand":%s,"manufacturer":%s,"model":%s,"codename":%s,"android":%s,"sdk":%s,"os_name":%s,"os_version":%s,"display":%s,"support":%s}' \
    "$(json_str "$VSC_DEV_BRAND")" \
    "$(json_str "$VSC_DEV_MANUFACTURER")" \
    "$(json_str "$VSC_DEV_MODEL")" \
    "$(json_str "${VSC_DEV_MODEL_BBK:-$VSC_DEV_VIVO_MODEL}")" \
    "$(json_str "$VSC_DEV_ANDROID")" \
    "$(json_str "$VSC_DEV_SDK")" \
    "$(json_str "$VSC_DEV_OS_NAME")" \
    "$(json_str "$VSC_DEV_OS_VERSION")" \
    "$(json_str "$VSC_DEV_DISPLAY")" \
    "$(json_bool "$VSC_IS_VIVO")"
}

json_catalog_obj() {
  printf '"catalog":{"total":%s,"fetched":%s,"generated":%s,"source":%s,"matched":%s,"label":%s,"id":%s,"brand":%s,"region":%s,"public":%s,"codenames":%s,"launch":%s,"chip":%s,"latest":%s,"score":%s,"ties":%s}' \
    "$(json_num "$VSC_DB_TOTAL")" \
    "$(json_str "$VSC_DB_FETCHED")" \
    "$(json_str "$VSC_DB_GENERATED")" \
    "$(json_str "$VSC_DB_SOURCE")" \
    "$(json_bool "$VSC_CAT_MATCHED")" \
    "$(json_str "$VSC_CAT_LABEL")" \
    "$(json_str "$VSC_CAT_ID")" \
    "$(json_str "$VSC_CAT_BRAND")" \
    "$(json_str "$VSC_CAT_REGION")" \
    "$(json_str "$VSC_CAT_PUBLIC")" \
    "$(json_str "$VSC_CAT_CODENAMES")" \
    "$(json_str "$VSC_CAT_LAUNCH")" \
    "$(json_str "$VSC_CAT_CHIP")" \
    "$(json_str "$VSC_CAT_LATEST")" \
    "$(json_num "$VSC_CAT_SCORE")" \
    "$(json_num "$VSC_CAT_TIES")"
}

json_storage_obj() {
  set -- $(df_stats)
  _js_total="${1:-0}"
  _js_used="${2:-0}"
  _js_free="${3:-0}"
  _js_pct="${4:-0}"
  printf '"storage":{"media":%s,"total_kb":%s,"used_kb":%s,"free_kb":%s,"used_percent":%s,"free_human":%s}' \
    "$(json_media_array)" \
    "$(json_num "$_js_total")" \
    "$(json_num "$_js_used")" \
    "$(json_num "$_js_free")" \
    "$(json_num "$_js_pct")" \
    "$(json_str "$(human_kb "$_js_free")")"
}

json_config_values() {
  printf '{"AUTO_ON_BOOT":%s,"AUTO_MIN_INTERVAL_HOURS":%s,"AUTO_CHECK_INTERVAL_HOURS":%s,"AUTO_MIN_BATTERY_PERCENT":%s,"AUTO_LOW_SPACE_MB":%s,"AUTO_LOW_SPACE_BACKOFF_HOURS":%s,"AUTO_REQUIRE_CHARGING":%s,"AUTO_ONLY_ON_WIFI":%s,"AUTO_QUIET_START":%s,"AUTO_QUIET_END":%s,"AUTO_MAX_BATTERY_TEMP_C":%s,"AUTO_SCREEN_OFF_ONLY":%s,"AUTO_NOTIFY":%s,"AUTO_CLEAN_RECYCLE_BIN":%s,"AUTO_SKIP_CATEGORIES":%s,"CLEAN_RECYCLE_BIN":%s,"CLEAN_SYSTEM_LOGS":%s,"TRIM_INTERNAL_CACHES":%s,"CLEAN_EXTERNAL_CACHES":%s,"CLEAN_THUMBNAILS":%s,"CLEAN_MEDIA_CACHES":%s,"CLEAN_RECENTS_SNAPSHOTS":%s,"CLEAN_OTA_LEFTOVERS":%s,"CLEAN_STALE_INSTALLS":%s,"CLEAN_DALVIK_CACHE":%s,"CLEAN_MEDIASTORE_TRASH":%s,"CLEAN_SHELL_BUGREPORTS":%s,"STALE_RETENTION_HOURS":%s,"TRASH_RETENTION_DAYS":%s,"LOG_RETENTION_HOURS":%s,"HISTORY_MAX_LINES":%s,"LOG_MAX_LINES":%s,"EXTERNAL_CACHE_SKIP":%s}' \
    "$(json_num "$AUTO_ON_BOOT")" \
    "$(json_num "$AUTO_MIN_INTERVAL_HOURS")" \
    "$(json_num "$AUTO_CHECK_INTERVAL_HOURS")" \
    "$(json_num "$AUTO_MIN_BATTERY_PERCENT")" \
    "$(json_num "$AUTO_LOW_SPACE_MB")" \
    "$(json_num "$AUTO_LOW_SPACE_BACKOFF_HOURS")" \
    "$(json_num "$AUTO_REQUIRE_CHARGING")" \
    "$(json_num "$AUTO_ONLY_ON_WIFI")" \
    "$(json_num "$AUTO_QUIET_START")" \
    "$(json_num "$AUTO_QUIET_END")" \
    "$(json_num "$AUTO_MAX_BATTERY_TEMP_C")" \
    "$(json_num "$AUTO_SCREEN_OFF_ONLY")" \
    "$(json_num "$AUTO_NOTIFY")" \
    "$(json_num "$AUTO_CLEAN_RECYCLE_BIN")" \
    "$(json_str "$AUTO_SKIP_CATEGORIES")" \
    "$(json_num "$CLEAN_RECYCLE_BIN")" \
    "$(json_num "$CLEAN_SYSTEM_LOGS")" \
    "$(json_num "$TRIM_INTERNAL_CACHES")" \
    "$(json_num "$CLEAN_EXTERNAL_CACHES")" \
    "$(json_num "$CLEAN_THUMBNAILS")" \
    "$(json_num "$CLEAN_MEDIA_CACHES")" \
    "$(json_num "$CLEAN_RECENTS_SNAPSHOTS")" \
    "$(json_num "$CLEAN_OTA_LEFTOVERS")" \
    "$(json_num "$CLEAN_STALE_INSTALLS")" \
    "$(json_num "$CLEAN_DALVIK_CACHE")" \
    "$(json_num "$CLEAN_MEDIASTORE_TRASH")" \
    "$(json_num "$CLEAN_SHELL_BUGREPORTS")" \
    "$(json_num "$STALE_RETENTION_HOURS")" \
    "$(json_num "$TRASH_RETENTION_DAYS")" \
    "$(json_num "$LOG_RETENTION_HOURS")" \
    "$(json_num "$HISTORY_MAX_LINES")" \
    "$(json_num "$LOG_MAX_LINES")" \
    "$(json_str "$EXTERNAL_CACHE_SKIP")"
}

json_config_obj() {
  printf '"config":%s' "$(json_config_values)"
}

# --- config CLI modes ------------------------------------------------------

print_config_lines() {
  printf 'AUTO_ON_BOOT=%s\n' "$AUTO_ON_BOOT"
  printf 'AUTO_MIN_INTERVAL_HOURS=%s\n' "$AUTO_MIN_INTERVAL_HOURS"
  printf 'AUTO_CHECK_INTERVAL_HOURS=%s\n' "$AUTO_CHECK_INTERVAL_HOURS"
  printf 'AUTO_MIN_BATTERY_PERCENT=%s\n' "$AUTO_MIN_BATTERY_PERCENT"
  printf 'AUTO_LOW_SPACE_MB=%s\n' "$AUTO_LOW_SPACE_MB"
  printf 'AUTO_LOW_SPACE_BACKOFF_HOURS=%s\n' "$AUTO_LOW_SPACE_BACKOFF_HOURS"
  printf 'AUTO_REQUIRE_CHARGING=%s\n' "$AUTO_REQUIRE_CHARGING"
  printf 'AUTO_ONLY_ON_WIFI=%s\n' "$AUTO_ONLY_ON_WIFI"
  printf 'AUTO_QUIET_START=%s\n' "$AUTO_QUIET_START"
  printf 'AUTO_QUIET_END=%s\n' "$AUTO_QUIET_END"
  printf 'AUTO_MAX_BATTERY_TEMP_C=%s\n' "$AUTO_MAX_BATTERY_TEMP_C"
  printf 'AUTO_SCREEN_OFF_ONLY=%s\n' "$AUTO_SCREEN_OFF_ONLY"
  printf 'AUTO_NOTIFY=%s\n' "$AUTO_NOTIFY"
  printf 'AUTO_CLEAN_RECYCLE_BIN=%s\n' "$AUTO_CLEAN_RECYCLE_BIN"
  printf 'AUTO_SKIP_CATEGORIES=%s\n' "$AUTO_SKIP_CATEGORIES"
  printf 'CLEAN_RECYCLE_BIN=%s\n' "$CLEAN_RECYCLE_BIN"
  printf 'CLEAN_SYSTEM_LOGS=%s\n' "$CLEAN_SYSTEM_LOGS"
  printf 'TRIM_INTERNAL_CACHES=%s\n' "$TRIM_INTERNAL_CACHES"
  printf 'CLEAN_EXTERNAL_CACHES=%s\n' "$CLEAN_EXTERNAL_CACHES"
  printf 'CLEAN_THUMBNAILS=%s\n' "$CLEAN_THUMBNAILS"
  printf 'CLEAN_MEDIA_CACHES=%s\n' "$CLEAN_MEDIA_CACHES"
  printf 'CLEAN_RECENTS_SNAPSHOTS=%s\n' "$CLEAN_RECENTS_SNAPSHOTS"
  printf 'CLEAN_OTA_LEFTOVERS=%s\n' "$CLEAN_OTA_LEFTOVERS"
  printf 'CLEAN_STALE_INSTALLS=%s\n' "$CLEAN_STALE_INSTALLS"
  printf 'CLEAN_DALVIK_CACHE=%s\n' "$CLEAN_DALVIK_CACHE"
  printf 'CLEAN_MEDIASTORE_TRASH=%s\n' "$CLEAN_MEDIASTORE_TRASH"
  printf 'CLEAN_SHELL_BUGREPORTS=%s\n' "$CLEAN_SHELL_BUGREPORTS"
  printf 'STALE_RETENTION_HOURS=%s\n' "$STALE_RETENTION_HOURS"
  printf 'TRASH_RETENTION_DAYS=%s\n' "$TRASH_RETENTION_DAYS"
  printf 'LOG_RETENTION_HOURS=%s\n' "$LOG_RETENTION_HOURS"
  printf 'HISTORY_MAX_LINES=%s\n' "$HISTORY_MAX_LINES"
  printf 'LOG_MAX_LINES=%s\n' "$LOG_MAX_LINES"
  printf 'EXTERNAL_CACHE_SKIP=%s\n' "$EXTERNAL_CACHE_SKIP"
}

if [ "$DO_GET_CONFIG" = 1 ]; then
  if [ "$JSON_OUT" = 1 ]; then
    printf '{"ok":true,"version":%s,"path":%s,' "$(json_str "$VERSION")" "$(json_str "$CONF")"
    json_config_obj
    printf '}\n'
    exit 0
  fi
  print_config_lines
  exit 0
fi

if [ "$DO_EXPORT_CONFIG" = 1 ]; then
  if [ "$JSON_OUT" = 1 ]; then
    printf '{"ok":true,"version":%s,"format":"vivo-storage-cleaner-conf","path":%s,' \
      "$(json_str "$VERSION")" "$(json_str "$CONF")"
    json_config_obj
    printf '}\n'
  else
    echo "# Vivo Storage Cleaner config backup (v$VERSION)"
    echo "# Import with: clean.sh --import-config <file>"
    print_config_lines
  fi
  exit 0
fi

if [ "$DO_RESET_CONFIG" = 1 ]; then
  if [ ! -f "$DEFAULT_CONF" ]; then
    echo "! default.conf is missing; reinstall the Vivo Storage Cleaner module." >&2
    exit 1
  fi
  mkdir -p "$CONF_DIR" 2>/dev/null
  if cp "$DEFAULT_CONF" "$CONF" 2>/dev/null; then
    chmod 600 "$CONF" 2>/dev/null
    chown 0:0 "$CONF" 2>/dev/null
    echo "[OK] Config reset to defaults: $CONF"
    exit 0
  fi
  echo "! Failed to reset config: $CONF" >&2
  exit 1
fi

if [ "$DO_SET_CONFIG" = 1 ] || [ "$DO_IMPORT_CONFIG" = 1 ]; then
  RAW_PAIRS=""
  _import_tmp=""
  if [ "$DO_IMPORT_CONFIG" = 1 ]; then
    case "$IMPORT_PATH" in
      '')
        echo "! Option --import-config needs a file path or -" >&2
        exit 2
        ;;
      -)
        mkdir -p "$CONF_DIR" 2>/dev/null
        _import_tmp="$CONF_DIR/.vsc_import.$$"
        rm -f "$_import_tmp" 2>/dev/null
        if ! cat > "$_import_tmp"; then
          rm -f "$_import_tmp" 2>/dev/null
          echo "! Failed to read config data from standard input" >&2
          exit 1
        fi
        _imp_src="$_import_tmp"
        ;;
      *)
        if [ ! -f "$IMPORT_PATH" ] || [ ! -r "$IMPORT_PATH" ]; then
          echo "! Unable to read import file: $IMPORT_PATH" >&2
          exit 1
        fi
        _imp_src="$IMPORT_PATH"
        ;;
    esac
    while IFS= read -r _iline || [ -n "$_iline" ]; do
      _iline="$(printf '%s' "$_iline" | tr -d '\r')"
      _tline="$(printf '%s' "$_iline" | sed 's/^[[:space:]]*//; s/[[:space:]]*$//')"
      [ -n "$_tline" ] || continue
      case "$_tline" in \#*) continue ;; esac
      case "$_tline" in
        *=*) ;;
        *)
          [ -n "$_import_tmp" ] && rm -f "$_import_tmp" 2>/dev/null
          echo "! Invalid config line: $_tline" >&2
          exit 2
          ;;
      esac
      _ik="${_tline%%=*}"
      _iv="${_tline#*=}"
      _ik="$(printf '%s' "$_ik" | sed 's/^[[:space:]]*//; s/[[:space:]]*$//')"
      _iv="$(printf '%s' "$_iv" | sed 's/^[[:space:]]*//; s/[[:space:]]*$//')"
      if [ -z "$_ik" ]; then
        [ -n "$_import_tmp" ] && rm -f "$_import_tmp" 2>/dev/null
        echo "! Invalid config line: $_tline" >&2
        exit 2
      fi
      RAW_PAIRS="${RAW_PAIRS}${_ik}=${_iv}
"
    done < "$_imp_src"
    [ -n "$_import_tmp" ] && rm -f "$_import_tmp" 2>/dev/null
    if [ -z "$RAW_PAIRS" ]; then
      echo "! Import contains no configuration keys: $IMPORT_PATH" >&2
      exit 2
    fi
  else
    RAW_PAIRS="$SET_PAIRS"
  fi

  SET_NORM_PAIRS=""
  SET_COUNT=0
  _old_ifs="$IFS"
  _nl='
'
  IFS="$_nl"
  for _pair in $RAW_PAIRS; do
    [ -n "$_pair" ] || continue
    case "$_pair" in
      *=*) ;;
      *)
        IFS="$_old_ifs"
        echo "! Invalid --set-config value (expected KEY=VALUE): $_pair" >&2
        exit 2
        ;;
    esac
    _ck="${_pair%%=*}"
    _cv="${_pair#*=}"
    case "$_ck" in
      AUTO_ON_BOOT|AUTO_MIN_INTERVAL_HOURS|AUTO_CHECK_INTERVAL_HOURS|AUTO_MIN_BATTERY_PERCENT|AUTO_LOW_SPACE_MB|AUTO_LOW_SPACE_BACKOFF_HOURS|AUTO_REQUIRE_CHARGING|AUTO_ONLY_ON_WIFI|AUTO_QUIET_START|AUTO_QUIET_END|AUTO_MAX_BATTERY_TEMP_C|AUTO_SCREEN_OFF_ONLY|AUTO_NOTIFY|AUTO_CLEAN_RECYCLE_BIN|AUTO_SKIP_CATEGORIES|CLEAN_RECYCLE_BIN|CLEAN_SYSTEM_LOGS|TRIM_INTERNAL_CACHES|CLEAN_EXTERNAL_CACHES|CLEAN_THUMBNAILS|CLEAN_MEDIA_CACHES|CLEAN_RECENTS_SNAPSHOTS|CLEAN_OTA_LEFTOVERS|CLEAN_STALE_INSTALLS|CLEAN_DALVIK_CACHE|CLEAN_MEDIASTORE_TRASH|CLEAN_SHELL_BUGREPORTS|STALE_RETENTION_HOURS|TRASH_RETENTION_DAYS|LOG_RETENTION_HOURS|HISTORY_MAX_LINES|LOG_MAX_LINES|EXTERNAL_CACHE_SKIP)
        ;;
      *)
        IFS="$_old_ifs"
        echo "! Unknown config key: $_ck" >&2
        exit 2
        ;;
    esac
    if ! _cn="$(validate_conf_value "$_ck" "$_cv")"; then
      IFS="$_old_ifs"
      echo "! Invalid value for $_ck: $_cv" >&2
      exit 2
    fi
    SET_NORM_PAIRS="${SET_NORM_PAIRS}${_ck}=${_cn}
"
    SET_COUNT=$((SET_COUNT + 1))
  done
  IFS="$_old_ifs"

  mkdir -p "$CONF_DIR" 2>/dev/null
  _pairs_file="$CONF_DIR/.vsc_pairs.$$"
  _tmp_conf="$CONF_DIR/.vsc_conf.$$"
  _tmp_new="$_tmp_conf.new"
  rm -f "$_pairs_file" "$_tmp_conf" "$_tmp_new" 2>/dev/null

  if [ -f "$CONF" ]; then
    cp "$CONF" "$_tmp_conf" 2>/dev/null || { echo "! Unable to read config: $CONF" >&2; exit 1; }
  elif [ -f "$DEFAULT_CONF" ]; then
    cp "$DEFAULT_CONF" "$_tmp_conf" 2>/dev/null || { echo "! Unable to create config: $CONF" >&2; exit 1; }
  else
    : > "$_tmp_conf" || { echo "! Unable to create config: $CONF" >&2; exit 1; }
  fi

  if ! printf '%s' "$SET_NORM_PAIRS" > "$_pairs_file"; then
    rm -f "$_pairs_file" "$_tmp_conf" "$_tmp_new" 2>/dev/null
    echo "! Failed to write temporary config data." >&2
    exit 1
  fi

  if ! awk -v pairs_file="$_pairs_file" '
    BEGIN {
      n = 0
      while ((getline line < pairs_file) > 0) {
        idx = index(line, "=")
        if (idx > 1) {
          k = substr(line, 1, idx - 1)
          want[k] = substr(line, idx + 1)
          order[++n] = k
        }
      }
      close(pairs_file)
    }
    {
      raw = $0
      t = raw
      sub(/^[ \t]+/, "", t)
      sub(/[ \t\r]+$/, "", t)
      if (t == "" || substr(t, 1, 1) == "#") { print raw; next }
      eq = index(raw, "=")
      if (eq == 0) { print raw; next }
      key = substr(raw, 1, eq - 1)
      gsub(/^[ \t]+/, "", key)
      gsub(/[ \t\r]+$/, "", key)
      if (key in want) {
        if (!(key in done)) { print key "=" want[key]; done[key] = 1 }
        next
      }
      print raw
    }
    END {
      for (i = 1; i <= n; i++) {
        k = order[i]
        if (!(k in done)) { print k "=" want[k]; done[k] = 1 }
      }
    }
  ' "$_tmp_conf" > "$_tmp_new"; then
    rm -f "$_pairs_file" "$_tmp_conf" "$_tmp_new" 2>/dev/null
    echo "! Failed to update config: $CONF" >&2
    exit 1
  fi

  chmod 600 "$_tmp_new" 2>/dev/null
  chown 0:0 "$_tmp_new" 2>/dev/null
  if ! mv -f "$_tmp_new" "$CONF"; then
    rm -f "$_pairs_file" "$_tmp_conf" "$_tmp_new" 2>/dev/null
    echo "! Failed to save config: $CONF" >&2
    exit 1
  fi
  rm -f "$_pairs_file" "$_tmp_conf" 2>/dev/null

  if [ "$DO_IMPORT_CONFIG" = 1 ]; then
    if [ "$JSON_OUT" = 1 ]; then
      printf '{"ok":true,"version":%s,"path":%s,"imported":%s}\n' \
        "$(json_str "$VERSION")" "$(json_str "$CONF")" "$(json_num "$SET_COUNT")"
    else
      echo "[OK] Config imported: $CONF"
      echo "  $SET_COUNT option(s) applied"
    fi
    exit 0
  fi

  echo "[OK] Config updated: $CONF"
  while IFS= read -r _line; do
    [ -n "$_line" ] && printf '  %s\n' "$_line"
  done <<EOF
$SET_NORM_PAIRS
EOF
  exit 0
fi

# --- paths -----------------------------------------------------------------

# Media/user storage directories (primary user 0, app clone 999, work profiles, ...)
MEDIA_BASES=""
for _md in "$ROOT/data/media"/*; do
  [ -d "$_md" ] || continue
  case "${_md##*/}" in
    ''|*[!0-9]*) continue ;;
  esac
  MEDIA_BASES="${MEDIA_BASES}${MEDIA_BASES:+ }$_md"
done
if [ -z "$MEDIA_BASES" ]; then
  if [ -d "$ROOT/data/media/0" ]; then
    MEDIA_BASES="$ROOT/data/media/0"
  elif [ -z "$ROOT" ] && [ -d "/storage/emulated/0" ]; then
    MEDIA_BASES="/storage/emulated/0"
  fi
fi

TRASH_DIRS=""
CACHE_BASES=""
for _md in $MEDIA_BASES; do
  TRASH_DIRS="$TRASH_DIRS${TRASH_DIRS:+ }$_md/.vivoFileRecycleBin $_md/Recycle"
  CACHE_BASES="$CACHE_BASES${CACHE_BASES:+ }$_md/Android/data $_md/Android/media"
done

LOG_DIRS="$ROOT/data/log_temp $ROOT/data/logData $ROOT/data/aee_exp $ROOT/data/vlog $ROOT/data/anr $ROOT/data/system/dropbox $ROOT/data/log $ROOT/data/log_wifi_temp $ROOT/data/logIface $ROOT/data/logsystem_tmp $ROOT/data/bbklog $ROOT/data/syslog $ROOT/data/vivodump $ROOT/data/lcm_dump $ROOT/data/debuglogger $ROOT/data/core $ROOT/data/ramdump $ROOT/data/mtklog $ROOT/data/mobilelog $ROOT/data/boottime $ROOT/data/sflog"
TOMBSTONE_DIR="$ROOT/data/tombstones"
OTA_DIRS="$ROOT/data/ota_package $ROOT/data/ota"
STALE_DIRS="$ROOT/data/incremental $ROOT/data/app-staging"
DALVIK_DIR="$ROOT/data/dalvik-cache"
BUGREPORT_DIRS="$ROOT/data/user_de/0/com.android.shell/files/bugreports $ROOT/data/user/0/com.android.shell/files/bugreports"

RECENTS_DIRS=""
for _sc in "$ROOT/data/system_ce"/*; do
  [ -d "$_sc" ] || continue
  for _sub in snapshots activity_snapshots; do
    if [ -d "$_sc/$_sub" ]; then
      RECENTS_DIRS="${RECENTS_DIRS}${RECENTS_DIRS:+ }$_sc/$_sub"
    fi
  done
done

# --- largest external cache packages (read-only) ---------------------------

if [ "$DO_TOP_CACHES" = 1 ]; then
  _tc_raw=""
  for _base in $CACHE_BASES; do
    [ -d "$_base" ] || continue
    for _pkg_dir in "$_base"/*; do
      [ -d "$_pkg_dir" ] || continue
      [ -L "$_pkg_dir" ] && continue
      _pkg="${_pkg_dir##*/}"
      case "$_pkg" in ''|*[!A-Za-z0-9._-]*) continue ;; esac
      _cd="$_pkg_dir/cache"
      [ -d "$_cd" ] || continue
      [ -L "$_cd" ] && continue
      _k="$(path_kb "$_cd")"
      [ "$_k" -gt 0 ] || continue
      if pkg_skipped "$_pkg"; then _sk=1; else _sk=0; fi
      _tc_raw="${_tc_raw}${_pkg} ${_k} ${_sk}
"
    done
  done
  _tc_sorted="$(printf '%s' "$_tc_raw" | awk '
    NF >= 3 { kb[$1] += $2; if ($3 == 1) sk[$1] = 1 }
    END { for (p in kb) print kb[p], p, (sk[p] == 1 ? 1 : 0) }
  ' | sort -rn)"
  _tc_count=0
  _tc_total=0
  _tc_clearable=0
  while read -r _tc_kb _tc_pkg _tc_skip; do
    [ -n "$_tc_pkg" ] || continue
    _tc_count=$((_tc_count + 1))
    _tc_total=$((_tc_total + _tc_kb))
    if [ "$_tc_skip" != "1" ]; then
      _tc_clearable=$((_tc_clearable + _tc_kb))
    fi
  done <<EOF
$_tc_sorted
EOF

  if [ "$JSON_OUT" = 1 ]; then
    printf '{"ok":true,"version":%s,"limit":%s,"package_count":%s,"total_kb":%s,"clearable_kb":%s,"packages":[' \
      "$(json_str "$VERSION")" "$(json_num "$TOP_N")" "$(json_num "$_tc_count")" \
      "$(json_num "$_tc_total")" "$(json_num "$_tc_clearable")"
    _tc_idx=0
    _tc_sep=""
    while read -r _tc_kb _tc_pkg _tc_skip; do
      [ -n "$_tc_pkg" ] || continue
      [ "$_tc_idx" -lt "$TOP_N" ] || break
      if [ "$_tc_skip" = "1" ]; then _tc_skipped=true; else _tc_skipped=false; fi
      printf '%s{"package":%s,"cache_kb":%s,"cache_human":%s,"skipped":%s}' \
        "$_tc_sep" "$(json_str "$_tc_pkg")" "$(json_num "$_tc_kb")" \
        "$(json_str "$(human_kb "$_tc_kb")")" "$_tc_skipped"
      _tc_sep=","
      _tc_idx=$((_tc_idx + 1))
    done <<EOF
$_tc_sorted
EOF
    printf ']}\n'
  else
    echo "=== Largest external app caches (top $TOP_N) ==="
    if [ "$_tc_count" -eq 0 ]; then
      echo "(no external app caches found)"
    else
      _tc_idx=0
      while read -r _tc_kb _tc_pkg _tc_skip; do
        [ -n "$_tc_pkg" ] || continue
        [ "$_tc_idx" -lt "$TOP_N" ] || break
        _tc_tag=""
        [ "$_tc_skip" = "1" ] && _tc_tag=" [skipped]"
        printf '%s  %s%s\n' "$_tc_pkg" "$(human_kb "$_tc_kb")" "$_tc_tag"
        _tc_idx=$((_tc_idx + 1))
      done <<EOF
$_tc_sorted
EOF
    fi
    echo "Packages with cache: $_tc_count · total $(human_kb "$_tc_total") · clearable $(human_kb "$_tc_clearable")"
  fi
  exit 0
fi

# --- stats / clear-history modes (read-only / history maintenance) ---------

if [ "$DO_STATS" = 1 ]; then
  STATS_INPUT=""
  if [ -f "$HISTORY" ]; then
    STATS_INPUT="$(tail -n "$STATS_N" "$HISTORY" 2>/dev/null || true)"
  fi
  STATS_RAW="$(printf '%s\n' "$STATS_INPUT" | awk -F'|' '
    function to_kb(v,   n) {
      n = v + 0
      if (v ~ /GB/) return n * 1048576
      if (v ~ /MB/) return n * 1024
      if (v ~ /KB/) return n
      if (v ~ /B/) return n / 1024
      return n
    }
    $0 == "" { next }
    {
      runs++
      if (first == "") first = $1
      last = $1
      for (i = 3; i <= NF; i++) {
        eq = index($i, "=")
        if (eq == 0) continue
        k = substr($i, 1, eq - 1)
        v = substr($i, eq + 1)
        kb = to_kb(v)
        if (k == "cleaned") { total += kb; if (kb > max) max = kb }
        else if (k == "trash") trash += kb
        else if (k == "logs") logs += kb
        else if (k == "ext_cache") ext += kb
        else if (k == "thumbs") thumbs += kb
        else if (k == "media_cache") media += kb
        else if (k == "recents") recents += kb
        else if (k == "ota") ota += kb
        else if (k == "stale_installs") stale += kb
        else if (k == "internal") internal += kb
        else if (k == "dalvik") dalvik += kb
        else if (k == "trashed") trashed += kb
        else if (k == "bugreports") bugreports += kb
      }
    }
    END {
      printf "runs=%d\n", runs
      printf "total_kb=%d\n", int(total + 0.5)
      printf "max_kb=%d\n", int(max + 0.5)
      printf "first_run=%s\n", (runs ? first : "")
      printf "last_run=%s\n", (runs ? last : "")
      printf "trash_kb=%d\n", int(trash + 0.5)
      printf "logs_kb=%d\n", int(logs + 0.5)
      printf "external_kb=%d\n", int(ext + 0.5)
      printf "thumbs_kb=%d\n", int(thumbs + 0.5)
      printf "media_kb=%d\n", int(media + 0.5)
      printf "recents_kb=%d\n", int(recents + 0.5)
      printf "ota_kb=%d\n", int(ota + 0.5)
      printf "stale_kb=%d\n", int(stale + 0.5)
      printf "internal_kb=%d\n", int(internal + 0.5)
      printf "dalvik_kb=%d\n", int(dalvik + 0.5)
      printf "trashed_kb=%d\n", int(trashed + 0.5)
      printf "bugreports_kb=%d\n", int(bugreports + 0.5)
    }
  ')"
  S_RUNS=0; S_TOTAL=0; S_MAX=0; S_FIRST=""; S_LAST=""
  S_TRASH=0; S_LOGS=0; S_EXTERNAL=0; S_THUMBS=0; S_MEDIA=0; S_RECENTS=0
  S_OTA=0; S_STALE=0; S_INTERNAL=0; S_DALVIK=0; S_TRASHED=0; S_BUGREPORTS=0
  while IFS='=' read -r _sk _sv; do
    case "$_sk" in
      runs) S_RUNS="$_sv" ;;
      total_kb) S_TOTAL="$_sv" ;;
      max_kb) S_MAX="$_sv" ;;
      first_run) S_FIRST="$_sv" ;;
      last_run) S_LAST="$_sv" ;;
      trash_kb) S_TRASH="$_sv" ;;
      logs_kb) S_LOGS="$_sv" ;;
      external_kb) S_EXTERNAL="$_sv" ;;
      thumbs_kb) S_THUMBS="$_sv" ;;
      media_kb) S_MEDIA="$_sv" ;;
      recents_kb) S_RECENTS="$_sv" ;;
      ota_kb) S_OTA="$_sv" ;;
      stale_kb) S_STALE="$_sv" ;;
      internal_kb) S_INTERNAL="$_sv" ;;
      dalvik_kb) S_DALVIK="$_sv" ;;
      trashed_kb) S_TRASHED="$_sv" ;;
      bugreports_kb) S_BUGREPORTS="$_sv" ;;
    esac
  done <<EOF
$STATS_RAW
EOF
  case "$S_RUNS" in ''|*[!0-9]*) S_RUNS=0 ;; esac
  S_AVG=0
  [ "$S_RUNS" -gt 0 ] && S_AVG=$((S_TOTAL / S_RUNS))
  if [ "$JSON_OUT" = 1 ]; then
    printf '{"ok":true,"version":%s,"path":%s,"limit":%s,"runs":%s,"total_kb":%s,"avg_kb":%s,"max_kb":%s,"first_run":%s,"last_run":%s,"by_category":{"trash":%s,"logs":%s,"external":%s,"thumbs":%s,"media":%s,"recents":%s,"ota":%s,"stale":%s,"internal":%s,"dalvik":%s,"trashed":%s,"bugreports":%s}}\n' \
      "$(json_str "$VERSION")" "$(json_str "$HISTORY")" "$(json_num "$STATS_N")" \
      "$(json_num "$S_RUNS")" "$(json_num "$S_TOTAL")" "$(json_num "$S_AVG")" "$(json_num "$S_MAX")" \
      "$(json_str "$S_FIRST")" "$(json_str "$S_LAST")" \
      "$(json_num "$S_TRASH")" "$(json_num "$S_LOGS")" "$(json_num "$S_EXTERNAL")" \
      "$(json_num "$S_THUMBS")" "$(json_num "$S_MEDIA")" "$(json_num "$S_RECENTS")" \
      "$(json_num "$S_OTA")" "$(json_num "$S_STALE")" "$(json_num "$S_INTERNAL")" \
      "$(json_num "$S_DALVIK")" "$(json_num "$S_TRASHED")" "$(json_num "$S_BUGREPORTS")"
  else
    echo "=== Cleanup statistics (last $STATS_N runs) ==="
    echo "Runs        : $S_RUNS"
    if [ "$S_RUNS" -gt 0 ]; then
      echo "Total freed : $(human_kb "$S_TOTAL")"
      echo "Average     : $(human_kb "$S_AVG")"
      echo "Best run    : $(human_kb "$S_MAX")"
      echo "First run   : $(printf '%s' "$S_FIRST" | tr 'T' ' ')"
      echo "Last run    : $(printf '%s' "$S_LAST" | tr 'T' ' ')"
      echo "By category : trash=$(human_kb "$S_TRASH") logs=$(human_kb "$S_LOGS") external=$(human_kb "$S_EXTERNAL") thumbs=$(human_kb "$S_THUMBS") media=$(human_kb "$S_MEDIA") recents=$(human_kb "$S_RECENTS") ota=$(human_kb "$S_OTA") stale=$(human_kb "$S_STALE") internal=$(human_kb "$S_INTERNAL") dalvik=$(human_kb "$S_DALVIK") trashed=$(human_kb "$S_TRASHED") bugreports=$(human_kb "$S_BUGREPORTS")"
    else
      echo "(no history yet)"
    fi
  fi
  exit 0
fi

if [ "$DO_CLEAR_HISTORY" = 1 ]; then
  HIST_EXISTED=false
  if [ -f "$HISTORY" ]; then
    HIST_EXISTED=true
    if ! rm -f "$HISTORY" 2>/dev/null; then
      echo "! Failed to clear cleanup history: $HISTORY" >&2
      exit 1
    fi
  fi
  if [ "$JSON_OUT" = 1 ]; then
    printf '{"ok":true,"version":%s,"path":%s,"cleared":true,"existed":%s}\n' \
      "$(json_str "$VERSION")" "$(json_str "$HISTORY")" "$HIST_EXISTED"
  else
    echo "[OK] Cleanup history cleared: $HISTORY"
  fi
  exit 0
fi

# --- info / status / history / log modes -----------------------------------

if [ "$DO_INFO" = 1 ]; then
  if [ "$JSON_OUT" = 1 ]; then
    printf '{"ok":true,"version":%s,' "$(json_str "$VERSION")"
    json_device_obj
    printf ','
    json_catalog_obj
    printf ','
    json_storage_obj
    printf ',"config_path":%s,"firmware":%s,"device_summary":%s}\n' \
      "$(json_str "$CONF")" "$(json_str "$(vsc_firmware_summary)")" "$(json_str "$(vsc_device_summary)")"
  else
    vsc_print_info
    echo "Storage     : ${MEDIA_BASES:-none} (free $(human_kb "$(free_kb)"))"
    echo "Config      : $CONF"
  fi
  exit 0
fi

print_status_report() {
  LAST="$(cat "$STAMP" 2>/dev/null)"
  case "$LAST" in ''|*[!0-9]*) LAST=0 ;; esac
  if [ "$LAST" -gt 0 ]; then
    LAST_HUMAN="$(date -d "@$LAST" '+%F %T' 2>/dev/null || echo "$LAST")"
    LAST_NEVER=false
  else
    LAST_HUMAN="never"
    LAST_NEVER=true
  fi
  LOW_LAST="$(low_space_last_epoch)"
  if [ "$LOW_LAST" -gt 0 ]; then
    LOW_LAST_HUMAN="$(epoch_human "$LOW_LAST")"
    LOW_LAST_NEVER=false
  else
    LOW_LAST_HUMAN="never"
    LOW_LAST_NEVER=true
  fi
  if [ "$JSON_OUT" = 1 ]; then
    if [ -f "$LOG_FILE" ]; then
      LOG_SIZE="$(wc -c < "$LOG_FILE" 2>/dev/null | tr -d ' ')"
      case "$LOG_SIZE" in ''|*[!0-9]*) LOG_SIZE=0 ;; esac
      LOG_EXISTS=true
    else
      LOG_SIZE=0
      LOG_EXISTS=false
    fi
    HIST_COUNT=0
    if [ -f "$HISTORY" ]; then
      HIST_COUNT="$(wc -l < "$HISTORY" 2>/dev/null | tr -d ' ')"
      case "$HIST_COUNT" in ''|*[!0-9]*) HIST_COUNT=0 ;; esac
    fi
    CAP="$(battery_capacity 2>/dev/null)" || CAP=""
    _BT_RAW="$(battery_temp_tenths 2>/dev/null)" || _BT_RAW=""
    printf '{"ok":true,"version":%s,"mode":%s,' "$(json_str "$VERSION")" "$(json_str "$MODE")"
    json_device_obj
    printf ','
    json_catalog_obj
    printf ',"device_summary":%s,"firmware":%s,' "$(json_str "$(vsc_device_summary)")" "$(json_str "$(vsc_firmware_summary)")"
    json_storage_obj
    printf ','
    json_config_obj
    printf ',"last_run":{"epoch":%s,"human":%s,"never":%s},' "$(json_num "$LAST")" "$(json_str "$LAST_HUMAN")" "$LAST_NEVER"
    printf '"low_space_last_run":{"epoch":%s,"human":%s,"never":%s},' "$(json_num "$LOW_LAST")" "$(json_str "$LOW_LAST_HUMAN")" "$LOW_LAST_NEVER"
    printf '"log":{"path":%s,"exists":%s,"size_bytes":%s},' "$(json_str "$LOG_FILE")" "$LOG_EXISTS" "$(json_num "$LOG_SIZE")"
    printf '"history":{"path":%s,"count":%s},' "$(json_str "$HISTORY")" "$(json_num "$HIST_COUNT")"
    if [ -n "$CAP" ]; then
      printf '"battery_percent":%s,' "$(json_num "$CAP")"
    else
      printf '"battery_percent":null,'
    fi
    if [ -n "$_BT_RAW" ]; then
      printf '"battery_temp_c":%s,' "$(format_temp_c "$_BT_RAW")"
    else
      printf '"battery_temp_c":null,'
    fi
    printf '"config_path":%s,"module_dir":%s}\n' "$(json_str "$CONF")" "$(json_str "$SELF_DIR")"
  else
    echo "=== Vivo Storage Cleaner v$VERSION - status ==="
    echo "Device      : $(vsc_device_summary) [$(vsc_device_ids)]"
    echo "Firmware    : $(vsc_firmware_summary)"
    echo "Storage     : ${MEDIA_BASES:-none} (free $(human_kb "$(free_kb)"))"
    echo "Config      : $CONF"
    echo "Switches    : auto_boot=$AUTO_ON_BOOT interval=${AUTO_MIN_INTERVAL_HOURS}h check=${AUTO_CHECK_INTERVAL_HOURS}h battery>=${AUTO_MIN_BATTERY_PERCENT}% auto_trash=$AUTO_CLEAN_RECYCLE_BIN"
    echo "              trash=$CLEAN_RECYCLE_BIN logs=$CLEAN_SYSTEM_LOGS internal=$TRIM_INTERNAL_CACHES external=$CLEAN_EXTERNAL_CACHES"
    echo "              thumbs=$CLEAN_THUMBNAILS media=$CLEAN_MEDIA_CACHES recents=$CLEAN_RECENTS_SNAPSHOTS ota=$CLEAN_OTA_LEFTOVERS"
    echo "              stale=$CLEAN_STALE_INSTALLS trashed=$CLEAN_MEDIASTORE_TRASH dalvik=$CLEAN_DALVIK_CACHE bugreports=$CLEAN_SHELL_BUGREPORTS"
    echo "              low_space=${AUTO_LOW_SPACE_MB}MB low_space_backoff=${AUTO_LOW_SPACE_BACKOFF_HOURS}h auto_skip=${AUTO_SKIP_CATEGORIES:-none}"
    echo "              retention=stale_${STALE_RETENTION_HOURS}h/trash_${TRASH_RETENTION_DAYS}d/logs_${LOG_RETENTION_HOURS}h history_max=${HISTORY_MAX_LINES} log_max=${LOG_MAX_LINES}"
    echo "              charging_guard=$AUTO_REQUIRE_CHARGING wifi_guard=$AUTO_ONLY_ON_WIFI quiet_hours=${AUTO_QUIET_START}-${AUTO_QUIET_END} temp_guard=${AUTO_MAX_BATTERY_TEMP_C}C screen_guard=$AUTO_SCREEN_OFF_ONLY notify=$AUTO_NOTIFY"
    if _bt_txt="$(battery_temp_tenths 2>/dev/null)" && [ -n "$_bt_txt" ]; then
      _bt_cap="$(battery_capacity 2>/dev/null)" || _bt_cap=""
      echo "Battery     : ${_bt_cap:-?}% temp $(format_temp_c "$_bt_txt")C"
    fi
    if [ -n "$EXTERNAL_CACHE_SKIP" ]; then
      echo "              external_skip=$EXTERNAL_CACHE_SKIP"
    fi
    if [ "$LAST" -gt 0 ]; then
      echo "Last run    : $LAST_HUMAN (epoch $LAST)"
    else
      echo "Last run    : never"
    fi
    if [ "$LOW_LAST" -gt 0 ]; then
      echo "Low-space   : $LOW_LAST_HUMAN (epoch $LOW_LAST; backoff ${AUTO_LOW_SPACE_BACKOFF_HOURS}h)"
    else
      echo "Low-space   : never (backoff ${AUTO_LOW_SPACE_BACKOFF_HOURS}h)"
    fi
    if [ -f "$LOG_FILE" ]; then
      echo "Auto log    : $LOG_FILE ($(wc -c < "$LOG_FILE" 2>/dev/null || echo 0) bytes)"
    else
      echo "Auto log    : $LOG_FILE (not created yet)"
    fi
    if [ -f "$HISTORY" ] && [ -s "$HISTORY" ]; then
      echo "History (last 5 runs):"
      tail -n 5 "$HISTORY" | while IFS= read -r _line; do
        echo "  $_line"
      done
    else
      echo "History     : none yet"
    fi
  fi
}

if [ "$DO_STATUS" = 1 ]; then
  print_status_report
  exit 0
fi

if [ "$DO_HISTORY" = 1 ]; then
  if [ -f "$HISTORY" ]; then
    HIST_CONTENT="$(tail -n "$HISTORY_N" "$HISTORY" 2>/dev/null)"
  else
    HIST_CONTENT=""
  fi
  if [ "$JSON_OUT" = 1 ]; then
    printf '{"ok":true,"version":%s,"path":%s,"lines":[' "$(json_str "$VERSION")" "$(json_str "$HISTORY")"
    _sep=""
    if [ -n "$HIST_CONTENT" ]; then
      while IFS= read -r _line; do
        printf '%s%s' "$_sep" "$(json_str "$_line")"
        _sep=","
      done <<EOF
$HIST_CONTENT
EOF
    fi
    printf ']}\n'
  else
    echo "=== Cleanup history (last $HISTORY_N) ==="
    if [ -n "$HIST_CONTENT" ]; then
      printf '%s\n' "$HIST_CONTENT"
    else
      echo "(no history yet)"
    fi
  fi
  exit 0
fi

if [ "$DO_LOG" = 1 ]; then
  if [ -f "$LOG_FILE" ]; then
    LOG_SIZE="$(wc -c < "$LOG_FILE" 2>/dev/null | tr -d ' ')"
    case "$LOG_SIZE" in ''|*[!0-9]*) LOG_SIZE=0 ;; esac
    LOG_EXISTS=true
    LOG_CONTENT="$(tail -n "$LOG_N" "$LOG_FILE" 2>/dev/null)"
  else
    LOG_SIZE=0
    LOG_EXISTS=false
    LOG_CONTENT=""
  fi
  if [ "$JSON_OUT" = 1 ]; then
    printf '{"ok":true,"version":%s,"path":%s,"exists":%s,"size_bytes":%s,"lines":[' \
      "$(json_str "$VERSION")" "$(json_str "$LOG_FILE")" "$LOG_EXISTS" "$(json_num "$LOG_SIZE")"
    _sep=""
    if [ -n "$LOG_CONTENT" ]; then
      while IFS= read -r _line; do
        printf '%s%s' "$_sep" "$(json_str "$_line")"
        _sep=","
      done <<EOF
$LOG_CONTENT
EOF
    fi
    printf ']}\n'
  else
    echo "=== Auto log (last $LOG_N lines) ==="
    if [ -n "$LOG_CONTENT" ]; then
      printf '%s\n' "$LOG_CONTENT"
    else
      echo "(log is empty or does not exist)"
    fi
  fi
  exit 0
fi

# --- doctor (read-only diagnostics) ----------------------------------------

run_doctor_report() {
  DOCTOR_RECORDS=""
  DOCTOR_OK=0
  DOCTOR_WARN=0
  DOCTOR_FAIL=0
  doctor_add() {
    _da_status="$1"
    _da_name="$2"
    _da_detail="$(printf '%s' "$3" | tr '\n|' '  ')"
    DOCTOR_RECORDS="${DOCTOR_RECORDS}${_da_status}|${_da_name}|${_da_detail}
"
    case "$_da_status" in
      ok) DOCTOR_OK=$((DOCTOR_OK + 1)) ;;
      warn) DOCTOR_WARN=$((DOCTOR_WARN + 1)) ;;
      fail) DOCTOR_FAIL=$((DOCTOR_FAIL + 1)) ;;
    esac
  }

  if [ "$(id -u 2>/dev/null)" = "0" ]; then
    doctor_add ok root "uid 0"
  else
    doctor_add fail root "clean.sh must run as root"
  fi

  if [ "$VSC_IS_VIVO" = 1 ]; then
    doctor_add ok device "$(vsc_device_summary) [$(vsc_device_ids)]"
  else
    doctor_add fail device "not a vivo / iQOO device (brand='${VSC_DEV_BRAND:-unknown}')"
  fi

  if [ "$VSC_CAT_MATCHED" = 1 ]; then
    doctor_add ok catalog "$VSC_CAT_ID ($VSC_CAT_BRAND, $(vsc_region_name "$VSC_CAT_REGION"))"
  else
    doctor_add warn catalog "device not listed in catalog snapshot (still supported)"
  fi

  _doctor_missing=""
  for _df in clean.sh device.sh default.conf models.db action.sh service.sh module.prop webroot/index.html webroot/app.js webroot/style.css; do
    [ -f "$SELF_DIR/$_df" ] || _doctor_missing="${_doctor_missing}${_doctor_missing:+ }$_df"
  done
  if [ -z "$_doctor_missing" ]; then
    doctor_add ok module_files "required module files present in $SELF_DIR"
  else
    doctor_add fail module_files "missing: $_doctor_missing"
  fi

  _doctor_missing=""
  for _dc in awk sed grep find df du date wc tail tr sort mkdir chmod chown rm id cp mv cat; do
    command -v "$_dc" >/dev/null 2>&1 || _doctor_missing="${_doctor_missing}${_doctor_missing:+ }$_dc"
  done
  if [ -z "$_doctor_missing" ]; then
    doctor_add ok commands "required shell utilities available"
  else
    doctor_add fail commands "missing commands: $_doctor_missing"
  fi

  if [ -f "$CONF" ]; then
    if [ -r "$CONF" ]; then
      doctor_add ok config "readable: $CONF"
    else
      doctor_add fail config "config exists but is not readable: $CONF"
    fi
  else
    doctor_add warn config "not created yet; bundled defaults are in use ($CONF)"
  fi
  if [ -d "$CONF_DIR" ] && [ -w "$CONF_DIR" ]; then
    doctor_add ok config_dir "writable: $CONF_DIR"
  elif [ -d "$CONF_DIR" ]; then
    doctor_add warn config_dir "directory not writable: $CONF_DIR"
  else
    doctor_add warn config_dir "directory does not exist yet: $CONF_DIR"
  fi

  if [ -n "$MEDIA_BASES" ]; then
    doctor_add ok storage "media users: $MEDIA_BASES"
  else
    doctor_add warn storage "no media storage users detected"
  fi
  set -- $(df_stats)
  _doctor_dftotal="${1:-0}"
  _doctor_dffree="${3:-0}"
  case "$_doctor_dftotal" in ''|*[!0-9]*) _doctor_dftotal=0 ;; esac
  case "$_doctor_dffree" in ''|*[!0-9]*) _doctor_dffree=0 ;; esac
  if [ "$_doctor_dftotal" -gt 0 ]; then
    doctor_add ok disk_space "free $(human_kb "$_doctor_dffree") of $(human_kb "$_doctor_dftotal") on $ROOT/data"
  else
    doctor_add warn disk_space "could not read free space for $ROOT/data"
  fi

  _doctor_cap="$(battery_capacity 2>/dev/null)" || _doctor_cap=""
  if [ -n "$_doctor_cap" ]; then
    doctor_add ok battery_capacity "battery ${_doctor_cap}%"
  else
    doctor_add warn battery_capacity "unreadable; battery guard is skipped"
  fi
  _doctor_batt_status=""
  for _dp in \
    "$ROOT/sys/class/power_supply/battery/status" \
    "$ROOT/sys/class/power_supply/BAT0/status"; do
    [ -r "$_dp" ] || continue
    _dv="$(tr -d '\r\n' < "$_dp" 2>/dev/null | sed 's/^[[:space:]]*//; s/[[:space:]]*$//')"
    if [ -n "$_dv" ]; then
      _doctor_batt_status="$_dv"
      break
    fi
  done
  if [ -n "$_doctor_batt_status" ]; then
    doctor_add ok battery_status "status=$_doctor_batt_status"
  else
    doctor_add warn battery_status "unreadable; AUTO_REQUIRE_CHARGING fails open"
  fi
  if is_on "$AUTO_REQUIRE_CHARGING"; then
    if battery_charging; then
      doctor_add ok charging_guard "AUTO_REQUIRE_CHARGING=1 satisfied"
    else
      doctor_add warn charging_guard "AUTO_REQUIRE_CHARGING=1 but device is not charging; auto runs defer"
    fi
  else
    doctor_add ok charging_guard "AUTO_REQUIRE_CHARGING=0"
  fi

  _doctor_wifi="$(wifi_state)"
  if is_on "$AUTO_ONLY_ON_WIFI"; then
    case "$_doctor_wifi" in
      connected) doctor_add ok wifi_guard "AUTO_ONLY_ON_WIFI=1 satisfied (connected)" ;;
      disconnected) doctor_add warn wifi_guard "AUTO_ONLY_ON_WIFI=1 but Wi-Fi is disconnected; auto runs defer" ;;
      *) doctor_add warn wifi_guard "Wi-Fi state unknown; AUTO_ONLY_ON_WIFI fails open" ;;
    esac
  else
    doctor_add ok wifi_guard "AUTO_ONLY_ON_WIFI=0 (interface: $_doctor_wifi)"
  fi

  _doctor_quiet="$(quiet_hours_state)"
  _doctor_hour="$(current_hour 2>/dev/null)" || _doctor_hour="?"
  case "$_doctor_quiet" in
    disabled) doctor_add ok quiet_hours "window disabled (AUTO_QUIET_START=$AUTO_QUIET_START, AUTO_QUIET_END=$AUTO_QUIET_END)" ;;
    allowed) doctor_add ok quiet_hours "hour $_doctor_hour is inside window ${AUTO_QUIET_START}-${AUTO_QUIET_END}" ;;
    deferred) doctor_add warn quiet_hours "hour $_doctor_hour is outside window ${AUTO_QUIET_START}-${AUTO_QUIET_END}; auto runs defer" ;;
    *) doctor_add warn quiet_hours "could not determine hour; quiet-hours guard fails open" ;;
  esac

  _doctor_temp="$(battery_temp_tenths 2>/dev/null)" || _doctor_temp=""
  if [ "$AUTO_MAX_BATTERY_TEMP_C" -gt 0 ]; then
    if [ -n "$_doctor_temp" ]; then
      if [ "$_doctor_temp" -gt $((AUTO_MAX_BATTERY_TEMP_C * 10)) ]; then
        doctor_add warn battery_temperature "battery $(format_temp_c "$_doctor_temp")C exceeds AUTO_MAX_BATTERY_TEMP_C=${AUTO_MAX_BATTERY_TEMP_C}C; auto runs defer"
      else
        doctor_add ok battery_temperature "battery $(format_temp_c "$_doctor_temp")C <= AUTO_MAX_BATTERY_TEMP_C=${AUTO_MAX_BATTERY_TEMP_C}C"
      fi
    else
      doctor_add warn battery_temperature "unreadable; AUTO_MAX_BATTERY_TEMP_C guard fails open"
    fi
  else
    if [ -n "$_doctor_temp" ]; then
      doctor_add ok battery_temperature "AUTO_MAX_BATTERY_TEMP_C=0 (battery $(format_temp_c "$_doctor_temp")C)"
    else
      doctor_add ok battery_temperature "AUTO_MAX_BATTERY_TEMP_C=0 (temperature unreadable)"
    fi
  fi

  _doctor_screen="$(screen_state)"
  if is_on "$AUTO_SCREEN_OFF_ONLY"; then
    case "$_doctor_screen" in
      off) doctor_add ok screen_guard "AUTO_SCREEN_OFF_ONLY=1 satisfied (screen off)" ;;
      on) doctor_add warn screen_guard "AUTO_SCREEN_OFF_ONLY=1 but screen is on; auto runs defer" ;;
      *) doctor_add warn screen_guard "screen state unknown; AUTO_SCREEN_OFF_ONLY fails open" ;;
    esac
  else
    doctor_add ok screen_guard "AUTO_SCREEN_OFF_ONLY=0 (screen: $_doctor_screen)"
  fi

  if [ -f "$LOCK_FILE" ]; then
    _doctor_lock_line="$(cat "$LOCK_FILE" 2>/dev/null | tr -d '\r' | sed -n '1p')"
    _doctor_lock_pid="${_doctor_lock_line%% *}"
    _doctor_lock_mode=""
    case "$_doctor_lock_line" in *' '*) _doctor_lock_mode="${_doctor_lock_line#* }" ;; esac
    case "$_doctor_lock_pid" in
      ''|*[!0-9]*) doctor_add warn cleanup_lock "lock file present but unreadable: $LOCK_FILE" ;;
      *)
        if kill -0 "$_doctor_lock_pid" 2>/dev/null; then
          doctor_add warn cleanup_lock "cleanup in progress (pid=$_doctor_lock_pid mode=${_doctor_lock_mode:-?})"
        else
          doctor_add ok cleanup_lock "stale lock from dead pid $_doctor_lock_pid; next run recovers it"
        fi
        ;;
    esac
  else
    doctor_add ok cleanup_lock "no active cleanup lock"
  fi

  if [ -f "$HISTORY" ]; then
    _doctor_hcount="$(wc -l < "$HISTORY" 2>/dev/null | tr -d ' ')"
    case "$_doctor_hcount" in ''|*[!0-9]*) _doctor_hcount=0 ;; esac
    doctor_add ok history "exists (${_doctor_hcount} lines, cap ${HISTORY_MAX_LINES})"
  else
    doctor_add ok history "not created yet"
  fi
  if [ -f "$LOG_FILE" ]; then
    _doctor_lbytes="$(wc -c < "$LOG_FILE" 2>/dev/null | tr -d ' ')"
    case "$_doctor_lbytes" in ''|*[!0-9]*) _doctor_lbytes=0 ;; esac
    doctor_add ok log "exists (${_doctor_lbytes} bytes, cap ${LOG_MAX_LINES} lines)"
  else
    doctor_add ok log "not created yet"
  fi

  if [ "$LOG_RETENTION_HOURS" -gt 0 ]; then
    doctor_add ok log_retention "LOG_RETENTION_HOURS=$LOG_RETENTION_HOURS (only logs older than ${LOG_RETENTION_HOURS}h are removed)"
  else
    doctor_add ok log_retention "LOG_RETENTION_HOURS=0 (full log wipe for cleaned log dirs; tombstones only older than ${STALE_RETENTION_HOURS}h)"
  fi

  _doctor_lsb_last="$(low_space_last_epoch)"
  _doctor_lsb_now="$(date +%s 2>/dev/null)"
  case "$_doctor_lsb_now" in ''|*[!0-9]*) _doctor_lsb_now=0 ;; esac
  if [ "$AUTO_LOW_SPACE_BACKOFF_HOURS" -le 0 ]; then
    if [ "$AUTO_LOW_SPACE_MB" -gt 0 ]; then
      doctor_add ok low_space_backoff "AUTO_LOW_SPACE_BACKOFF_HOURS=0 (low-space early trigger has no backoff)"
    else
      doctor_add ok low_space_backoff "AUTO_LOW_SPACE_BACKOFF_HOURS=0 (low-space trigger off)"
    fi
  elif [ "$_doctor_lsb_last" -le 0 ]; then
    doctor_add ok low_space_backoff "AUTO_LOW_SPACE_BACKOFF_HOURS=$AUTO_LOW_SPACE_BACKOFF_HOURS (no low-space run recorded)"
  else
    _doctor_lsb_until=$((_doctor_lsb_last + AUTO_LOW_SPACE_BACKOFF_HOURS * 3600))
    if [ "$_doctor_lsb_now" -lt "$_doctor_lsb_until" ]; then
      _doctor_lsb_left=$((_doctor_lsb_until - _doctor_lsb_now))
      doctor_add warn low_space_backoff "AUTO_LOW_SPACE_BACKOFF_HOURS=$AUTO_LOW_SPACE_BACKOFF_HOURS; low-space early trigger cooling down (${_doctor_lsb_left}s left)"
    else
      doctor_add ok low_space_backoff "AUTO_LOW_SPACE_BACKOFF_HOURS=$AUTO_LOW_SPACE_BACKOFF_HOURS; cooldown elapsed"
    fi
  fi

  if [ "$DOCTOR_FAIL" -eq 0 ]; then
    DOCTOR_HEALTHY=true
    DOCTOR_OKJSON=true
    DOCTOR_RC=0
  else
    DOCTOR_HEALTHY=false
    DOCTOR_OKJSON=false
    DOCTOR_RC=1
  fi

  DOCTOR_JSON="$(printf '{"ok":%s,"version":%s,"healthy":%s,"summary":{"ok":%s,"warn":%s,"fail":%s},"checks":[' \
      "$DOCTOR_OKJSON" "$(json_str "$VERSION")" "$DOCTOR_HEALTHY" \
      "$(json_num "$DOCTOR_OK")" "$(json_num "$DOCTOR_WARN")" "$(json_num "$DOCTOR_FAIL")")"
  _doctor_sep=""
  while IFS='|' read -r _ds _dn _dd; do
    [ -n "$_ds" ] || continue
    DOCTOR_JSON="${DOCTOR_JSON}${_doctor_sep}$(printf '{"name":%s,"status":%s,"detail":%s}' \
      "$(json_str "$_dn")" "$(json_str "$_ds")" "$(json_str "$_dd")")"
    _doctor_sep=","
  done <<EOF
$DOCTOR_RECORDS
EOF
  DOCTOR_JSON="${DOCTOR_JSON}]}"

  DOCTOR_TEXT="$(printf '=== Vivo Storage Cleaner v%s - doctor ===' "$VERSION")"
  while IFS='|' read -r _ds _dn _dd; do
    [ -n "$_ds" ] || continue
    case "$_ds" in
      ok) _dtag="[OK]" ;;
      warn) _dtag="[WARN]" ;;
      *) _dtag="[FAIL]" ;;
    esac
    DOCTOR_TEXT="${DOCTOR_TEXT}
$(printf '%s %s: %s' "$_dtag" "$_dn" "$_dd")"
  done <<EOF
$DOCTOR_RECORDS
EOF
  DOCTOR_TEXT="${DOCTOR_TEXT}
$(printf 'Summary     : ok=%s warn=%s fail=%s' "$DOCTOR_OK" "$DOCTOR_WARN" "$DOCTOR_FAIL")"
}

if [ "$DO_DOCTOR" = 1 ]; then
  run_doctor_report
  if [ "$JSON_OUT" = 1 ]; then
    printf '%s\n' "$DOCTOR_JSON"
  else
    printf '%s\n' "$DOCTOR_TEXT"
  fi
  exit "$DOCTOR_RC"
fi

# --- auto-check / support bundle (read-only) ------------------------------

if [ "$DO_AUTO_CHECK" = 1 ]; then
  if [ "$JSON_OUT" = 1 ]; then
    format_auto_check_json
    printf '\n'
  else
    format_auto_check_text
  fi
  exit 0
fi

if [ "$DO_SUPPORT_BUNDLE" = 1 ]; then
  run_doctor_report
  if [ "$JSON_OUT" = 1 ]; then
    _sb_status="$(print_status_report)"
    _sb_auto="$(format_auto_check_json)"
    _sb_now="$(date +%s 2>/dev/null)"
    case "$_sb_now" in ''|*[!0-9]*) _sb_now=0 ;; esac
    _sb_now_h="$(date '+%F %T' 2>/dev/null)"
    _sb_hist_count=0
    if [ -f "$HISTORY" ]; then
      _sb_hist_count="$(wc -l < "$HISTORY" 2>/dev/null | tr -d ' ')"
      case "$_sb_hist_count" in ''|*[!0-9]*) _sb_hist_count=0 ;; esac
    fi
    if [ -f "$LOG_FILE" ]; then
      _sb_log_size="$(wc -c < "$LOG_FILE" 2>/dev/null | tr -d ' ')"
      case "$_sb_log_size" in ''|*[!0-9]*) _sb_log_size=0 ;; esac
      _sb_log_exists=true
      _sb_log_content="$(tail -n 40 "$LOG_FILE" 2>/dev/null)"
    else
      _sb_log_size=0
      _sb_log_exists=false
      _sb_log_content=""
    fi
    printf '{"ok":true,"version":%s,"generated":%s,"generated_human":%s,' \
      "$(json_str "$VERSION")" "$(json_num "$_sb_now")" "$(json_str "$_sb_now_h")"
    json_device_obj
    printf ','
    json_catalog_obj
    printf ',"device_summary":%s,"firmware":%s,' \
      "$(json_str "$(vsc_device_summary)")" "$(json_str "$(vsc_firmware_summary)")"
    json_storage_obj
    printf ',"status":%s,"config":%s,"auto_check":%s,"doctor":%s,' \
      "$_sb_status" "$(json_config_values)" "$_sb_auto" "$DOCTOR_JSON"
    printf '"history":{"path":%s,"count":%s,"lines":[' \
      "$(json_str "$HISTORY")" "$(json_num "$_sb_hist_count")"
    if [ -f "$HISTORY" ]; then
      _sb_hist_content="$(tail -n 20 "$HISTORY" 2>/dev/null)"
    else
      _sb_hist_content=""
    fi
    _sb_sep=""
    if [ -n "$_sb_hist_content" ]; then
      while IFS= read -r _sb_line; do
        printf '%s%s' "$_sb_sep" "$(json_str "$_sb_line")"
        _sb_sep=","
      done <<EOF
$_sb_hist_content
EOF
    fi
    printf ']},"log":{"path":%s,"exists":%s,"size_bytes":%s,"lines":[' \
      "$(json_str "$LOG_FILE")" "$_sb_log_exists" "$(json_num "$_sb_log_size")"
    _sb_sep=""
    if [ -n "$_sb_log_content" ]; then
      while IFS= read -r _sb_line; do
        printf '%s%s' "$_sb_sep" "$(json_str "$_sb_line")"
        _sb_sep=","
      done <<EOF
$_sb_log_content
EOF
    fi
    printf ']}}\n'
  else
    _sb_now_h="$(date '+%F %T' 2>/dev/null)"
    echo "=== Vivo Storage Cleaner v$VERSION - support bundle ==="
    echo "Generated   : $_sb_now_h"
    echo "Version     : $VERSION"
    print_status_report
    format_auto_check_text
    printf '%s\n' "$DOCTOR_TEXT"
    echo "--- config ($CONF) ---"
    print_config_lines
    echo "--- recent history (last 20 entries) ---"
    if [ -f "$HISTORY" ] && [ -s "$HISTORY" ]; then
      tail -n 20 "$HISTORY" 2>/dev/null
    else
      echo "(no history yet)"
    fi
    echo "--- auto log tail (last 40 lines) ---"
    if [ -f "$LOG_FILE" ] && [ -s "$LOG_FILE" ]; then
      tail -n 40 "$LOG_FILE" 2>/dev/null
    else
      echo "(log is empty or does not exist)"
    fi
  fi
  exit 0
fi

# --- auto-mode gating ------------------------------------------------------

if [ "$MODE" = "auto" ]; then
  auto_evaluate
  if [ "$AE_SHOULD_RUN" != 1 ]; then
    case "$AE_REASON" in
      battery_low)
        echo "=== Vivo Storage Cleaner v$VERSION (auto) $(date '+%F %T') ==="
        echo "[skip] Auto cleanup deferred: battery ${AE_BATT_CAP}% is below AUTO_MIN_BATTERY_PERCENT=${AUTO_MIN_BATTERY_PERCENT}%"
        exit 0
        ;;
      not_charging)
        echo "=== Vivo Storage Cleaner v$VERSION (auto) $(date '+%F %T') ==="
        echo "[skip] Auto cleanup deferred: device is not charging (AUTO_REQUIRE_CHARGING=1)"
        exit 0
        ;;
      wifi_disconnected)
        echo "=== Vivo Storage Cleaner v$VERSION (auto) $(date '+%F %T') ==="
        echo "[skip] Auto cleanup deferred: Wi-Fi is not connected (AUTO_ONLY_ON_WIFI=1)"
        exit 0
        ;;
      quiet_hours)
        _AG_HOUR="${AE_HOUR:-?}"
        echo "=== Vivo Storage Cleaner v$VERSION (auto) $(date '+%F %T') ==="
        echo "[skip] Auto cleanup deferred: outside quiet hours (AUTO_QUIET_START=$AUTO_QUIET_START, AUTO_QUIET_END=$AUTO_QUIET_END, hour=$_AG_HOUR)"
        exit 0
        ;;
      battery_hot)
        echo "=== Vivo Storage Cleaner v$VERSION (auto) $(date '+%F %T') ==="
        echo "[skip] Auto cleanup deferred: battery temperature $(format_temp_c "$AE_TEMP")C is above AUTO_MAX_BATTERY_TEMP_C=${AUTO_MAX_BATTERY_TEMP_C}C"
        exit 0
        ;;
      screen_on)
        echo "=== Vivo Storage Cleaner v$VERSION (auto) $(date '+%F %T') ==="
        echo "[skip] Auto cleanup deferred: screen is on (AUTO_SCREEN_OFF_ONLY=1)"
        exit 0
        ;;
      *)
        exit 0
        ;;
    esac
  fi
  if [ "$AE_TRIGGER" = "low_space" ]; then
    LOW_SPACE_TRIGGERED=1
    RUN_TRIGGER="low_space"
  else
    RUN_TRIGGER="interval"
  fi
fi

# --- cleanup lock (prevents overlapping auto / Action / WebUI runs) ---------

if [ "$DRY_RUN" != 1 ]; then
  if ! acquire_lock; then
    if [ "$MODE" = "auto" ]; then
      # Another run is already cleaning; defer silently without touching the stamp.
      exit 0
    fi
    echo "=== Vivo Storage Cleaner v$VERSION ($MODE) $(date '+%F %T') ==="
    echo "[skip] Another cleanup is already running (pid=${LOCK_BUSY_PID:-?} mode=${LOCK_BUSY_MODE:-?}); try again later"
    exit 0
  fi
  trap 'release_lock' 0
  trap 'release_lock; exit 1' 1 2 15
fi

# --- measurement helpers ---------------------------------------------------

cache_roots_kb() {
  # Sum cache dirs for all users under /data/user/<id>/<pkg>/cache and user_de.
  find "$ROOT/data/user" "$ROOT/data/user_de" -mindepth 3 -maxdepth 3 -type d -name cache \
    -exec du -xsk {} + 2>/dev/null | awk '{s+=$1} END {print s+0}'
}

ext_cache_kb() {
  _total=0
  for _base in $CACHE_BASES; do
    [ -d "$_base" ] || continue
    for _pkg_dir in "$_base"/*; do
      [ -d "$_pkg_dir" ] || continue
      [ -L "$_pkg_dir" ] && continue
      _pkg="${_pkg_dir##*/}"
      pkg_skipped "$_pkg" && continue
      _cd="$_pkg_dir/cache"
      [ -d "$_cd" ] || continue
      [ -L "$_cd" ] && continue
      _k="$(path_kb "$_cd")"
      _total=$((_total + _k))
    done
  done
  echo "$_total"
}

thumbnails_kb() {
  _total=0
  for _md in $MEDIA_BASES; do
    [ -d "$_md" ] || continue
    _k="$(find "$_md" -xdev -type d -name .thumbnails -prune -exec du -xsk {} + 2>/dev/null | awk '{s+=$1} END {print s+0}')"
    _total=$((_total + _k))
  done
  echo "$_total"
}

media_caches_kb() {
  _total=0
  for _md in $MEDIA_BASES; do
    [ -d "$_md" ] || continue
    for _name in .transforms .picker_transcoded; do
      [ -d "$_md/$_name" ] || continue
      [ -L "$_md/$_name" ] && continue
      _k="$(path_kb "$_md/$_name")"
      _total=$((_total + _k))
    done
  done
  echo "$_total"
}

mediastore_trash_kb() {
  _total=0
  for _md in $MEDIA_BASES; do
    [ -d "$_md" ] || continue
    _k="$(find "$_md" -xdev -type f -name '.trashed-*' -mmin +"$TRASH_MMIN" -exec du -xsk {} + 2>/dev/null | awk '{s+=$1} END {print s+0}')"
    _total=$((_total + _k))
  done
  echo "$_total"
}

stale_dir_kb() {
  [ -d "$1" ] || { echo 0; return; }
  find "$1" -mindepth 1 -maxdepth 1 -mmin +"$STALE_MMIN" -exec du -xsk {} + 2>/dev/null \
    | awk '{s+=$1} END {print s+0}'
}

ota_leftovers_kb() {
  _total=0
  for _od in $OTA_DIRS; do
    _k="$(stale_dir_kb "$_od")"
    _total=$((_total + _k))
  done
  echo "$_total"
}

stale_installs_kb() {
  _total=0
  for _sd in $STALE_DIRS; do
    _k="$(stale_dir_kb "$_sd")"
    _total=$((_total + _k))
  done
  for _vmdl in "$ROOT"/data/app/vmdl*.tmp; do
    [ -e "$_vmdl" ] || continue
    if [ -n "$(find "$_vmdl" -maxdepth 0 -mmin +"$STALE_MMIN" 2>/dev/null)" ]; then
      _k="$(path_kb "$_vmdl")"
      _total=$((_total + _k))
    fi
  done
  echo "$_total"
}

# --- cleanup helpers -------------------------------------------------------

clear_dir() {
  [ -d "$1" ] || return 0
  find "$1" -mindepth 1 -maxdepth 1 -exec rm -rf {} + 2>/dev/null
}

clear_dir_keep_nomedia() {
  [ -d "$1" ] || return 0
  find "$1" -mindepth 1 -maxdepth 1 ! -name '.nomedia' -exec rm -rf {} + 2>/dev/null
}

clear_recycle_bins() {
  # Stop vivo file managers first so the recycle DB is not left open while removed.
  if [ -z "$ROOT" ] && command -v am >/dev/null 2>&1; then
    for _pkg in com.android.filemanager com.vivo.filemanager com.bbk.filemanager com.vivo.filemanager.cn; do
      am force-stop "$_pkg" >/dev/null 2>&1
    done
  fi
  for _td in $TRASH_DIRS; do
    clear_dir_keep_nomedia "$_td"
  done
}

tombstone_planned_files() {
  # Echo the regular tombstone files cleanup would remove: files older than
  # TOMBSTONE_RETENTION_MMIN plus the oldest files beyond TOMBSTONE_MAX kept
  # (newest-first by mtime). Never removes directories or fresh kept files.
  [ -d "$TOMBSTONE_DIR" ] || return 0
  _tpf_list="$(find "$TOMBSTONE_DIR" -type f -exec ls -1 -t {} + 2>/dev/null)"
  [ -n "$_tpf_list" ] || return 0
  _tpf_kept=0
  while IFS= read -r _tpf; do
    [ -n "$_tpf" ] || continue
    if [ -n "$(find "$_tpf" -maxdepth 0 -mmin +"$TOMBSTONE_RETENTION_MMIN" 2>/dev/null)" ]; then
      printf '%s\n' "$_tpf"
    elif [ "$_tpf_kept" -lt "$TOMBSTONE_MAX" ]; then
      _tpf_kept=$((_tpf_kept + 1))
    else
      printf '%s\n' "$_tpf"
    fi
  done <<EOF
$_tpf_list
EOF
}

tombstone_planned_kb() {
  _tpk_files="$(tombstone_planned_files)"
  [ -n "$_tpk_files" ] || { printf '0'; return 0; }
  _tpk_total=0
  while IFS= read -r _tf; do
    [ -n "$_tf" ] || continue
    _k="$(du -xsk "$_tf" 2>/dev/null | awk '{print $1}')"
    case "$_k" in ''|*[!0-9]*) _k=0 ;; esac
    _tpk_total=$((_tpk_total + _k))
  done <<EOF
$_tpk_files
EOF
  printf '%s' "$_tpk_total"
}

clear_tombstones() {
  _tcf_files="$(tombstone_planned_files)"
  [ -n "$_tcf_files" ] || return 0
  while IFS= read -r _tf; do
    [ -n "$_tf" ] || continue
    rm -f "$_tf" 2>/dev/null
  done <<EOF
$_tcf_files
EOF
}

clear_logs() {
  for _ld in $LOG_DIRS; do
    [ -d "$_ld" ] || continue
    if [ "$LOG_RETENTION_HOURS" -gt 0 ]; then
      # Age-based retention: remove only regular log files older than the window.
      find "$_ld" -type f -mmin +"$LOG_RETENTION_MMIN" -exec rm -f {} + 2>/dev/null
    else
      clear_dir "$_ld"
    fi
  done
  # Tombstones are crash diagnostics: never wipe them wholesale; remove only
  # files older than the retention window and enforce the newest-32 cap.
  clear_tombstones
}

clear_external_caches() {
  for _base in $CACHE_BASES; do
    [ -d "$_base" ] || continue
    for _pkg_dir in "$_base"/*; do
      [ -d "$_pkg_dir" ] || continue
      [ -L "$_pkg_dir" ] && continue
      _pkg="${_pkg_dir##*/}"
      pkg_skipped "$_pkg" && continue
      _cd="$_pkg_dir/cache"
      [ -d "$_cd" ] || continue
      [ -L "$_cd" ] && continue
      clear_dir "$_cd"
    done
  done
}

clear_thumbnails() {
  # NOTE: do not nest -exec ... {} + inside another -exec ... {} +.
  # BusyBox find rejects that ("only one '{}' allowed for -exec +").
  for _md in $MEDIA_BASES; do
    [ -d "$_md" ] || continue
    find "$_md" -xdev -type d -name .thumbnails -prune -print 2>/dev/null | while IFS= read -r _td; do
      [ -d "$_td" ] || continue
      clear_dir_keep_nomedia "$_td"
    done
  done
}

clear_media_caches() {
  for _md in $MEDIA_BASES; do
    [ -d "$_md" ] || continue
    for _name in .transforms .picker_transcoded; do
      [ -d "$_md/$_name" ] || continue
      [ -L "$_md/$_name" ] && continue
      clear_dir_keep_nomedia "$_md/$_name"
    done
  done
}

clear_mediastore_trash() {
  # Only stale MediaStore ".trashed-*" files older than TRASH_RETENTION_DAYS are removed.
  for _md in $MEDIA_BASES; do
    [ -d "$_md" ] || continue
    find "$_md" -xdev -type f -name '.trashed-*' -mmin +"$TRASH_MMIN" -exec rm -rf {} + 2>/dev/null
  done
}

clear_recents() {
  for _rd in $RECENTS_DIRS; do
    clear_dir "$_rd"
  done
}

clear_ota_leftovers() {
  for _od in $OTA_DIRS; do
    [ -d "$_od" ] || continue
    find "$_od" -mindepth 1 -maxdepth 1 -mmin +"$STALE_MMIN" -exec rm -rf {} + 2>/dev/null
  done
}

clear_bugreports() {
  # Only bugreport archives older than STALE_RETENTION_HOURS are removed.
  for _bd in $BUGREPORT_DIRS; do
    [ -d "$_bd" ] || continue
    [ -L "$_bd" ] && continue
    find "$_bd" -mindepth 1 -maxdepth 1 -mmin +"$STALE_MMIN" -exec rm -rf {} + 2>/dev/null
  done
}

clear_stale_installs() {
  for _sd in $STALE_DIRS; do
    [ -d "$_sd" ] || continue
    find "$_sd" -mindepth 1 -maxdepth 1 -mmin +"$STALE_MMIN" -exec rm -rf {} + 2>/dev/null
  done
  for _vmdl in "$ROOT"/data/app/vmdl*.tmp; do
    [ -e "$_vmdl" ] || continue
    if [ -n "$(find "$_vmdl" -maxdepth 0 -mmin +"$STALE_MMIN" 2>/dev/null)" ]; then
      rm -rf "$_vmdl" 2>/dev/null
    fi
  done
}

clear_secondary_user_caches() {
  # User 0 is handled by PackageManager trim-caches. App clone (999) and other
  # users get their cache folders cleared directly; files/code_cache are kept.
  for _u_root in "$ROOT/data/user" "$ROOT/data/user_de"; do
    [ -d "$_u_root" ] || continue
    for _u in "$_u_root"/*; do
      [ -d "$_u" ] || continue
      [ -L "$_u" ] && continue
      case "${_u##*/}" in
        ''|0|*[!0-9]*) continue ;;
      esac
      find "$_u" -mindepth 2 -maxdepth 2 -type d -name cache -print 2>/dev/null | while IFS= read -r _cd; do
        [ -d "$_cd" ] || continue
        [ -L "$_cd" ] && continue
        clear_dir "$_cd"
      done
    done
  done
}

append_history() {
  mkdir -p "$ROOT/data/adb" 2>/dev/null
  printf '%s|%s|free_before=%s|free_after=%s|cleaned=%s|trash=%s|logs=%s|ext_cache=%s|thumbs=%s|media_cache=%s|recents=%s|ota=%s|stale_installs=%s|internal=%s|dalvik=%s|trashed=%s|bugreports=%s\n' \
    "$(date '+%Y-%m-%dT%H:%M:%S')" "$MODE" \
    "$(human_kb "$BEFORE_KB")" "$(human_kb "$AFTER_KB")" "$(human_kb "$CLEANED_KB")" \
    "$(human_kb "$ACT_TRASH_KB")" "$(human_kb "$ACT_LOGS_KB")" "$(human_kb "$ACT_EXT_KB")" \
    "$(human_kb "$ACT_THUMBS_KB")" "$(human_kb "$ACT_MEDIA_KB")" "$(human_kb "$ACT_RECENTS_KB")" \
    "$(human_kb "$ACT_OTA_KB")" "$(human_kb "$ACT_STALE_KB")" "$(human_kb "$ACT_INTERNAL_KB")" \
    "$(human_kb "$ACT_DALVIK_KB")" "$(human_kb "$ACT_TRASHED_KB")" "$(human_kb "$ACT_BUGREPORTS_KB")" >> "$HISTORY" 2>/dev/null
  if [ -f "$HISTORY" ] && [ "$(wc -l < "$HISTORY" 2>/dev/null || echo 0)" -gt "$HISTORY_MAX_LINES" ]; then
    tail -n "$HISTORY_MAX_LINES" "$HISTORY" > "$HISTORY.tmp" 2>/dev/null && mv -f "$HISTORY.tmp" "$HISTORY" 2>/dev/null
  fi
}

# --- measure current targets (read-only) -----------------------------------

BEFORE_KB="$(free_kb)"

RECYCLE_KB=0
for _td in $TRASH_DIRS; do
  _k="$(path_kb "$_td")"
  RECYCLE_KB=$((RECYCLE_KB + _k))
done

LOGS_KB=0
if [ "$LOG_RETENTION_HOURS" -gt 0 ]; then
  # Measure only files that the retention policy would actually remove.
  for _ld in $LOG_DIRS; do
    [ -d "$_ld" ] || continue
    _k="$(find "$_ld" -type f -mmin +"$LOG_RETENTION_MMIN" -exec du -xsk {} + 2>/dev/null | awk '{s+=$1} END {print s+0}')"
    case "$_k" in ''|*[!0-9]*) _k=0 ;; esac
    LOGS_KB=$((LOGS_KB + _k))
  done
else
  for _ld in $LOG_DIRS; do
    _k="$(path_kb "$_ld")"
    LOGS_KB=$((LOGS_KB + _k))
  done
fi
if [ -d "$TOMBSTONE_DIR" ]; then
  _k="$(tombstone_planned_kb)"
  case "$_k" in ''|*[!0-9]*) _k=0 ;; esac
  LOGS_KB=$((LOGS_KB + _k))
fi

EXT_CACHE_KB="$(ext_cache_kb)"
THUMBS_KB="$(thumbnails_kb)"
MEDIA_CACHE_KB="$(media_caches_kb)"

TRASHED_KB=0
if is_on "$CLEAN_MEDIASTORE_TRASH" && cat_selected trashed; then
  TRASHED_KB="$(mediastore_trash_kb)"
fi

RECENTS_KB=0
for _rd in $RECENTS_DIRS; do
  _k="$(path_kb "$_rd")"
  RECENTS_KB=$((RECENTS_KB + _k))
done

OTA_KB="$(ota_leftovers_kb)"
STALE_KB="$(stale_installs_kb)"
INT_CACHE_BEFORE_KB="$(cache_roots_kb)"
DALVIK_KB="$(path_kb "$DALVIK_DIR")"

BUGREPORTS_KB=0
for _bd in $BUGREPORT_DIRS; do
  _k="$(stale_dir_kb "$_bd")"
  BUGREPORTS_KB=$((BUGREPORTS_KB + _k))
done

cat_size_kb() {
  case "$1" in
    trash) echo "$RECYCLE_KB" ;;
    logs) echo "$LOGS_KB" ;;
    external) echo "$EXT_CACHE_KB" ;;
    thumbs) echo "$THUMBS_KB" ;;
    media) echo "$MEDIA_CACHE_KB" ;;
    recents) echo "$RECENTS_KB" ;;
    ota) echo "$OTA_KB" ;;
    stale) echo "$STALE_KB" ;;
    internal) echo "$INT_CACHE_BEFORE_KB" ;;
    dalvik) echo "$DALVIK_KB" ;;
    trashed) echo "$TRASHED_KB" ;;
    bugreports) echo "$BUGREPORTS_KB" ;;
    *) echo 0 ;;
  esac
}

# --- machine-readable dry-run (read-only) ----------------------------------

if [ "$DRY_RUN" = 1 ] && [ "$JSON_OUT" = 1 ]; then
  _dr_now="$(date +%s 2>/dev/null)"
  case "$_dr_now" in ''|*[!0-9]*) _dr_now=0 ;; esac
  _dr_low_last="$(low_space_last_epoch)"
  _dr_backoff_active=false
  if [ "$_dr_low_last" -gt 0 ] && [ "$AUTO_LOW_SPACE_BACKOFF_HOURS" -gt 0 ]; then
    if [ "$_dr_now" -lt $((_dr_low_last + AUTO_LOW_SPACE_BACKOFF_HOURS * 3600)) ]; then
      _dr_backoff_active=true
    fi
  fi
  printf '{"ok":true,"version":%s,"mode":%s,"dry_run":true,"trigger":%s,"low_space_last_epoch":%s,"low_space_backoff_active":%s,' \
    "$(json_str "$VERSION")" "$(json_str "$MODE")" "$(json_str "$RUN_TRIGGER")" "$(json_num "$_dr_low_last")" "$_dr_backoff_active"
  printf '"device_summary":%s,"firmware":%s,' "$(json_str "$(vsc_device_summary)")" "$(json_str "$(vsc_firmware_summary)")"
  json_device_obj
  printf ','
  json_storage_obj
  printf ','
  json_config_obj
  printf ',"only":%s,"skip":%s,"categories":[' "$(json_str "$ONLY_NORM")" "$(json_str "$SKIP_NORM")"
  SCAN_POTENTIAL_KB=0
  _sep=""
  for _ck in $CAT_KEYS; do
    if cat_switch_on "$_ck"; then _enabled=1; else _enabled=0; fi
    if cat_selected "$_ck"; then _selected=1; else _selected=0; fi
    _planned=0
    _reason=""
    if [ "$_ck" = "trash" ] && [ "$MODE" = "auto" ] && ! is_on "$AUTO_CLEAN_RECYCLE_BIN"; then
      _reason="auto_skips_trash"
    elif [ "$_selected" != 1 ]; then
      _reason="not_selected"
    elif [ "$MODE" = "auto" ] && [ -n "$AUTO_SKIP_CATEGORIES" ] && in_list "$_ck" "$AUTO_SKIP_CATEGORIES"; then
      _reason="auto_skip"
    elif [ "$_enabled" != 1 ]; then
      _reason="switch_off"
    else
      _planned=1
    fi
    _size="$(cat_size_kb "$_ck")"
    [ "$_planned" = 1 ] && SCAN_POTENTIAL_KB=$((SCAN_POTENTIAL_KB + _size))
    printf '%s{"key":%s,"label":%s,"enabled":%s,"selected":%s,"planned":%s,"reason":%s,"size_kb":%s,"size_human":%s}' \
      "$_sep" \
      "$(json_str "$_ck")" \
      "$(json_str "$(cat_label "$_ck")")" \
      "$( [ "$_enabled" = 1 ] && echo true || echo false )" \
      "$( [ "$_selected" = 1 ] && echo true || echo false )" \
      "$( [ "$_planned" = 1 ] && echo true || echo false )" \
      "$(json_str "$_reason")" \
      "$(json_num "$_size")" \
      "$(json_str "$(human_kb "$_size")")"
    _sep=","
  done
  printf '],"potential_kb":%s,"potential_human":%s,"free_kb":%s,"free_human":%s}\n' \
    "$(json_num "$SCAN_POTENTIAL_KB")" "$(json_str "$(human_kb "$SCAN_POTENTIAL_KB")")" \
    "$(json_num "$BEFORE_KB")" "$(json_str "$(human_kb "$BEFORE_KB")")"
  exit 0
fi

# --- report header ---------------------------------------------------------

echo "=== Vivo Storage Cleaner v$VERSION ($MODE) $(date '+%F %T') ==="
echo "Device      : $(vsc_device_summary) [$(vsc_device_ids)]"
echo "Firmware    : $(vsc_firmware_summary)"
echo "Storage     : ${MEDIA_BASES:-none}"
echo "Config      : $CONF"
if [ -n "$ONLY_NORM" ] || [ -n "$SKIP_NORM" ]; then
  echo "Selection   : only='${ONLY_NORM:-all}' skip='${SKIP_NORM:-none}'"
fi
echo "Switches    : auto_boot=$AUTO_ON_BOOT interval=${AUTO_MIN_INTERVAL_HOURS}h check=${AUTO_CHECK_INTERVAL_HOURS}h battery>=${AUTO_MIN_BATTERY_PERCENT}% auto_trash=$AUTO_CLEAN_RECYCLE_BIN"
echo "              trash=$CLEAN_RECYCLE_BIN logs=$CLEAN_SYSTEM_LOGS internal=$TRIM_INTERNAL_CACHES external=$CLEAN_EXTERNAL_CACHES"
echo "              thumbs=$CLEAN_THUMBNAILS media=$CLEAN_MEDIA_CACHES recents=$CLEAN_RECENTS_SNAPSHOTS ota=$CLEAN_OTA_LEFTOVERS"
echo "              stale=$CLEAN_STALE_INSTALLS trashed=$CLEAN_MEDIASTORE_TRASH dalvik=$CLEAN_DALVIK_CACHE bugreports=$CLEAN_SHELL_BUGREPORTS"
echo "              low_space=${AUTO_LOW_SPACE_MB}MB low_space_backoff=${AUTO_LOW_SPACE_BACKOFF_HOURS}h auto_skip=${AUTO_SKIP_CATEGORIES:-none}"
echo "              retention=stale_${STALE_RETENTION_HOURS}h/trash_${TRASH_RETENTION_DAYS}d/logs_${LOG_RETENTION_HOURS}h history_max=${HISTORY_MAX_LINES} log_max=${LOG_MAX_LINES}"
echo "              charging_guard=$AUTO_REQUIRE_CHARGING wifi_guard=$AUTO_ONLY_ON_WIFI quiet_hours=${AUTO_QUIET_START}-${AUTO_QUIET_END} temp_guard=${AUTO_MAX_BATTERY_TEMP_C}C screen_guard=$AUTO_SCREEN_OFF_ONLY notify=$AUTO_NOTIFY"
[ "$LOW_SPACE_TRIGGERED" = 1 ] && echo "Trigger     : low-space (free below ${AUTO_LOW_SPACE_MB} MB; minimum interval bypassed)"
if [ "$MODE" = "auto" ] && [ "$RUN_TRIGGER" != "low_space" ] && [ "$AUTO_LOW_SPACE_BACKOFF_HOURS" -gt 0 ]; then
  _rh_low_last="$(low_space_last_epoch)"
  _rh_now="$(date +%s 2>/dev/null)"
  case "$_rh_now" in ''|*[!0-9]*) _rh_now=0 ;; esac
  if [ "$_rh_low_last" -gt 0 ] && [ "$_rh_now" -lt $((_rh_low_last + AUTO_LOW_SPACE_BACKOFF_HOURS * 3600)) ]; then
    _rh_left=$((_rh_low_last + AUTO_LOW_SPACE_BACKOFF_HOURS * 3600 - _rh_now))
    echo "Backoff     : low-space early trigger cooling down (${_rh_left}s left; using normal interval logic)"
  fi
fi
[ "$DRY_RUN" = 1 ] && echo "Mode        : DRY RUN - nothing will be deleted"
echo "Free before : $(human_kb "$BEFORE_KB")"
echo "Found       : trash=$(human_kb "$RECYCLE_KB") logs=$(human_kb "$LOGS_KB") ext_cache=$(human_kb "$EXT_CACHE_KB") thumbnails=$(human_kb "$THUMBS_KB") media_cache=$(human_kb "$MEDIA_CACHE_KB") recents=$(human_kb "$RECENTS_KB") ota=$(human_kb "$OTA_KB") stale_installs=$(human_kb "$STALE_KB") internal_cache=$(human_kb "$INT_CACHE_BEFORE_KB") trashed=$(human_kb "$TRASHED_KB") dalvik=$(human_kb "$DALVIK_KB") bugreports=$(human_kb "$BUGREPORTS_KB")"

POTENTIAL_KB=0
CLEANED_KB=0
ACT_TRASH_KB=0
ACT_LOGS_KB=0
ACT_EXT_KB=0
ACT_THUMBS_KB=0
ACT_MEDIA_KB=0
ACT_RECENTS_KB=0
ACT_OTA_KB=0
ACT_STALE_KB=0
ACT_INTERNAL_KB=0
ACT_DALVIK_KB=0
ACT_TRASHED_KB=0
ACT_BUGREPORTS_KB=0

# --- 1. vivo recycle bins (all media users) --------------------------------

if [ "$MODE" = "auto" ] && ! is_on "$AUTO_CLEAN_RECYCLE_BIN"; then
  echo "[--] Trash skipped in auto mode (AUTO_CLEAN_RECYCLE_BIN=0); use Action or enable it to clear trash automatically"
elif ! cat_selected trash; then
  echo "[--] Trash skipped (not selected by --only/--skip)"
elif ! is_on "$CLEAN_RECYCLE_BIN"; then
  echo "[--] Trash skipped (CLEAN_RECYCLE_BIN=0)"
elif is_auto_skipped trash; then
  echo "[--] Vivo trash bins skipped (AUTO_SKIP_CATEGORIES)"
elif [ "$DRY_RUN" = 1 ]; then
  POTENTIAL_KB=$((POTENTIAL_KB + RECYCLE_KB))
  echo "[DRY] Would empty Vivo trash bins (keeps .nomedia): $(human_kb "$RECYCLE_KB")"
else
  clear_recycle_bins
  ACT_TRASH_KB="$RECYCLE_KB"
  CLEANED_KB=$((CLEANED_KB + RECYCLE_KB))
  echo "[OK] Vivo trash bins emptied (keeps .nomedia): $(human_kb "$RECYCLE_KB")"
fi

# --- 2. system logs, crash dumps, ANR, tombstones --------------------------

if ! cat_selected logs; then
  echo "[--] System logs skipped (not selected by --only/--skip)"
elif is_auto_skipped logs; then
  echo "[--] System logs skipped (AUTO_SKIP_CATEGORIES)"
elif is_on "$CLEAN_SYSTEM_LOGS"; then
  if [ "$DRY_RUN" = 1 ]; then
    POTENTIAL_KB=$((POTENTIAL_KB + LOGS_KB))
    if [ "$LOG_RETENTION_HOURS" -gt 0 ]; then
      echo "[DRY] Would clear system logs / crash dumps / ANR / tombstones older than ${LOG_RETENTION_HOURS}h: $(human_kb "$LOGS_KB")"
    else
      echo "[DRY] Would clear system logs / crash dumps / ANR (tombstones older than ${STALE_RETENTION_HOURS}h only): $(human_kb "$LOGS_KB")"
    fi
  else
    clear_logs
    ACT_LOGS_KB="$LOGS_KB"
    CLEANED_KB=$((CLEANED_KB + LOGS_KB))
    if [ "$LOG_RETENTION_HOURS" -gt 0 ]; then
      echo "[OK] System logs / crash dumps / ANR / tombstones older than ${LOG_RETENTION_HOURS}h cleared: $(human_kb "$LOGS_KB")"
    else
      echo "[OK] System logs / crash dumps / ANR cleared (tombstones older than ${STALE_RETENTION_HOURS}h only): $(human_kb "$LOGS_KB")"
    fi
  fi
else
  echo "[--] System logs skipped (CLEAN_SYSTEM_LOGS=0)"
fi

# --- 3. external app cache folders (all media users) -----------------------

if ! cat_selected external; then
  echo "[--] External app caches skipped (not selected by --only/--skip)"
elif is_auto_skipped external; then
  echo "[--] External app caches skipped (AUTO_SKIP_CATEGORIES)"
elif is_on "$CLEAN_EXTERNAL_CACHES"; then
  if [ "$DRY_RUN" = 1 ]; then
    POTENTIAL_KB=$((POTENTIAL_KB + EXT_CACHE_KB))
    echo "[DRY] Would clear external app cache folders: $(human_kb "$EXT_CACHE_KB")"
  else
    clear_external_caches
    ACT_EXT_KB="$EXT_CACHE_KB"
    CLEANED_KB=$((CLEANED_KB + EXT_CACHE_KB))
    echo "[OK] External app caches cleared: $(human_kb "$EXT_CACHE_KB")"
  fi
else
  echo "[--] External app caches skipped (CLEAN_EXTERNAL_CACHES=0)"
fi

# --- 4. media thumbnails (all media users) ---------------------------------

if ! cat_selected thumbs; then
  echo "[--] Media thumbnails skipped (not selected by --only/--skip)"
elif is_auto_skipped thumbs; then
  echo "[--] Media thumbnails skipped (AUTO_SKIP_CATEGORIES)"
elif is_on "$CLEAN_THUMBNAILS"; then
  if [ "$DRY_RUN" = 1 ]; then
    POTENTIAL_KB=$((POTENTIAL_KB + THUMBS_KB))
    echo "[DRY] Would clear media .thumbnails caches: $(human_kb "$THUMBS_KB")"
  else
    clear_thumbnails
    ACT_THUMBS_KB="$THUMBS_KB"
    CLEANED_KB=$((CLEANED_KB + THUMBS_KB))
    echo "[OK] Media thumbnail caches cleared: $(human_kb "$THUMBS_KB")"
  fi
else
  echo "[--] Media thumbnails skipped (CLEAN_THUMBNAILS=0)"
fi

# --- 5. media transform caches (.transforms, .picker_transcoded) -----------

if ! cat_selected media; then
  echo "[--] Media transform caches skipped (not selected by --only/--skip)"
elif is_auto_skipped media; then
  echo "[--] Media transform caches skipped (AUTO_SKIP_CATEGORIES)"
elif is_on "$CLEAN_MEDIA_CACHES"; then
  if [ "$DRY_RUN" = 1 ]; then
    POTENTIAL_KB=$((POTENTIAL_KB + MEDIA_CACHE_KB))
    echo "[DRY] Would clear media transform/picker caches: $(human_kb "$MEDIA_CACHE_KB")"
  else
    clear_media_caches
    ACT_MEDIA_KB="$MEDIA_CACHE_KB"
    CLEANED_KB=$((CLEANED_KB + MEDIA_CACHE_KB))
    echo "[OK] Media transform/picker caches cleared: $(human_kb "$MEDIA_CACHE_KB")"
  fi
else
  echo "[--] Media transform caches skipped (CLEAN_MEDIA_CACHES=0)"
fi

# --- 6. recent-task thumbnail snapshots ------------------------------------

if ! cat_selected recents; then
  echo "[--] Recents snapshots skipped (not selected by --only/--skip)"
elif is_auto_skipped recents; then
  echo "[--] Recents snapshots skipped (AUTO_SKIP_CATEGORIES)"
elif is_on "$CLEAN_RECENTS_SNAPSHOTS"; then
  if [ "$DRY_RUN" = 1 ]; then
    POTENTIAL_KB=$((POTENTIAL_KB + RECENTS_KB))
    echo "[DRY] Would clear recents thumbnails/snapshots: $(human_kb "$RECENTS_KB")"
  else
    clear_recents
    ACT_RECENTS_KB="$RECENTS_KB"
    CLEANED_KB=$((CLEANED_KB + RECENTS_KB))
    echo "[OK] Recents thumbnails/snapshots cleared: $(human_kb "$RECENTS_KB")"
  fi
else
  echo "[--] Recents snapshots skipped (CLEAN_RECENTS_SNAPSHOTS=0)"
fi

# --- 7. stale OTA staging leftovers (older than STALE_RETENTION_HOURS) -----

if ! cat_selected ota; then
  echo "[--] OTA staging leftovers skipped (not selected by --only/--skip)"
elif is_auto_skipped ota; then
  echo "[--] OTA staging leftovers skipped (AUTO_SKIP_CATEGORIES)"
elif is_on "$CLEAN_OTA_LEFTOVERS"; then
  if [ "$DRY_RUN" = 1 ]; then
    POTENTIAL_KB=$((POTENTIAL_KB + OTA_KB))
    echo "[DRY] Would clear OTA staging leftovers older than ${STALE_RETENTION_HOURS}h: $(human_kb "$OTA_KB")"
  else
    clear_ota_leftovers
    ACT_OTA_KB="$OTA_KB"
    CLEANED_KB=$((CLEANED_KB + OTA_KB))
    echo "[OK] OTA staging leftovers older than ${STALE_RETENTION_HOURS}h cleared: $(human_kb "$OTA_KB")"
  fi
else
  echo "[--] OTA staging leftovers skipped (CLEAN_OTA_LEFTOVERS=0)"
fi

# --- 8. stale install sessions (older than STALE_RETENTION_HOURS) ----------

if ! cat_selected stale; then
  echo "[--] Stale install sessions skipped (not selected by --only/--skip)"
elif is_auto_skipped stale; then
  echo "[--] Stale install sessions skipped (AUTO_SKIP_CATEGORIES)"
elif is_on "$CLEAN_STALE_INSTALLS"; then
  if [ "$DRY_RUN" = 1 ]; then
    POTENTIAL_KB=$((POTENTIAL_KB + STALE_KB))
    echo "[DRY] Would clear stale install sessions older than ${STALE_RETENTION_HOURS}h: $(human_kb "$STALE_KB")"
  else
    clear_stale_installs
    ACT_STALE_KB="$STALE_KB"
    CLEANED_KB=$((CLEANED_KB + STALE_KB))
    echo "[OK] Stale install sessions older than ${STALE_RETENTION_HOURS}h cleared: $(human_kb "$STALE_KB")"
  fi
else
  echo "[--] Stale install sessions skipped (CLEAN_STALE_INSTALLS=0)"
fi

# --- 9. internal app caches (PackageManager + app clone / other users) -----

if ! cat_selected internal; then
  echo "[--] Internal app cache trim skipped (not selected by --only/--skip)"
elif is_auto_skipped internal; then
  echo "[--] Internal app cache trim skipped (AUTO_SKIP_CATEGORIES)"
elif is_on "$TRIM_INTERNAL_CACHES"; then
  if [ "$DRY_RUN" = 1 ]; then
    POTENTIAL_KB=$((POTENTIAL_KB + INT_CACHE_BEFORE_KB))
    echo "[DRY] Would trim internal app caches (all users): $(human_kb "$INT_CACHE_BEFORE_KB")"
  else
    TRIM_MSG=""
    if [ -z "$ROOT" ]; then
      if command -v cmd >/dev/null 2>&1; then
        TRIM_MSG="$(cmd package trim-caches 1099511627776 internal 2>&1)"
      elif command -v pm >/dev/null 2>&1; then
        TRIM_MSG="$(pm trim-caches 1099511627776 internal 2>&1)"
      fi
    fi
    clear_secondary_user_caches
    INT_CACHE_AFTER_KB="$(cache_roots_kb)"
    INT_FREED_KB=$((INT_CACHE_BEFORE_KB - INT_CACHE_AFTER_KB))
    [ "$INT_FREED_KB" -lt 0 ] && INT_FREED_KB=0
    ACT_INTERNAL_KB="$INT_FREED_KB"
    CLEANED_KB=$((CLEANED_KB + INT_FREED_KB))
    TRIM_MSG="$(printf '%s' "$TRIM_MSG" | tr '\n' ' ' | sed 's/[[:space:]]*$//')"
    echo "[OK] Internal app caches trimmed (all users): $(human_kb "$INT_FREED_KB") removed${TRIM_MSG:+ [$TRIM_MSG]}"
  fi
else
  echo "[--] Internal app cache trim skipped (TRIM_INTERNAL_CACHES=0)"
fi

# --- 10. dalvik-cache (optional, off by default) ---------------------------

if ! cat_selected dalvik; then
  echo "[--] Dalvik cache skipped (not selected by --only/--skip)"
elif is_auto_skipped dalvik; then
  echo "[--] Dalvik cache skipped (AUTO_SKIP_CATEGORIES)"
elif is_on "$CLEAN_DALVIK_CACHE"; then
  if [ "$DRY_RUN" = 1 ]; then
    POTENTIAL_KB=$((POTENTIAL_KB + DALVIK_KB))
    echo "[DRY] Would clear dalvik-cache (regenerated; slower next boot): $(human_kb "$DALVIK_KB")"
  else
    clear_dir "$DALVIK_DIR"
    ACT_DALVIK_KB="$DALVIK_KB"
    CLEANED_KB=$((CLEANED_KB + DALVIK_KB))
    echo "[OK] Dalvik cache cleared (regenerated; reboot recommended): $(human_kb "$DALVIK_KB")"
  fi
else
  echo "[--] Dalvik cache skipped (CLEAN_DALVIK_CACHE=0; optional, slower next boot)"
fi

# --- 11. stale MediaStore trash (optional, off by default) -----------------

if ! cat_selected trashed; then
  echo "[--] MediaStore trash skipped (not selected by --only/--skip)"
elif is_auto_skipped trashed; then
  echo "[--] MediaStore trash skipped (AUTO_SKIP_CATEGORIES)"
elif is_on "$CLEAN_MEDIASTORE_TRASH"; then
  if [ "$DRY_RUN" = 1 ]; then
    POTENTIAL_KB=$((POTENTIAL_KB + TRASHED_KB))
    echo "[DRY] Would clear stale MediaStore .trashed-* files older than ${TRASH_RETENTION_DAYS} days: $(human_kb "$TRASHED_KB")"
  else
    clear_mediastore_trash
    ACT_TRASHED_KB="$TRASHED_KB"
    CLEANED_KB=$((CLEANED_KB + TRASHED_KB))
    echo "[OK] Stale MediaStore trash older than ${TRASH_RETENTION_DAYS} days cleared: $(human_kb "$TRASHED_KB")"
  fi
else
  echo "[--] MediaStore trash skipped (CLEAN_MEDIASTORE_TRASH=0; optional)"
fi

# --- 12. stale shell bugreports (optional, off by default) -----------------

if ! cat_selected bugreports; then
  echo "[--] Shell bugreports skipped (not selected by --only/--skip)"
elif is_auto_skipped bugreports; then
  echo "[--] Shell bugreports skipped (AUTO_SKIP_CATEGORIES)"
elif is_on "$CLEAN_SHELL_BUGREPORTS"; then
  if [ "$DRY_RUN" = 1 ]; then
    POTENTIAL_KB=$((POTENTIAL_KB + BUGREPORTS_KB))
    echo "[DRY] Would clear shell bugreports older than ${STALE_RETENTION_HOURS}h: $(human_kb "$BUGREPORTS_KB")"
  else
    clear_bugreports
    ACT_BUGREPORTS_KB="$BUGREPORTS_KB"
    CLEANED_KB=$((CLEANED_KB + BUGREPORTS_KB))
    echo "[OK] Shell bugreports older than ${STALE_RETENTION_HOURS}h cleared: $(human_kb "$BUGREPORTS_KB")"
  fi
else
  echo "[--] Shell bugreports skipped (CLEAN_SHELL_BUGREPORTS=0; optional)"
fi

# --- finish ----------------------------------------------------------------

AFTER_KB="$(free_kb)"
if [ "$DRY_RUN" = 1 ]; then
  echo "Free now    : $(human_kb "$AFTER_KB")"
  echo "Potential   : $(human_kb "$POTENTIAL_KB") (dry run; nothing deleted)"
  echo "Not touched : app data/files, Android/obb, media outside trash, /data/local, /data/adb, installed apps, system/vendor"
  echo "=== done (dry run) ==="
  exit 0
fi

mkdir -p "$ROOT/data/adb" 2>/dev/null
_finish_now="$(date +%s 2>/dev/null)"
case "$_finish_now" in ''|*[!0-9]*) _finish_now="" ;; esac
if [ -n "$_finish_now" ]; then
  printf '%s\n' "$_finish_now" > "$STAMP" 2>/dev/null
  if [ "$MODE" = "auto" ] && [ "$RUN_TRIGGER" = "low_space" ]; then
    printf '%s\n' "$_finish_now" > "$LOW_SPACE_STAMP" 2>/dev/null
  fi
else
  date +%s > "$STAMP" 2>/dev/null
  if [ "$MODE" = "auto" ] && [ "$RUN_TRIGGER" = "low_space" ]; then
    date +%s > "$LOW_SPACE_STAMP" 2>/dev/null
  fi
fi
append_history
notify_auto

echo "Free after  : $(human_kb "$AFTER_KB") (before: $(human_kb "$BEFORE_KB"), df delta: $(human_kb $((AFTER_KB - BEFORE_KB))))"
echo "Cleaned     : $(human_kb "$CLEANED_KB") estimated from target sizes; open logs may free space after reboot"
echo "History     : $HISTORY"
echo "Not touched : app data/files, Android/obb, media outside trash, /data/local, /data/adb, installed apps, system/vendor"
echo "=== done ==="
