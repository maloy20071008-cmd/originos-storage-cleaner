#!/system/bin/sh
# Vivo Storage Cleaner - KernelSU / Magisk installer
# Pure script module: no system files are mounted or modified.

command -v ui_print >/dev/null 2>&1 || ui_print() { echo "$1"; }
command -v abort >/dev/null 2>&1 || abort() { echo "$1" >&2; exit 1; }
if ! command -v set_perm >/dev/null 2>&1; then
  set_perm() { chmod "$4" "$1" 2>/dev/null; }
fi

ROOT="${VSC_TEST_ROOT:-}"
case "$ROOT" in
  /*) ROOT="${ROOT%/}" ;;
  *) ROOT="" ;;
esac
ADB_DIR="$ROOT/data/adb"
CONF="$ADB_DIR/vivo_storage_cleaner.conf"

MODDIR="${MODPATH:-${0%/*}}"
if [ ! -f "$MODDIR/device.sh" ]; then
  _self_dir="${0%/*}"
  if [ -f "$_self_dir/device.sh" ]; then
    MODDIR="$_self_dir"
  fi
fi
if [ ! -f "$MODDIR/device.sh" ] || [ ! -f "$MODDIR/models.db" ] || [ ! -f "$MODDIR/default.conf" ]; then
  abort "! device.sh / models.db / default.conf missing from the module package; reinstall."
fi

VSC_SELF_DIR="$MODDIR"
. "$MODDIR/device.sh"
vsc_device_init

ui_print "=============================================================="
ui_print " Vivo Storage Cleaner v2.0.0"
ui_print " Universal safe cleaner for vivo / iQOO devices"
ui_print " Device catalog: $VSC_DB_TOTAL models (offline vivoota snapshot)"
ui_print "=============================================================="

# Hard guard: this module is only for vivo / iQOO devices.
if [ "$VSC_IS_VIVO" != 1 ]; then
  ui_print "! Unsupported device detected."
  ui_print "  brand=${VSC_DEV_BRAND:-unknown} manufacturer=${VSC_DEV_MANUFACTURER:-unknown} model=${VSC_DEV_MODEL:-unknown}"
  ui_print "  This module supports vivo and iQOO devices only."
  abort "! Installation aborted: not a vivo / iQOO device."
fi

ui_print "- Device: $(vsc_device_summary) [$(vsc_device_ids)]"
ui_print "- Firmware: $(vsc_firmware_summary)"
if [ "$VSC_CAT_MATCHED" = 1 ]; then
  ui_print "- Catalog match: $VSC_CAT_ID ($VSC_CAT_BRAND, $(vsc_region_name "$VSC_CAT_REGION"))"
  ui_print "  Latest OTA in snapshot: ${VSC_CAT_LATEST:-unknown}"
else
  ui_print "- Catalog match: not listed in snapshot (device props identify it as vivo/iQOO)"
fi

if [ ! -f "$CONF" ]; then
  mkdir -p "$ADB_DIR" 2>/dev/null
  cp "$MODDIR/default.conf" "$CONF" 2>/dev/null
  chmod 600 "$CONF" 2>/dev/null
  chown 0:0 "$CONF" 2>/dev/null
  ui_print "- Created default config: $CONF"
else
  ui_print "- Existing config kept: $CONF (new options use safe defaults)"
fi

set_perm "$MODDIR/clean.sh" 0 0 0755
set_perm "$MODDIR/action.sh" 0 0 0755
set_perm "$MODDIR/service.sh" 0 0 0755
set_perm "$MODDIR/customize.sh" 0 0 0755
set_perm "$MODDIR/device.sh" 0 0 0644
set_perm "$MODDIR/models.db" 0 0 0644
set_perm "$MODDIR/default.conf" 0 0 0644
set_perm "$MODDIR/module.prop" 0 0 0644
set_perm "$MODDIR/skip_mount" 0 0 0644

ui_print "- Installed clean.sh, device.sh, models.db, default.conf, action.sh, service.sh"
ui_print "- WebUI: KernelSU Manager -> module -> open WebUI (webroot/index.html)"
ui_print "  (dashboard, scan, custom clean, per-category clean, settings editor, cache inspector,"
ui_print "   stats/history/log, diagnostics copy, config backup/restore; EN/ZH/RU/VI languages)"
ui_print "- Cleans:"
ui_print "    * Vivo trash bins .vivoFileRecycleBin + Recycle (all users, keeps .nomedia)"
ui_print "    * Internal app caches via PackageManager + app clone / secondary user caches"
ui_print "    * External app caches under Android/data and Android/media (skip list supported)"
ui_print "    * System / Vivo / MTK logs, crash dumps, ANR, tombstones, dropbox"
ui_print "    * Media .thumbnails, .transforms and .picker_transcoded caches (all users)"
ui_print "    * Recent-task snapshots (regenerated automatically)"
ui_print "    * Stale OTA staging files and unfinished install sessions (default >24h)"
ui_print "    * Optional dalvik-cache wipe, stale MediaStore trash (default >30 days)"
ui_print "      and stale shell bugreports, all off by default"
ui_print "- Auto mode: after boot + periodic checks, 72h interval, battery guard,"
ui_print "  charging-only guard, Wi-Fi-only guard, quiet-hours window, battery-temp"
ui_print "  guard, screen-off-only guard, optional low-space trigger with cooldown,"
ui_print "  auto-skip categories, summary notification and stale-safe cleanup lock;"
ui_print "  skips trash by default."
ui_print "- Action button: cleans now (including trash) and prints a size report."
ui_print "- CLI: --dry-run | --info | --status | --history | --log | --top-caches"
ui_print "       --stats | --clear-history | --doctor | --auto-check | --why-auto"
ui_print "       --support-bundle | --json | --only=LIST | --skip=LIST"
ui_print "       --get-config | --set-config K=V | --reset-config"
ui_print "       --export-config | --import-config FILE|-"
ui_print "- Not touched: app data/files, Android/obb, media outside trash,"
ui_print "  /data/local, /data/adb, installed apps, system/vendor"
ui_print "- Reboot to activate. Config: $CONF"
