#!/system/bin/sh
# OriginOS Storage Cleaner - KernelSU Action button: run cleanup now and show report.

MODDIR="${0%/*}"
case "$MODDIR" in
  "$0"|"") MODDIR="/data/adb/modules/vivo_storage_cleaner" ;;
esac
[ -f "$MODDIR/clean.sh" ] || MODDIR="/data/adb/modules/vivo_storage_cleaner"

if [ ! -f "$MODDIR/clean.sh" ]; then
  echo "! clean.sh not found. Reinstall the OriginOS Storage Cleaner module."
  exit 1
fi

exec sh "$MODDIR/clean.sh" --action "$@"
