# Vivo Storage Cleaner

**A safe, pure-script KernelSU module that frees the storage behind OriginOS's "Other files" and "Other system resources" categories — without touching your real files or app data — with a built-in multilingual WebUI.**

Universal for **vivo and iQOO** phones. It bundles an offline catalog of **667 vivo/iQOO devices** built from [vivoota.vercel.app](https://vivoota.vercel.app/) to identify the device and its newest known firmware, and it **refuses to install or run on any other brand**. No model-specific hardcoding, no system overlay, no meta-mount module needed.

![Device](https://img.shields.io/badge/device-vivo%20%2F%20iQOO%20(667%20models)-1f6feb)
![OS](https://img.shields.io/badge/OS-OriginOS%20%2F%20Funtouch%20%2F%20Android%208%2B-1f6feb)
![Root](https://img.shields.io/badge/root-KernelSU-8957e5)
![Version](https://img.shields.io/badge/version-v2.0.0-2ea043)
![License](https://img.shields.io/badge/license-MIT-2ea043)

## Download

Grab the latest flashable zip from [GitHub Releases](https://github.com/maloy20071008-cmd/originos-storage-cleaner/releases) (`vivo_storage_cleaner_v2.0.0.zip`, `versionCode 200`), or build from source:

```sh
git clone https://github.com/maloy20071008-cmd/originos-storage-cleaner.git
cd originos-storage-cleaner
./scripts/build.sh
```

Output: `dist/vivo_storage_cleaner_v2.0.0.zip` (`versionCode 200`).

Module id: `vivo_storage_cleaner` · module name: `Vivo Storage Cleaner` · author: `Void`.

## Features

- **12 cleanup categories** across all media/app users (primary, App clone `999`, work profiles): vivo recycle bins, system/vivo/MTK logs, external app caches, media thumbnails, media transform caches, recent-task snapshots, stale OTA staging, stale install sessions, internal app caches, plus optional dalvik cache, MediaStore trash and shell bugreports.
- **Offline multilingual WebUI** (`module/webroot/`): English, 简体中文, Русский, Tiếng Việt; Dashboard, Clean, Settings and Activity tabs; scans, per-category cleaning, settings editor for all 33 keys, cache inspector, auto-check and diagnostics with copy/export, support bundle export, config backup/restore, history summary/export, storage trend chart and log export. No CDN, network calls or build step.
- **v2.0.0 automation and diagnostics**: age-based log retention (`LOG_RETENTION_HOURS`) with age-filtered tombstones (fresh crash tombstones are never wiped wholesale and only the newest 32 tombstone files are kept), read-only `--auto-check` / `--why-auto` explanations, low-space cooldown (`AUTO_LOW_SPACE_BACKOFF_HOURS`), a storage trend card in Activity, support bundles (`--support-bundle`), and a faster WebUI (cached settings validation, change-guarded DOM updates, reduced blur/animation cost).
- **Automatic cleanup** via `service.sh`: boot check + periodic checks, minimum interval, low-space early trigger, battery/charging/Wi-Fi/quiet-hours/battery-temperature/screen-off guards, auto-skip list, optional notification, and a stale-safe cleanup lock. Auto runs skip trash by default; manual Action/WebUI runs empty it.
- **Diagnostics & automation CLI**: `--json` output for read modes, `--only`/`--skip`, `--doctor` (21 checks), `--auto-check`/`--why-auto`, `--support-bundle`, `--stats`, `--top-caches`, `--clear-history`, `--get-config`/`--set-config`/`--reset-config`, `--export-config`/`--import-config`.
- **Safe by design**: explicit location allowlist, read-only dry-run scan, never touches real media/app data, rejects non-vivo/iQOO devices, pure shell (toybox and BusyBox ash compatible), no system overlay, and no webroot permission/SELinux changes.
- **Offline 667-device vivo/iQOO catalog** (`module/models.db`) for device identification and newest known firmware; catalog misses are still supported via vivo props.

## What it cleans

| # | Category | Default | Notes |
|---|---|---|---|
| 1 | vivo recycle bins | `CLEAN_RECYCLE_BIN=1` (auto run skips unless `AUTO_CLEAN_RECYCLE_BIN=1`) | Empties `.vivoFileRecycleBin` and `Recycle` for all media users, keeps `.nomedia`; force-stops vivo file managers first so `fm_recycle.db` is not left open. |
| 2 | System / vivo / MTK logs | `CLEAN_SYSTEM_LOGS=1` | Contents of `/data/log_temp`, `logData`, `aee_exp`, `vlog`, `anr`, `system/dropbox`, `log`, `log_wifi_temp`, `logIface`, `logsystem_tmp`, `bbklog`, `syslog`, `vivodump`, `lcm_dump`, `debuglogger`, `core`, `ramdump`, `mtklog`, `mobilelog`, `boottime`, `sflog`. With `LOG_RETENTION_HOURS=0` (default) those directories are wiped, but `/data/tombstones` is special: only regular tombstone files older than `STALE_RETENTION_HOURS` (default 24 h) are removed, and the newest **32** regular tombstone files are always kept (oldest extras beyond 32 are deleted oldest-first); fresh tombstones within the cap and the directory itself are kept. With `LOG_RETENTION_HOURS>0` only regular files older than that many hours are measured and removed (tombstones included), newer files are kept and directories stay in place, and the newest 32 tombstones are still kept. |
| 3 | External app caches | `CLEAN_EXTERNAL_CACHES=1` | Only `cache/` inside `Android/data/<pkg>` and `Android/media/<pkg>` for every media user; keeps `files`, `code_cache`, `no_backup`, `obb`. Honors `EXTERNAL_CACHE_SKIP`. |
| 4 | Media thumbnails | `CLEAN_THUMBNAILS=1` | Every `.thumbnails` directory under each media user (keeps `.nomedia`). |
| 5 | Media transform caches | `CLEAN_MEDIA_CACHES=1` | `.transforms` and `.picker_transcoded` under each media user (keeps `.nomedia`). |
| 6 | Recent-task snapshots | `CLEAN_RECENTS_SNAPSHOTS=1` | `/data/system_ce/<user>/snapshots` and `activity_snapshots` (regenerated by Android). |
| 7 | Stale OTA staging | `CLEAN_OTA_LEFTOVERS=1` | Entries older than `STALE_RETENTION_HOURS` (default 24 h) in `/data/ota_package` and `/data/ota`; fresh files are kept. |
| 8 | Stale install sessions | `CLEAN_STALE_INSTALLS=1` | Entries older than `STALE_RETENTION_HOURS` (default 24 h) in `/data/incremental`, `/data/app-staging` and `/data/app/vmdl*.tmp`; active/fresh sessions and installed apps are kept. |
| 9 | Internal app caches | `TRIM_INTERNAL_CACHES=1` | `cmd package trim-caches 1099511627776 internal` (fallback `pm`) for user `0`, plus direct clearing of `cache/` under `/data/user/<id>` and `/data/user_de/<id>` for app clone `999` and other secondary users. Keeps `files`/`code_cache`. |
| 10 | Dalvik cache (optional) | `CLEAN_DALVIK_CACHE=0` | Off by default. Wiping `/data/dalvik-cache` makes the next boot slower while Android rebuilds optimized code. |
| 11 | MediaStore trash (optional) | `CLEAN_MEDIASTORE_TRASH=0` | Off by default. Removes `.trashed-*` files older than `TRASH_RETENTION_DAYS` (default 30 days, `-mmin +43200`) under the media users. Fresh trashed items are kept. |
| 12 | Shell bugreports (optional) | `CLEAN_SHELL_BUGREPORTS=0` | Off by default. Removes entries older than `STALE_RETENTION_HOURS` (default 24 h) in `com.android.shell/files/bugreports` under `/data/user_de/0` and `/data/user/0`. Fresh archives are kept. |

### Not touched

- Photos, videos and documents outside the recycle bins
- App databases and app `files` / `shared_prefs` / `code_cache` / `no_backup`
- `Android/obb`
- `/data/vivo-common` (contains `GalleryHiddenAlbum`), `/data/bbkcore` (config XML), `/data/anchor` (audio DBs), `/data/mdlog`, `/data/connsyslog`, `/data/vivo-updater`, `/data/cota`
- `/data/local`, `/data/local/tmp`, `/data/adb` (only this module's own config, last-run stamp, low-space stamp, history, log and cleanup lock are written there), installed APKs in `/data/app`, and all system/vendor partitions
- Any other brand's device (the module aborts installation and exits at runtime)

## Measured on the iQOO Z10x (Global, `PD2445F_EX`, Android 16)

Read-only dry-run before cleaning, including the App clone user `999`:

| Target | Measured | Category |
|---|---:|---|
| `.vivoFileRecycleBin` + `Recycle` | 8.94 GiB | vivo trash |
| Internal app caches (user `0` + `999`) | 1.72 GB | PackageManager + secondary users |
| External caches (`Android/data` + `Android/media`, all users) | 437.1 MB | Cache folders |
| Logs / crash dumps / vivo + MTK logs | 421.6 MB | Log dirs |
| Stale install sessions (`/data/incremental`, 2026-12-23 leftover) | 101.3 MB | >24 h install sessions |
| Media `.thumbnails` | 13.9 MB | Thumbnails |
| Recent-task snapshots | 6.6 MB | Recents |
| Media `.transforms` / `.picker_transcoded` | 668 KB | Media caches |
| Stale OTA staging | 8 KB | OTA leftovers |
| **Default total (Action button / Dashboard Clean now, dalvik off)** | **≈ 11.6 GiB (~12.5 GB decimal)** | |
| `/data/dalvik-cache` (optional, off) | 337.8 MB | Rebuilt next boot |

That means the OriginOS "Other files — 9.75 GB" figure on the Z10x was almost entirely **deleted files sitting in vivo's recycle bins**. The rest of "Other system resources" is mostly real data (`/data/data`, `/data/local/antigem`, `/data/local/tmp`, `/data/app`, `/data/adb`) which this module deliberately leaves alone.

## Install

1. Download `vivo_storage_cleaner_v2.0.0.zip` from Releases (or build it from source).
2. Flash it in KernelSU Manager (or another KernelSU/Magisk-compatible module installer). No mount meta-module is required.
3. On a non-vivo/iQOO device the installer prints the detected brand/model and **aborts** before creating any config.
4. Reboot once so KernelSU registers the module and `service.sh` can run.
5. Tap the module's **Action** button to clean now (including trash) and see a size report, or open the module's **WebUI** for dashboard, scan, per-category cleaning, settings and activity.

The installer does not touch webroot permissions or SELinux labels; KernelSU Manager handles `webroot/` access itself.

### WebUI

Open **KernelSU Manager → module card → WebUI**. The page is plain offline HTML/CSS/JS (`module/webroot/index.html`, `style.css`, `app.js`) and talks to the cleanup engine only through KernelSU's JS bridge (`ksu.exec`, `ksu.toast`, `ksu.moduleInfo`, `ksu.exit`). It finds the module directory from `ksu.moduleInfo().moduleDir`, falling back to `/data/adb/modules/vivo_storage_cleaner`.

The header has a **language selector** (English, 简体中文, Русский, Tiếng Việt). Switching language updates `document.documentElement.lang`, all static labels (tabs, buttons, aria-labels, titles), the current tab and future modals/toasts without reloading; the choice persists in `localStorage` under `vsc_lang`. English is the fallback for unknown saved values or missing translations.

- **Dashboard** — device, catalog match and newest known OTA, storage bar with free/used/total across detected media users, battery level + temperature (`Battery 24.5°C`), an automation summary (interval, check interval, battery guard, charging-only chip, Wi-Fi-only chip, quiet-hours window chip, `Temp guard 35°C`, `Screen off only`, `Notify ON`, auto trash, low-space threshold, low-space cooldown and last low-space run chips, auto-skip list, retention values, log-retention chip, history/log cap chip, active optional features including `Bugreports ON`), last run, history count, log status. **Scan now** runs a read-only dry-run and shows potential space; **Clean now** runs `clean.sh --action` (every enabled category, including trash when enabled) after a confirm modal. The **Diagnostics** card has three read-only actions: **Auto check** runs `--auto-check --json` and opens a modal showing Would run/Would skip, reason, trigger, blocked-by, last run, next eligible time, low-space threshold/free space/backoff state, guard chips (battery, charging, Wi-Fi, quiet hours, temperature, screen, lock), collapsible raw JSON and **Copy text** / **Copy JSON**; **Run diagnostics** runs `--doctor --json` and opens a diagnostics modal with `ok N` / `warn N` / `fail N` / `Healthy` (or `Needs attention`) chips, one row per check (21 checks, colored by status), a collapsible **Raw JSON** view, and **Copy text** / **Copy JSON** buttons; **Support bundle** runs `--support-bundle --json` and opens a shareable summary modal (version, doctor health, auto-check decision, config/history/log sizes, device/firmware, generated time) with **Copy text** (`--support-bundle`), **Copy JSON** and **Download JSON** (`vivo-storage-cleaner-support-YYYYMMDD-HHMMSS.json`, falling back to inline JSON when downloads are unavailable). Modal buttons keep the dialog open; clipboard failures fall back to a hidden textarea and then a toast.
- **Clean** — the 12 categories with sizes from the latest full read-only scan. Only categories enabled in Settings can be checked; switch-off rows are disabled and badged (`Off in Settings`), dalvik, MediaStore trash and shell bugreports carry extra warning badges (the MediaStore badge and category label/description reflect `TRASH_RETENTION_DAYS`; OTA/stale and bugreports descriptions reflect `STALE_RETENTION_HOURS`; the logs category label/description switch to `(>Nh)` / older-than wording when `LOG_RETENTION_HOURS>0`; otherwise the description notes that tombstones are age-filtered and capped at the 32 newest files). Each row has its own **Clean** button (`aria-label="Clean <label>"`, disabled when the category is off or a task is running) that asks for confirmation and runs `--action --only=<key>`. Includes **Select all**, **Select none**, **Scan**, and **Clean selected** (`--action --only=<checked keys>`). Confirmation warns before emptying trash, wiping dalvik cache, or deleting MediaStore trash (showing the configured retention window) and tells you when stale shell bugreports will be removed; the result modal parses `[OK]` / `[--]` lines and the summary block (`Free before`, `Free after`, `Cleaned`, `History`) and offers a raw-output view. Scans and the cached cache-inspector result are cleared after every clean; scans are also cleared after config save/reset.
- **Settings** — edits all 33 keys in four groups (Automation, Cleanup categories, Retention, Other) using switches, validated numeric/text inputs and a validated category-list input for `AUTO_SKIP_CATEGORIES`, including **Only clean while charging**, **Only clean on Wi-Fi**, **Quiet-hours start/end (hour)** (`0..23`), **Max battery temperature (°C)** (`0..100`), **Only clean while screen is off**, **Notify after auto cleanup**, **Low-space cooldown (hours)** (`0..8760`), **Log retention (hours)** (`0..8760`), **Shell bugreports (optional)** and **History max lines** / **Log max lines** (`1..2000`). Draft edits reuse cached field/error references (no per-keystroke querySelector sweep) and do not re-render the form; text/DOM updates are skipped when unchanged; invalid values show field errors and block saving. **Save changes** sends only changed keys as repeated `--set-config KEY=VALUE` arguments; **Reset defaults** asks for confirmation and runs `--reset-config`. Below the groups is the read-only **Cache inspector**: **Inspect caches** runs `--top-caches=10 --json` with the normal busy overlay, lists package sizes and totals, and each unskipped row has a **Skip package** button that adds the package to the `EXTERNAL_CACHE_SKIP` draft (no backend call until you press Save changes). Failed inspections show an inline banner and a retryable global error while keeping the previous results. Below that, **Config backup & restore** offers **Export config** (runs `--export-config`, downloads `vivo-storage-cleaner-config-YYYYMMDD-HHMMSS.conf`, or shows the config in a modal when downloads are unavailable) and **Import config** (a modal where you paste a backup or choose a file; `.conf` text or the JSON backup is accepted and sent to `clean.sh --import-config - --json` over stdin; success refreshes status, clears scans/cache and shows `Config imported · N options applied`, errors keep the modal open with the backend message).
- **Activity** — a **Storage trend** card charting free space after (or before, if after is missing) the last 20 cleanup-history runs as an inline SVG line/area chart with per-run tooltips, oldest/latest labels, latest free space and net change; a **Cleanup summary** card (`--stats=50 --json`: runs, total freed, average, best run, last run, per-category chips including `Bugreports`), a lazy-loaded list of the last 50 cleanup runs (newest first, per-category chips with zero values hidden, malformed lines shown as raw text) with **All / Manual / Auto** filter buttons (applied client-side to the loaded list), an **Export** button that runs `--history=<HISTORY_MAX_LINES> --json`, filters the result by the selected mode and downloads a JSON payload (`app_version`, `exported_at`, `filter`, `count`, `available`, `lines`, `entries`), and the auto cleanup log tail (last 100 lines). Refresh re-reads all three. **Clear history** asks for confirmation and calls `--clear-history --json`. **Export log** runs `--log=<LOG_MAX_LINES> --json` and downloads `vivo-storage-cleaner-log-YYYYMMDD-HHMMSS.log` (or shows the lines in a modal when downloads are unavailable).

When opened outside KernelSU (for example in a normal browser), the page shows a "KernelSU WebUI bridge unavailable" banner and disables settings and cleanup actions; a static preview of the dashboard is shown (language switching still works). All dynamic values are HTML-escaped before rendering. The WebUI is read-only until you confirm a clean, and it never deletes anything during a scan. Rendering is tuned for WebView responsiveness: tab `innerHTML` writes are guarded against identical markup, dashboard/settings/activity writes use cached DOM element references and text-only updates when values have not changed, and the stylesheet avoids backdrop blur and view/modal fade animations in favor of near-solid surfaces and lighter shadows.

### Action button vs automatic cleanup vs WebUI

- **Action button** (`action.sh` → `clean.sh --action`): always runs immediately, ignores the auto interval and all automatic guards (battery, charging, Wi-Fi, quiet hours, battery temperature, screen-off), and empties vivo trash when `CLEAN_RECYCLE_BIN=1` (default). Extra arguments are passed through, e.g. `action.sh --dry-run`.
- **Automatic cleanup** (`service.sh` → `clean.sh --auto`): waits for `sys.boot_completed=1` plus 30 seconds, then re-checks every `AUTO_CHECK_INTERVAL_HOURS` (default 6 h, `0` = boot only). A run happens only when `AUTO_ON_BOOT=1`, battery is at least `AUTO_MIN_BATTERY_PERCENT` (default 15%, `0` = no guard), the phone is charging when `AUTO_REQUIRE_CHARGING=1` (status `Charging`/`Full`; an unreadable status fails open), Wi-Fi is connected when `AUTO_ONLY_ON_WIFI=1` (unknown/absent state fails open), the local hour is inside `[AUTO_QUIET_START, AUTO_QUIET_END)` when configured (unreadable hour fails open), the battery is not hotter than `AUTO_MAX_BATTERY_TEMP_C` when non-zero (tenths-of-°C from `/sys/class/power_supply/battery/temp` or `BAT0/temp`; unreadable/implausible fails open), the screen is off when `AUTO_SCREEN_OFF_ONLY=1` (`dumpsys power` wakefulness; unknown fails open), and either at least `AUTO_MIN_INTERVAL_HOURS` (default 72 h) have passed since the last run or free space on `/data` is below `AUTO_LOW_SPACE_MB` (default `0` = off; a low-space run bypasses only the minimum interval). A completed non-dry automatic run triggered by low space writes the current epoch to `/data/adb/vivo_storage_cleaner.lowspace` (`LOW_SPACE_STAMP`); with `AUTO_LOW_SPACE_BACKOFF_HOURS` (default `0` = off) above zero, further low-space early triggers are suppressed for that many hours after the recorded low-space run while normal `AUTO_MIN_INTERVAL_HOURS` logic still applies. Dry runs, deferred runs, lock skips, interval-triggered auto runs and manual runs never write the low-space stamp. Use `clean.sh --auto-check` (or `--why-auto`) to see the exact decision, reason, trigger, guards and next eligible time without changing anything. When deferred by any guard (low battery, not charging, Wi-Fi disconnected, outside quiet hours, too hot, screen on), the stamp is not updated so a later check retries. Auto mode **skips the recycle bins** unless `AUTO_CLEAN_RECYCLE_BIN=1`, and skips any category listed in `AUTO_SKIP_CATEGORIES`. Output goes to `/data/adb/modules/vivo_storage_cleaner/clean.log` (or `VSC_LOG_FILE`), trimmed before each check to the newest `LOG_MAX_LINES` lines (default 200, `1..2000`) when it exceeds that cap or 64 KiB. With `AUTO_NOTIFY=1`, a completed auto run posts `Cleaned <size>, free <size>` via `cmd notification post` (tag `vivo_storage_cleaner_auto`, title `Vivo Storage Cleaner`; failures are silent).
- **Cleanup lock** — manual and automatic cleanups take an atomic lock at `/data/adb/vivo_storage_cleaner.lock` (contains `<pid> <mode>`). If another cleanup is running, a manual run prints `[skip] Another cleanup is already running (pid=... mode=...); try again later` and exits `0`; an auto run exits `0` silently without touching the stamp. Locks from dead PIDs or unreadable lock files are recovered; the lock is removed on exit. `--dry-run` and read-only commands never take the lock.
- **Dashboard Clean now** is the same as the Action button (`--action`). **Clean selected** adds `--only=<keys>` so only checked (and enabled) categories run, and each category's **Clean** button runs `--action --only=<key>`. Manual runs always empty trash when trash is selected and enabled, regardless of `AUTO_CLEAN_RECYCLE_BIN`, and ignore `AUTO_SKIP_CATEGORIES`, `AUTO_REQUIRE_CHARGING`, `AUTO_ONLY_ON_WIFI`, the quiet-hours window, `AUTO_MAX_BATTERY_TEMP_C` and `AUTO_SCREEN_OFF_ONLY`.

The auto interval stamp is shared by Action/WebUI clean runs and auto runs, so a manual clean also resets the auto interval.

### CLI

```sh
su -c 'sh /data/adb/modules/vivo_storage_cleaner/clean.sh --dry-run'                 # read-only scan + potential
su -c 'sh /data/adb/modules/vivo_storage_cleaner/clean.sh --dry-run --json'          # machine-readable scan
su -c 'sh /data/adb/modules/vivo_storage_cleaner/clean.sh --action --only=trash,logs' # clean only chosen categories
su -c 'sh /data/adb/modules/vivo_storage_cleaner/clean.sh --action --skip=dalvik,trashed'
su -c 'sh /data/adb/modules/vivo_storage_cleaner/clean.sh --info --json'             # device + catalog match
su -c 'sh /data/adb/modules/vivo_storage_cleaner/clean.sh --status --json'           # device, storage, config, battery, last run, log/history info
su -c 'sh /data/adb/modules/vivo_storage_cleaner/clean.sh --history=50 --json'       # last N history lines (1..2000)
su -c 'sh /data/adb/modules/vivo_storage_cleaner/clean.sh --log=100 --json'          # last N auto log lines (1..2000)
su -c 'sh /data/adb/modules/vivo_storage_cleaner/clean.sh --top-caches=10'           # read-only cache inspector (1..50, default 10)
su -c 'sh /data/adb/modules/vivo_storage_cleaner/clean.sh --top-caches=10 --json'    # cache inspector JSON
su -c 'sh /data/adb/modules/vivo_storage_cleaner/clean.sh --stats=50'                # cleanup statistics from history (1..200, default 200)
su -c 'sh /data/adb/modules/vivo_storage_cleaner/clean.sh --stats=50 --json'         # cleanup statistics JSON
su -c 'sh /data/adb/modules/vivo_storage_cleaner/clean.sh --clear-history'           # delete recorded cleanup history
su -c 'sh /data/adb/modules/vivo_storage_cleaner/clean.sh --clear-history --json'    # clear history JSON
su -c 'sh /data/adb/modules/vivo_storage_cleaner/clean.sh --get-config'              # effective KEY=VALUE lines
su -c 'sh /data/adb/modules/vivo_storage_cleaner/clean.sh --get-config --json'       # 33-key config as JSON
su -c 'sh /data/adb/modules/vivo_storage_cleaner/clean.sh --export-config'           # full config backup (KEY=VALUE + header)
su -c 'sh /data/adb/modules/vivo_storage_cleaner/clean.sh --export-config --json'    # config backup as JSON
su -c 'sh /data/adb/modules/vivo_storage_cleaner/clean.sh --import-config /sdcard/Download/vivo-storage-cleaner-config.conf'
su -c 'sh /data/adb/modules/vivo_storage_cleaner/clean.sh --import-config - < backup.conf'
su -c 'sh /data/adb/modules/vivo_storage_cleaner/clean.sh --doctor'                  # read-only diagnostics (exit 1 on fail)
su -c 'sh /data/adb/modules/vivo_storage_cleaner/clean.sh --doctor --json'           # diagnostics JSON
su -c 'sh /data/adb/modules/vivo_storage_cleaner/clean.sh --auto-check'              # explain whether auto cleanup would run now
su -c 'sh /data/adb/modules/vivo_storage_cleaner/clean.sh --auto-check --json'       # auto-check JSON
su -c 'sh /data/adb/modules/vivo_storage_cleaner/clean.sh --why-auto'                # alias of --auto-check
su -c 'sh /data/adb/modules/vivo_storage_cleaner/clean.sh --support-bundle'          # read-only diagnostics bundle (text)
su -c 'sh /data/adb/modules/vivo_storage_cleaner/clean.sh --support-bundle --json'   # diagnostics bundle JSON
su -c 'sh /data/adb/modules/vivo_storage_cleaner/clean.sh --set-config AUTO_MIN_INTERVAL_HOURS=48 --set-config AUTO_MIN_BATTERY_PERCENT=25'
su -c 'sh /data/adb/modules/vivo_storage_cleaner/clean.sh --reset-config'
su -c 'sh /data/adb/modules/vivo_storage_cleaner/clean.sh --version'
su -c 'sh /data/adb/modules/vivo_storage_cleaner/clean.sh --help'
```

Notes:

- `--json` is accepted only with `--info`, `--status`, `--dry-run`/`--scan`, `--history`, `--log`, `--top-caches`, `--stats`, `--clear-history`, `--get-config`, `--export-config`, `--import-config`, `--doctor`, `--auto-check`/`--why-auto`, or `--support-bundle`; combining it with a mutating cleanup action exits `2`.
- `--only=LIST` and `--skip=LIST` take comma- and/or space-separated category keys (`trash logs external thumbs media recents ota stale internal dalvik trashed bugreports`). Lists are normalized and deduplicated; empty or unknown lists exit `2`. Config switches are always respected: `--only` can only narrow the enabled set, and `--skip` removes categories from it. Optional categories (`dalvik`, `trashed`, `bugreports`) do nothing unless enabled in config; `--dry-run --json` marks them with `"enabled":false,"reason":"switch_off"`.
- `--history[=N]` / `--log[=N]` / `--top-caches[=N]` / `--stats[=N]` accept 1..2000 / 1..2000 / 1..50 / 1..200; `--log` returns an empty `lines` array with `exists:false` if the auto log has not been created yet.
- `--top-caches[=N]` is strictly read-only: it sums `cache/` under `Android/data` and `Android/media` for every media user (primary, App clone `999`, work profiles), sorts descending, marks packages matched by `EXTERNAL_CACHE_SKIP`, and never deletes or creates anything. Text output prints a header, one line per package (with `[skipped]` when applicable), and a summary; JSON adds `version`, `limit`, `package_count`, `total_kb`, `clearable_kb` and `packages[]` (`package`, `cache_kb`, `cache_human`, `skipped`).
- `--stats[=N]` is read-only and aggregates the last N history entries (default 200, max 200): `runs`, `total_kb` (sum of `cleaned`), `avg_kb`, `max_kb`, `first_run`, `last_run` and `by_category` (keys `trash`, `logs`, `external`, `thumbs`, `media`, `recents`, `ota`, `stale`, `internal`, `dalvik`, `trashed`, `bugreports`). Missing or empty history reports zero runs; text output prints `(no history yet)`.
- `--clear-history` removes only `/data/adb/vivo_storage_cleaner.history` (the auto log, last-run stamp and config are kept) and is idempotent; JSON returns `ok`, `version`, `path`, `cleared` and `existed`.
- `--get-config --json` returns `{"ok":true,"version":...,"path":...,"config":{...33 keys...}}`; the text form prints one `KEY=VALUE` line per key in the same order as `default.conf`.
- `--export-config` prints the text backup (`# Vivo Storage Cleaner config backup (v2.0.0)`, `# Import with: clean.sh --import-config <file>`, then 33 `KEY=VALUE` lines). With `--json` it returns `{"ok":true,"version":"2.0.0","format":"vivo-storage-cleaner-conf","path":...,"config":{...33 keys...}}`. It is read-only and works without root (like `--get-config`).
- `--import-config FILE|-` (also `--import-config=FILE`) requires root. It reads `KEY=VALUE` lines from a file or standard input (stdin), ignores blank lines and `#` comments, strips CRLF and surrounding whitespace, and applies only the keys present. All lines and values are validated first and the config is written atomically: unknown keys (`! Unknown config key: K`), invalid values (`! Invalid value for K: V`), malformed lines (`! Invalid config line: <line>`), an empty backup (`! Import contains no configuration keys: <path>`) or an unreadable file (`! Unable to read import file: <path>`) abort with exit `2` (unreadable file: `1`) and leave the config unchanged; a missing path argument exits `2` with `! Option --import-config needs a file path or -`. Text output is `[OK] Config imported: <path>` plus `  N option(s) applied`; with `--json` it is `{"ok":true,"version":"2.0.0","path":...,"imported":N}`.
- `--doctor` is read-only, exits `0` when no check has status `fail` and `1` otherwise, and supports `--json` (`ok`, `version`, `healthy`, `summary.ok/warn/fail`, `checks[].name/status/detail`). It runs **21** checks in order: `root`, `device`, `catalog`, `module_files`, `commands`, `config`, `config_dir`, `storage`, `disk_space`, `battery_capacity`, `battery_status`, `charging_guard`, `wifi_guard`, `quiet_hours`, `battery_temperature`, `screen_guard`, `cleanup_lock`, `history`, `log`, `log_retention`, `low_space_backoff`. `healthy` is `true` when no check fails; warnings (missing config using defaults, unreadable battery/disk info, disconnected Wi-Fi, outside quiet hours, hot battery, screen on with `AUTO_SCREEN_OFF_ONLY=1`, active or unreadable cleanup lock, low-space cooldown still active) do not fail the command, and a not-yet-created history/log is reported as `ok`. `log_retention` reports `LOG_RETENTION_HOURS=0 (full log wipe for cleaned log dirs; tombstones only older than Nh)` (where N is `STALE_RETENTION_HOURS`, default 24) or `LOG_RETENTION_HOURS=N (only logs older than Nh are removed)`; `low_space_backoff` reports the cooldown state (`no low-space run recorded`, `cooling down (Ns left)`, `cooldown elapsed`, or `AUTO_LOW_SPACE_BACKOFF_HOURS=0 ...`). Temperature check details include `battery 25.0C <= AUTO_MAX_BATTERY_TEMP_C=30C` (cool), `exceeds ...; auto runs defer` (hot), `unreadable; AUTO_MAX_BATTERY_TEMP_C guard fails open`; the screen check reports `satisfied (screen off)` / `screen is on; auto runs defer` / `screen state unknown; ... fails open`; the lock check reports live, dead (recoverable), unreadable or absent lock states. It may also be run without root (for example from `adb shell`): the `root` check fails, the command still prints the full report/JSON, and it exits `1`.
- `--auto-check` (alias `--why-auto`) is read-only, may run as the non-root read-only exception (together with `--doctor` and `--support-bundle`), exits `0`, and evaluates exactly the same gates as `--auto`. Text output prints `Decision` (`RUN now (<reason>)` / `SKIP (<reason>)`), `Trigger`, `Auto enabled` (interval/check), `Last run`, `Low space` (`threshold`, `free`, `due`, `backoff`, `active`, `last`, plus a cooldown-until line when set), `Next eligible`, `Guards` (battery/charging/Wi-Fi/quiet/temp/screen/lock) and `Summary`. JSON (`--auto-check --json`) returns `ok`, `version`, `should_run`, `decision` (`run`/`skip`), `reason` (`first_run`, `interval_elapsed`, `low_space`, `interval_not_elapsed`, `low_space_backoff`, `auto_disabled`, `battery_low`, `not_charging`, `wifi_disconnected`, `quiet_hours`, `battery_hot`, `screen_on`, `locked`), `trigger` (`interval`/`low_space`/`none`), `blocked_by`, `summary`, `now`, `auto_enabled`, `interval_hours`, `check_interval_hours`, `last_run{epoch,human,never}`, `low_space{threshold_mb,free_kb,free_human,due,backoff_hours,backoff_active,last_epoch,last_human,last_never,backoff_until_epoch,backoff_until_human,backoff_remaining_seconds}`, `next_eligible{epoch,human,seconds,hours}` and `guards{battery,charging,wifi,quiet_hours,battery_temperature,screen,lock}`. It never writes stamps, logs, history or config.
- `--support-bundle` is read-only and prints a text bundle (generated time/version, full `--status` report, `--auto-check`, `--doctor`, effective config, last 20 history lines, last 40 auto-log lines) or, with `--json`, one object with top-level keys `ok`, `version`, `generated`, `generated_human`, `device`, `catalog`, `device_summary`, `firmware`, `storage`, `status`, `config` (33 keys), `auto_check`, `doctor` (21 checks), `history` (`path`, `count`, `lines` last 20) and `log` (`path`, `exists`, `size_bytes`, `lines` last 40). It works without root for troubleshooting and never modifies state.
- `--dry-run` (alias `--scan`) deletes nothing, writes no stamp, no history, and does not take the cleanup lock, and reflects the enabled switches, `--only`/`--skip`, the auto-mode trash rule and `AUTO_SKIP_CATEGORIES` (`--auto --dry-run`). Dry-run JSON includes `"trigger":"manual"|"interval"|"low_space"`; categories skipped by `AUTO_SKIP_CATEGORIES` carry `"reason":"auto_skip"`. If the auto interval/battery gate blocks a run, `--auto --dry-run` exits silently before scanning; a low-space trigger bypasses only the interval gate (battery/charging/Wi-Fi/quiet-hours/temperature/screen guards still apply). `--auto --dry-run` also exits silently when deferred by the charging, Wi-Fi, quiet-hours, battery-temperature or screen-off guard.
- `--set-config` requires one `KEY=VALUE` per flag and is all-or-nothing: every pair is validated before the config is rewritten atomically; comments and line order in the existing file are preserved, missing keys are appended. `--reset-config` rewrites the file from the bundled `default.conf` (33 keys). Numeric fields validate `AUTO_LOW_SPACE_BACKOFF_HOURS` and `LOG_RETENTION_HOURS` as `0..8760`, `AUTO_MAX_BATTERY_TEMP_C` as `0..100`, `AUTO_SCREEN_OFF_ONLY`/`AUTO_NOTIFY`/`CLEAN_SHELL_BUGREPORTS` as bools (alongside `AUTO_ONLY_ON_WIFI`, `AUTO_QUIET_START`/`AUTO_QUIET_END` `0..23`, `HISTORY_MAX_LINES`/`LOG_MAX_LINES` `1..2000`, `STALE_RETENTION_HOURS` `1..8760`, `TRASH_RETENTION_DAYS` `1..3650`).
- History is stored in `/data/adb/vivo_storage_cleaner.history` (trimmed after each run to the newest `HISTORY_MAX_LINES`, default 200, range 1..2000) and each line records `|bugreports=<size>` after `|trashed=<size>`; the auto log lives at `clean.log` in the module directory (or `VSC_LOG_FILE`) and `service.sh` trims it to the newest `LOG_MAX_LINES` lines (default 200, range 1..2000) when it exceeds the cap or 64 KiB. `--status --json` includes `battery_temp_c` (number in °C to one decimal, e.g. `24.5`, or `null` when unreadable) and `low_space_last_run{epoch,human,never}`; dry-run JSON adds `low_space_last_epoch` and `low_space_backoff_active`. History free-space fields (`free_before`/`free_after`) drive the Activity storage trend chart.

## Configuration

Created at first install from the bundled `default.conf` at `/data/adb/vivo_storage_cleaner.conf` (`0600`, `root:root`) and preserved across upgrades. Switches accept `1/0`, `true/false`, `yes/no`, `on/off`; inline `#` comments, extra whitespace and CRLF line endings are handled; invalid values fall back to defaults.

```ini
# Automatic cleanup after boot and on periodic checks while booted.
AUTO_ON_BOOT=1
AUTO_MIN_INTERVAL_HOURS=72
# Re-check interval while the phone stays booted (hours; 0 = only once after boot).
AUTO_CHECK_INTERVAL_HOURS=6
# Defer automatic cleanup below this battery percentage (0 = no battery guard).
AUTO_MIN_BATTERY_PERCENT=15
# Run early when free space is below this many MB, bypassing only the minimum
# interval (battery guard and AUTO_ON_BOOT still apply). 0 = off.
AUTO_LOW_SPACE_MB=0
# Cooldown after an automatic run triggered by AUTO_LOW_SPACE_MB (hours; 0 = off).
# While cooling down the low-space early trigger is suppressed and normal
# AUTO_MIN_INTERVAL_HOURS logic applies.
AUTO_LOW_SPACE_BACKOFF_HOURS=0
# Require the phone to be charging for automatic runs (0 = off). When 1, auto
# cleanup is deferred unless the battery status is Charging or Full. If the
# status file is unreadable, auto cleanup is allowed.
AUTO_REQUIRE_CHARGING=0
# Require a connected Wi-Fi interface for automatic runs (0 = off). If Wi-Fi
# state is unreadable or no wireless interface is found, auto runs proceed.
AUTO_ONLY_ON_WIFI=0
# Quiet-hours window: auto runs are allowed only from START up to (not
# including) END, local time 0..23. START>END wraps past midnight (22 to 6).
# Both 0, or START=END, disables the window. Unreadable hour fails open.
AUTO_QUIET_START=0
AUTO_QUIET_END=0
# Defer automatic cleanup while the battery is hotter than this many degrees C
# (integer 0..100; 0 = off). Unreadable temperature fails open.
AUTO_MAX_BATTERY_TEMP_C=0
# Only run automatic cleanup while the screen is off (0 = off; unknown fails open).
AUTO_SCREEN_OFF_ONLY=0
# Post an Android notification after each completed automatic cleanup (0 = off).
AUTO_NOTIFY=0

# Trash is NOT auto-cleared by default so deleted files stay recoverable.
# Action / WebUI runs empty trash when CLEAN_RECYCLE_BIN=1 and trash is selected.
AUTO_CLEAN_RECYCLE_BIN=0
# Categories skipped only during automatic runs (space- or comma-separated):
# trash logs external thumbs media recents ota stale internal dalvik trashed bugreports
AUTO_SKIP_CATEGORIES=
CLEAN_RECYCLE_BIN=1

CLEAN_SYSTEM_LOGS=1
TRIM_INTERNAL_CACHES=1
CLEAN_EXTERNAL_CACHES=1
CLEAN_THUMBNAILS=1
CLEAN_MEDIA_CACHES=1
CLEAN_RECENTS_SNAPSHOTS=1
CLEAN_OTA_LEFTOVERS=1
CLEAN_STALE_INSTALLS=1

# OTA staging leftovers and unfinished install sessions older than this many hours.
STALE_RETENTION_HOURS=24
# MediaStore .trashed-* files older than this many days (when enabled).
TRASH_RETENTION_DAYS=30
# Age-based log retention (hours; 0 = full wipe, default). When >0, only regular
# log files older than this many hours inside the log directories (including
# /data/tombstones) are removed and measured; newer files are kept. When 0,
# /data/tombstones still only loses regular files older than
# STALE_RETENTION_HOURS; fresh tombstones within the cap and the directory
# itself are kept. Tombstones are always capped at the newest 32 regular files
# (oldest extras beyond 32 are deleted oldest-first).
LOG_RETENTION_HOURS=0

# Keep at most this many cleanup-history entries (oldest trimmed after runs).
HISTORY_MAX_LINES=200
# Keep at most this many lines in the automatic cleanup log (service.sh trim).
LOG_MAX_LINES=200

# Optional: wipe /data/dalvik-cache (slower next boot while it rebuilds).
CLEAN_DALVIK_CACHE=0
# Optional: delete MediaStore .trashed-* files older than TRASH_RETENTION_DAYS.
CLEAN_MEDIASTORE_TRASH=0
# Optional: delete shell bugreport archives older than STALE_RETENTION_HOURS
# from /data/user_de/0/com.android.shell/files/bugreports (and user 0 mirror).
CLEAN_SHELL_BUGREPORTS=0

# Comma- or space-separated package names whose external cache is never touched.
EXTERNAL_CACHE_SKIP=
```

| Key | Default | Validation | Meaning |
|---|---|---|---|
| `AUTO_ON_BOOT` | `1` | bool | Allow `clean.sh --auto`; `0` disables automatic cleanup entirely. |
| `AUTO_MIN_INTERVAL_HOURS` | `72` | int `0..876000` | Minimum hours between automatic runs; `0` = every check. |
| `AUTO_CHECK_INTERVAL_HOURS` | `6` | int `0..8760` | Hours between periodic checks while booted; `0` = only once after boot. |
| `AUTO_MIN_BATTERY_PERCENT` | `15` | int `0..100` | Defer auto cleanup below this battery level; `0` disables the guard. |
| `AUTO_LOW_SPACE_MB` | `0` | int `0..1048576` | When free space on `/data` is below this many MB, a periodic auto check bypasses `AUTO_MIN_INTERVAL_HOURS` and runs early; battery guard, `AUTO_ON_BOOT` and category switches still apply. `0` disables. |
| `AUTO_LOW_SPACE_BACKOFF_HOURS` | `0` | int `0..8760` | After a completed non-dry automatic run triggered by low space, suppress further low-space early triggers for this many hours; normal interval logic still applies and a normal interval run is not delayed. Written only to `/data/adb/vivo_storage_cleaner.lowspace` after low-space-triggered auto runs. `0` disables. |
| `AUTO_REQUIRE_CHARGING` | `0` | bool | Defer automatic runs unless battery status is `Charging` or `Full` (case-insensitive, `/sys/class/power_supply/battery/status` with `BAT0` fallback); unreadable status fails open. Manual runs are unaffected. Applies to low-space-triggered runs too. |
| `AUTO_ONLY_ON_WIFI` | `0` | bool | Defer automatic runs when all detected wireless interfaces under `/sys/class/net` are disconnected (`operstate=down` / `carrier=0`); missing interfaces or unreadable/ambiguous state fail open. Manual runs are unaffected. Applies to low-space-triggered runs too. |
| `AUTO_QUIET_START` | `0` | int `0..23` | Start hour of the automatic-run window (`[START, END)`, local time). `START > END` wraps past midnight; `0`/`0` or `START=END` disables. Unreadable hour fails open; manual runs unaffected. |
| `AUTO_QUIET_END` | `0` | int `0..23` | End hour (exclusive) of the automatic-run window. Auto runs are deferred outside the window without updating the stamp. |
| `AUTO_MAX_BATTERY_TEMP_C` | `0` | int `0..100` | Defer automatic runs while battery temperature exceeds this many °C (read in tenths from `/sys/class/power_supply/battery/temp`, fallback `BAT0/temp`; plausible `-50.0..150.0°C`). `0` disables the guard; unreadable/implausible temperatures fail open. Manual runs unaffected. |
| `AUTO_SCREEN_OFF_ONLY` | `0` | bool | Defer automatic runs unless the screen is off (`dumpsys power` wakefulness `Asleep`/`Dozing`). Unknown state or missing `dumpsys` fails open. Manual runs unaffected. |
| `AUTO_NOTIFY` | `0` | bool | Post a `Cleaned <size>, free <size>` notification (`cmd notification post`, title `Vivo Storage Cleaner`, tag `vivo_storage_cleaner_auto`) after a completed automatic cleanup. Failures are silent. |
| `AUTO_SKIP_CATEGORIES` | empty | category list, max 512 chars | Category keys skipped only by automatic runs (manual runs unaffected). Space/comma separated, deduplicated; empty allowed. |
| `AUTO_CLEAN_RECYCLE_BIN` | `0` | bool | Let automatic runs empty trash. `0` keeps deleted files recoverable; manual runs still clear them when selected. |
| `CLEAN_RECYCLE_BIN` | `1` | bool | Master switch for recycle-bin cleanup. |
| `CLEAN_SYSTEM_LOGS` | `1` | bool | Clear log/crash/ANR/dropbox/vivo/MTK dirs; tombstones are always age-filtered (never wiped wholesale) and capped at the newest 32 regular files. |
| `TRIM_INTERNAL_CACHES` | `1` | bool | PackageManager trim for user 0 + direct secondary-user cache clearing. |
| `CLEAN_EXTERNAL_CACHES` | `1` | bool | Clear `cache/` under `Android/data` and `Android/media` for all media users. |
| `CLEAN_THUMBNAILS` | `1` | bool | Clear `.thumbnails` under every media user. |
| `CLEAN_MEDIA_CACHES` | `1` | bool | Clear `.transforms` and `.picker_transcoded`. |
| `CLEAN_RECENTS_SNAPSHOTS` | `1` | bool | Clear recent-task snapshot directories. |
| `CLEAN_OTA_LEFTOVERS` | `1` | bool | Delete OTA staging entries older than `STALE_RETENTION_HOURS`. |
| `CLEAN_STALE_INSTALLS` | `1` | bool | Delete unfinished install sessions older than `STALE_RETENTION_HOURS`. |
| `CLEAN_DALVIK_CACHE` | `0` | bool | Optional `/data/dalvik-cache` wipe (slower next boot). |
| `CLEAN_MEDIASTORE_TRASH` | `0` | bool | Optional `.trashed-*` media older than `TRASH_RETENTION_DAYS`. |
| `CLEAN_SHELL_BUGREPORTS` | `0` | bool | Optional shell bugreport archives older than `STALE_RETENTION_HOURS` under `com.android.shell/files/bugreports` (`/data/user_de/0` and `/data/user/0`). |
| `STALE_RETENTION_HOURS` | `24` | int `1..8760` | Age threshold in hours for OTA staging leftovers, stale install sessions and tombstone files (tombstones when `LOG_RETENTION_HOURS=0`; with `LOG_RETENTION_HOURS>0` tombstones follow the log retention window). |
| `TRASH_RETENTION_DAYS` | `30` | int `1..3650` | Age threshold in days for MediaStore `.trashed-*` files when `CLEAN_MEDIASTORE_TRASH=1`. |
| `LOG_RETENTION_HOURS` | `0` | int `0..8760` | Age threshold in hours for regular log files when `CLEAN_SYSTEM_LOGS=1`. `0` wipes each log directory as before except `/data/tombstones`, where only regular files older than `STALE_RETENTION_HOURS` are removed and the newest 32 regular files are kept; `>0` removes and measures only regular files older than the threshold (tombstones included), keeps newer files and directories, still caps tombstones at the newest 32, and updates the logs label/description with `(>Nh)`. |
| `HISTORY_MAX_LINES` | `200` | int `1..2000` | Maximum cleanup-history entries kept; oldest entries are trimmed after each run. CLI `--history[=N]` also accepts `1..2000`. |
| `LOG_MAX_LINES` | `200` | int `1..2000` | Maximum lines kept in the auto log; `service.sh` trims before each check when the log exceeds this cap or 64 KiB. CLI `--log[=N]` also accepts `1..2000`. |
| `EXTERNAL_CACHE_SKIP` | empty | text, `A-Za-z0-9._, ` max 1024 | Packages whose external `cache/` is never cleared (data + media). |

Unsigned integer values are normalized (leading zeros stripped); values with more than 9 significant digits are rejected. The same validation runs in the WebUI client and in `clean.sh --set-config`.

## Device catalog (vivoota)

`module/models.db` is generated from the public catalog at `https://vivoota.vercel.app/catalog.json` by `scripts/update_models.py`:

```sh
python3 scripts/update_models.py            # download latest catalog and rebuild models.db
python3 scripts/update_models.py catalog.json   # rebuild from a local snapshot
```

Bundled snapshot: **667 devices** (103 iQOO, 564 vivo; 327 China, 226 India, 114 Global; catalog `generated_at` 2026-12-29T14:14:29Z, fetched 2027-01-01). Format:

```text
region|brand|label|public_model|codenames|launch|chip|latest_version|id
```

`device.sh` detects vivo/iQOO from props (`ro.product.brand`, `ro.product.manufacturer`, and vivo-exclusive properties such as `ro.product.model.bbk`, `ro.vivo.product.model`, `ro.vivo.default.version`, `ro.vivo.os.*`, `persist.sys.vivo.product.cust`). It scores catalog rows using direct codename (60), derived firmware codename (45), public model (35), and brand/manufacturer tiebreak (15/5), so rebranded phones sharing a codename (e.g. `PD2445F_EX` = iQOO Z10x / vivo T4x 5G) resolve to the right entry. A vivo/iQOO phone that is missing from the snapshot is still supported (`not in catalog snapshot`) — only non-vivo brands are rejected.

## Repository layout

```text
module/
  META-INF/com/google/android/update-binary   Installer entry (KernelSU uses its own installer)
  META-INF/com/google/android/updater-script  #MAGISK marker
  customize.sh        Installer: vivo/iQOO guard, profile print, config create/preserve
  default.conf        Bundled default configuration (used on first install and --reset-config)
  clean.sh            Cleanup engine: action/auto/dry-run, config CLI (+ export/import/JSON), doctor (21 checks), auto-check/why-auto, support bundle, log retention, low-space cooldown, guards (battery/charging/Wi-Fi/quiet-hours/temp/screen), cleanup lock, notify, history/log/stats/clear-history, cache inspector, JSON, --only/--skip
  device.sh           vivo/iQOO detection + offline catalog lookup (sourced)
  models.db           Generated 667-device offline catalog (vivoota snapshot)
  action.sh           KernelSU Action button wrapper
  service.sh          late_start service: boot + periodic auto-checks, log trimming (LOG_MAX_LINES / 64 KiB)
  module.prop         Module metadata (v2.0.0, versionCode 200, actionIcon/webuiIcon)
  icon/action.png     Action button icon
  icon/webui.png      WebUI icon
  webroot/
    index.html        WebUI markup + inline SVG icon sprite (data-i18n labels)
    style.css         Offline dark responsive stylesheet
    app.js            WebUI logic (state, validation, modals, KernelSU bridge, EN/ZH/RU/VI i18n)
    icon/webui.png    Header logo copy used inside the WebUI origin
  skip_mount          Empty marker: no system overlay
scripts/build.sh          Builds dist/vivo_storage_cleaner_<version>.zip
scripts/update_models.py  Rebuilds module/models.db from vivoota catalog.json
LICENSE             MIT license
README.md
```

### Build from source

```sh
./scripts/build.sh
```

Requires `bash`, `zip`, `find`, `sha256sum`. Output: `dist/vivo_storage_cleaner_v2.0.0.zip`.

## Validation

- `sh -n` on all module scripts and `bash -n` on `clean.sh`; `node --check module/webroot/app.js`; `python3 -m py_compile scripts/update_models.py`; `unzip -t`, content and permission checks on the built zip.
- Host profile tests with fake `getprop`: Z10x (India), T4x 5G (India), China Z10x, Y300t/Y300+, a pre-catalog vivo (`vivo 1907`), an uncatalogued iQOO, and a Samsung device (rejected). Installer creates a `600` config with all **33** keys on every vivo/iQOO profile and preserves an existing config on reinstall (missing options use defaults). The installer suite passes **36 / 0** checks (33-key `600` config and defaults, banner/guards/CLI lines, Samsung rejection with no config, reinstall preservation, accepted profiles, missing-files abort).
- **Backend suite** on the rooted iQOO Z10x with isolated `VSC_TEST_ROOT`/`VSC_CONF`: **1041 PASS / 0 FAIL** under toybox `sh`, and **1041 PASS / 0 FAIL** under KernelSU's bundled BusyBox (`ASH_STANDALONE=1 /data/adb/ksu/bin/busybox sh`). Covers argument validation (`--only`/`--skip` empty/unknown/dedupe including `bugreports`, `--top-caches`/`--stats`/`--history`/`--log` ranges, numeric bounds, `--json` restrictions), config get/set/reset/atomic failure/comments/leading-zero normalization for all **33** keys (including `AUTO_LOW_SPACE_BACKOFF_HOURS`, `LOG_RETENTION_HOURS`, `AUTO_MAX_BATTERY_TEMP_C`, `AUTO_SCREEN_OFF_ONLY`, `AUTO_NOTIFY`, `CLEAN_SHELL_BUGREPORTS`), `--get-config` and `--get-config --json`, `--export-config` text/JSON/roundtrip and `--import-config` file/stdin/JSON/partial/error/atomicity cases, `--doctor` text/JSON (21 checks, healthy state, missing-config warning, charging/Wi-Fi/quiet-hours/temperature/screen/lock states, `log_retention`/`low_space_backoff`, summary, read-only), `--info`/`--status`/`--dry-run` JSON and text (`battery_temp_c`, current config defaults, `bugreports` category entry), auto trash skip and opt-in, `AUTO_SKIP_CATEGORIES`, the low-space trigger, the charging-only guard, the Wi-Fi-only guard, the quiet-hours window, configurable stale/MediaStore-trash retention, the battery-temperature guard (`ok`/hot/unreadable/boundaries/disabled, low-space interaction, stamp untouched, manual bypass, status/doctor), the screen-off-only guard (`off`/`on`/`unknowable`, fixture screen states, low-space interaction, stamp untouched, manual bypass, doctor), the cleanup lock (live lock skip for manual/auto, stale dead-PID recovery, unreadable lock handling, dry-run bypass, lock release, doctor states), auto notify (`AUTO_NOTIFY=1` message/tag/title fixture log, failures silent, off/on behavior), the shell bugreports category (off skip line, `--only=bugreports` dry-run/action, old-only removal, retention label, history/stats/dry-run fields, `--skip=bugreports`), `HISTORY_MAX_LINES` trimming and `service.sh` `LOG_MAX_LINES` trimming, `--top-caches[=N]`, `--stats[=N]` (12 categories incl. `bugreports`), `--clear-history`, optional dalvik and MediaStore trash, real cleanup with `--only`/`--skip`, history/log text and JSON with truncation/limits, and special-character escaping. v2.0.0 coverage adds `LOG_RETENTION_HOURS` age filtering (`0` vs `24 h`, fresh kept, old removed, full-wipe mode), tombstone handling (fresh tombstones kept, old tombstones removed, directory preserved, **32-file cap** tested with 36 fresh + 1 ancient tombstone deleting the oldest 4 + ancient and keeping the newest 32), `--auto-check`/`--why-auto` decisions/reasons/triggers/guards/JSON/text, low-space backoff stamp/cooldown/expiry/interval interaction/doctor state, and `--support-bundle` JSON/text shape/content/escaping/read-only allowlist.
- **JSON output fixtures**: **38** toybox and **38** BusyBox outputs all parse as valid JSON; a schema/semantic validator passes **177 / 0** assertions per mode covering device/catalog fields, 33-key config objects, `--get-config --json`, `--export-config --json` and `--import-config --json` (exact keys, path, imported count), dry-run trigger/category flags/reasons/potential sums (including the `bugreports` switch-off entry), `--status --json` `battery_temp_c`, top-cache package totals and skip flags, history/log caps and edge cases, 12-category stats, clear-history `cleared`/`existed`, `--doctor` JSON shape (exact top keys, 21 checks in order, summary totals, temperature/screen/lock details, history/log cap details), `--auto-check`/`--why-auto` decision/low-space/backoff/guard fields, and `--support-bundle` exact top keys, embedded 33-key config/21-check doctor/auto-check, history/log shapes and escaping.
- **WebUI logic suite** in jsdom with a mocked KernelSU bridge (offline preview, dashboard including the charging-only, Wi-Fi-only, quiet-hours, temp-guard, screen-off, notify, battery-temperature, bugreports, log-retention, low-space cooldown and history/log-cap chips, Auto check and Support bundle buttons, lazy scan, 12-category gating, select all/none, confirm/cancel/Escape, clean selected with `--only`, clean all, result parsing, status refresh, scan clearing, settings validation/draft for all **33** keys including the temp/screen/notify/bugreports/backoff/log-retention fields and bounds, automation/retention categories, save only changed keys, reset defaults and reset modal text, cache inspector load/failure/retry/reset, skip-package draft appending, **language selector EN/ZH/RU/VI with persistence, fallback and offline translation**, **Auto check modal (decision/reason/trigger/blocked-by chips, 7 guard chips, low-space/backoff details, raw JSON, copy text/JSON, blocked/skip states, busy/failure handling)**, **Support bundle modal (summary chips, device/firmware, generated time, raw JSON, body copy text, copy JSON, download JSON/fallback)**, **diagnostics modal (21 rows, chips, raw JSON, copy text/JSON via clipboard and fallback)**, **config export download/fallback modal and config import text/JSON/empty/error/singular toast**, **log export download/failure and empty-log toast**, **per-category Clean confirm/cancel/command for trash and bugreports with warnings**, **Activity storage trend card (inline SVG line/area/circles/tooltips/oldest/latest/net change, card order, fallback `free_before`, empty state)**, **responsive-rendering checks (cached settings input/error nodes preserved while typing, identical dashboard markup not rewritten)**, activity cleanup summary card, lazy-load/refresh, history filter All/Manual/Auto, history Export, clear-history cancel/confirm/failure, history and stats reset, XSS escaping in history/log/stats/device fields, `moduleInfo` fallbacks, single-quote-safe command quoting): **781 PASS / 0 FAIL**.
- **WebUI command replay**: the exact `sh '.../clean.sh' ...` command strings generated by the WebUI tests were executed verbatim on device against an isolated fixture root; all **66** commands returned `0` and the output validator passed **380 / 0** checks. Replayed commands cover status, dry-run, 21-key multi-set-config with spaces/commas including `AUTO_REQUIRE_CHARGING=1`, `AUTO_ONLY_ON_WIFI=1`, `AUTO_QUIET_START=22`, `AUTO_QUIET_END=6`, `AUTO_MAX_BATTERY_TEMP_C=35`, `AUTO_SCREEN_OFF_ONLY=1`, `AUTO_NOTIFY=1`, `AUTO_LOW_SPACE_BACKOFF_HOURS=12`, `LOG_RETENTION_HOURS=48`, `HISTORY_MAX_LINES=500`, `LOG_MAX_LINES=750`, `--get-config --json` and text (custom and after reset, 33 keys), reset-config, `--top-caches=10 --json` twice (skip flags), skip-package `--set-config`, `--doctor` text and `--doctor --json` before cleanup (healthy, 21 checks), `--export-config` text and JSON (33 keys), `--import-config - --json` via stdin, follow-up `--get-config --json`, reset, `--auto-check`/`--why-auto` text and JSON, `--support-bundle` text and JSON, log-retention replay (old/fresh logs and old/fresh tombstones: old removed, fresh kept, tombstone directory preserved), low-space backoff replay (24 h cooldown auto-check skip/doctor warning/status), `--action --only=...`, `--history=50 --json`, `--history=200 --json` export cap, `--log=100 --json`, `--log=750 --json`, `--log=2000 --json`, `--log=200 --json` log-export cap, follow-up status, `--action`, post-clean history/export, `--stats=50 --json`, `--stats=2 --json`, `--clear-history --json`, post-clear status/stats/history, second clear-history (`existed:false`), per-category `--action --only=trash` and `--action --only=bugreports` after enabling `CLEAN_SHELL_BUGREPORTS=1`, and final `--doctor --json`/`--support-bundle` after clear/category cleanup (healthy, 21 checks). Real `/data` and `/data/media` were never touched.
- **Non-root modes**: `--doctor` (text and `--json`) run as the non-root `shell` user prints the full 21-check report/JSON with the `root` check failed (`ok:false`, `healthy:false`, summary `ok=20 warn=0 fail=1`) and exits `1`; `--auto-check`/`--why-auto`/`--support-bundle` are allowed read-only exceptions, and root-required cleanup modes still refuse with `! Vivo Storage Cleaner must run as root.` (exit `1`).
- **Live-device read-only dry-run** on the Z10x before cleaning (numbers in the table above); the ~8.94 GiB recycle bins were left untouched by all tests. A read-only dry-run still reports the 8.94 GB trash as reclaimable.
- `unzip -t`, contents and permission checks on the built zip; actual flashing and visual WebView inspection are left to the user.

## Credits

- Module and scripts: Void / [maloy20071008-cmd](https://github.com/maloy20071008-cmd).
- Licensed under the MIT License (see [LICENSE](LICENSE)).
- Device catalog data: [vivoota.vercel.app](https://vivoota.vercel.app/) (offline snapshot bundled; generated by `scripts/update_models.py`).
- Built for vivo/iQOO OriginOS/Funtouch devices; not affiliated with vivo, iQOO, or the KernelSU project.
