/* Vivo Storage Cleaner - KernelSU WebUI (offline vanilla JS) */
(function () {
  'use strict';

  var APP_VERSION = '2.0.0';
  var DEFAULT_MOD_DIR = '/data/adb/modules/vivo_storage_cleaner';
  var EXEC_TIMEOUT_MS = 600000;
  var LANG_KEY = 'vsc_lang';
  var LANGS = [
    { code: 'en', label: 'English', htmlLang: 'en' },
    { code: 'zh', label: '简体中文', htmlLang: 'zh-CN' },
    { code: 'ru', label: 'Русский', htmlLang: 'ru' },
    { code: 'vi', label: 'Tiếng Việt', htmlLang: 'vi' }
  ];
  var LANG_CODES = {};
  LANGS.forEach(function (l) { LANG_CODES[l.code] = true; });

  var I18N = {
  "zh": {
    " (+{0} tied entries)": "（另有 {0} 条并列）",
    "(from last scan; actual space freed may differ)": "（来自上次扫描；实际释放空间可能不同）",
    ".transforms and .picker_transcoded caches for all media users.": "所有媒体用户的 .transforms 和 .picker_transcoded 缓存。",
    ">{0} days only": "仅限超过 {0} 天",
    ">{0}h only": "仅限超过 {0} 小时",
    "Action failed": "操作失败",
    "Activity": "活动",
    "Activity unavailable": "活动不可用",
    "After a low-space triggered automatic run, suppress further low-space early triggers for this many hours; normal interval logic still applies. 0 disables.": "低空间触发的自动运行完成后，在此小时数内抑制后续低空间提前触发；正常间隔逻辑仍然适用。0 表示禁用。",
    "All": "全部",
    "All cleanup categories are disabled in Settings. Enable at least one category before cleaning.": "设置中的所有清理类别均已禁用。请先启用至少一个类别再进行清理。",
    "Allow cleanup after boot and on periodic checks while the phone stays booted.": "允许在开机后及手机保持开机期间按周期检查执行清理。",
    "Already in the skip list": "已在跳过列表中",
    "Android": "Android",
    "App caches are trimmed for all users; apps may reload more slowly the first time.": "将清理所有用户的应用缓存；应用首次重新加载可能会稍慢。",
    "Auto": "自动",
    "Auto OFF": "自动 关",
    "Auto ON": "自动 开",
    "Auto check": "自动检查",
    "Auto check copied": "已复制自动检查结果",
    "Auto cleanup check": "自动清理检查",
    "Auto cleanup log": "自动清理日志",
    "Auto log has not been created yet.": "尚未创建自动日志。",
    "Auto log is empty": "自动日志为空",
    "Auto log is empty.": "自动日志为空。",
    "Auto log not created": "未创建自动日志",
    "Auto log {0}": "自动日志 {0}",
    "Auto mode runs after boot and on periodic checks": "自动模式在开机后及周期检查时运行",
    "Auto skip {0}": "自动跳过 {0}",
    "Auto trash ON": "自动清空回收站 开",
    "Auto trash off": "自动清空回收站 关",
    "Automatic cleanup": "自动清理",
    "Automatic cleanup is deferred below this level. 0 disables the battery guard.": "低于此电量时推迟自动清理。0 表示禁用电池保护。",
    "Automation": "自动化",
    "Average": "平均",
    "Backoff active ({0}s left)": "冷却中（剩余 {0} 秒）",
    "Backoff {0}h": "冷却 {0} 小时",
    "Battery": "电池",
    "Battery & automation": "电池与自动化",
    "Battery guard off": "电池保护已关闭",
    "Battery guard ≥ {0}%": "电池保护 ≥ {0}%",
    "Battery {0}°C": "电池 {0}°C",
    "Best run": "最佳单次",
    "Blocked": "已阻止",
    "Blocked by": "阻止原因",
    "Brand": "品牌",
    "Bugreports": "错误报告",
    "Bugreports ON": "错误报告 开",
    "Building support bundle…": "正在生成支持包…",
    "Cache inspection failed": "缓存检查失败",
    "Cache inspection failed: {0}": "缓存检查失败：{0}",
    "Cache inspector": "缓存检查器",
    "Cache inspector ready": "缓存检查器已就绪",
    "Cancel": "取消",
    "Catalog": "目录",
    "Catalog IDs": "目录 ID",
    "Categories": "类别",
    "Category keys excluded only from automatic runs; manual Action and WebUI runs still clean them. Space- or comma-separated. Keys: trash, logs, external, thumbs, media, recents, ota, stale, internal, dalvik, trashed, bugreports.": "仅从自动运行中排除的类别键；手动操作和 WebUI 运行仍会清理它们。以空格或逗号分隔。可用键：trash, logs, external, thumbs, media, recents, ota, stale, internal, dalvik, trashed, bugreports。",
    "Category selection and cleanup require the KernelSU WebUI bridge.": "选择类别和执行清理需要 KernelSU WebUI 桥接。",
    "Change": "变化",
    "Changes apply to auto and manual runs": "更改适用于自动和手动运行",
    "Charging": "充电",
    "Charging only": "仅充电时",
    "Check interval (hours)": "检查间隔（小时）",
    "Check {0}h": "检查 {0} 小时",
    "Checked categories run now; off categories must be enabled in Settings first.": "勾选的类别会立即运行；已关闭的类别需先在设置中启用。",
    "Checking automatic cleanup…": "正在检查自动清理…",
    "China": "中国版",
    "Choose backup file": "选择备份文件",
    "Choose categories": "选择类别",
    "Choose categories for this run": "为本次运行选择类别",
    "Clean": "清理",
    "Clean now": "立即清理",
    "Clean now respects your Settings switches and runs every enabled category (including trash when enabled). Use the Clean tab to choose categories for a single run.": "“立即清理”会遵循设置中的开关并运行所有已启用类别（启用时包括回收站）。可在“清理”选项卡中选择单次运行的类别。",
    "Clean now?": "立即清理？",
    "Clean selected": "清理所选",
    "Clean selected ({0})": "清理所选（{0}）",
    "Clean selected categories?": "清理所选类别？",
    "Clean unavailable": "清理不可用",
    "Clean {0}": "清理 {0}",
    "Clean {0}?": "清理 {0}？",
    "Cleaned": "已清理",
    "Cleaned {0} · Free {1} → {2}": "已清理 {0} · 可用 {1} → {2}",
    "Cleaning enabled categories…": "正在清理已启用类别…",
    "Cleaning selected categories…": "正在清理所选类别…",
    "Cleaning {0}…": "正在清理 {0}…",
    "Cleans only known cache / log / trash / staging locations. Real files and app data are never touched.": "仅清理已知的缓存 / 日志 / 回收站 / 暂存位置。绝不触碰真实文件和应用数据。",
    "Cleanup categories": "清理类别",
    "Cleanup complete": "清理完成",
    "Cleanup complete · {0}": "清理完成 · {0}",
    "Cleanup failed (exit {0})": "清理失败（退出码 {0}）",
    "Cleanup finished with issues": "清理完成但存在问题",
    "Cleanup finished, but refreshing status failed: {0}": "清理已完成，但刷新状态失败：{0}",
    "Cleanup finished.": "清理完成。",
    "Cleanup history": "清理历史",
    "Cleanup history cleared": "清理历史已清除",
    "Cleanup history, statistics and auto log": "清理历史、统计和自动日志",
    "Cleanup summary": "清理汇总",
    "Clear .thumbnails directories under every media user.": "清除每个媒体用户下的 .thumbnails 目录。",
    "Clear .transforms and .picker_transcoded caches.": "清除 .transforms 和 .picker_transcoded 缓存。",
    "Clear cache/ folders under Android/data and Android/media; files are kept.": "清除 Android/data 和 Android/media 下的 cache/ 文件夹；保留文件。",
    "Clear cleanup history?": "清除清理历史？",
    "Clear history": "清除历史",
    "Clear log, crash, ANR, tombstone and dropbox directories; tombstones are age-filtered and capped at the 32 newest files.": "清除日志、崩溃、ANR、tombstone 和 dropbox 目录；tombstone 按时间过滤并仅保留最新的 32 个文件。",
    "Clear recent-task snapshot directories (regenerated by Android).": "清除最近任务快照目录（Android 会自动重建）。",
    "Clearing history…": "正在清除历史…",
    "Close": "关闭",
    "Close WebUI": "关闭 WebUI",
    "Codename": "代号",
    "Command timed out after {0} seconds": "命令在 {0} 秒后超时",
    "Config backup & restore": "配置备份与恢复",
    "Config backup contents": "配置备份内容",
    "Config export failed": "配置导出失败",
    "Config export failed: {0}": "配置导出失败：{0}",
    "Config exported": "配置已导出",
    "Config file: {0}. Only changed keys are saved; comments in the file are preserved. Reset restores the bundled default.conf.": "配置文件：{0}。仅保存更改过的键；文件中的注释会保留。重置会恢复内置的 default.conf。",
    "Config imported · {0} option applied": "配置已导入 · 已应用 {0} 个选项",
    "Config imported · {0} options applied": "配置已导入 · 已应用 {0} 个选项",
    "Config imported, but refreshing status failed: {0}": "配置已导入，但刷新状态失败：{0}",
    "Copy JSON": "复制 JSON",
    "Copy text": "复制文本",
    "Copy unavailable; select the text manually": "无法复制；请手动选择文本",
    "Could not load activity": "无法加载活动",
    "Could not load configuration": "无法加载配置",
    "Could not load device status": "无法加载设备状态",
    "Could not read the selected file": "无法读取所选文件",
    "Dalvik": "Dalvik",
    "Dalvik ON": "Dalvik 开",
    "Dalvik cache": "Dalvik 缓存",
    "Dalvik cache (optional)": "Dalvik 缓存（可选）",
    "Dalvik cache wipe is enabled. The next boot may be slower while Android rebuilds optimized code.": "已启用 Dalvik 缓存清除。Android 重建优化代码时下次启动可能较慢。",
    "Dashboard": "仪表盘",
    "Defer automatic cleanup unless the battery status is Charging or Full. Manual Action and WebUI runs always execute; unreadable battery status does not block.": "除非电池状态为充电中或已充满，否则推迟自动清理。手动操作和 WebUI 运行始终执行；无法读取电池状态时不会阻止。",
    "Defer automatic cleanup unless the screen is off. If the screen state cannot be determined, cleanup is allowed (fail-open). Manual Action and WebUI runs always execute.": "除非屏幕关闭，否则推迟自动清理。若无法确定屏幕状态，则允许清理（故障开放）。手动操作和 WebUI 运行始终执行。",
    "Defer automatic cleanup when known Wi-Fi interfaces are disconnected. If Wi-Fi state cannot be determined, cleanup is allowed (fail-open). Manual Action and WebUI runs always execute.": "当已知 Wi-Fi 接口断开时推迟自动清理。若无法确定 Wi-Fi 状态，则允许清理（故障开放）。手动操作和 WebUI 运行始终执行。",
    "Defer automatic cleanup while the battery is hotter than this temperature (0..100; 0 disables). If the temperature cannot be read, cleanup is allowed (fail-open).": "当电池温度高于此值时推迟自动清理（0..100；0 表示禁用）。若无法读取温度，则允许清理（故障开放）。",
    "Delete .trashed-* media files older than the MediaStore trash retention window.": "删除早于 MediaStore 回收站保留期限的 .trashed-* 媒体文件。",
    "Delete OTA staging entries older than the stale retention window; fresh files are kept.": "删除早于过期保留期限的 OTA 暂存项；保留新文件。",
    "Delete stale shell bugreport archives older than the stale retention window. Off by default.": "删除早于过期保留期限的旧 shell 错误报告归档。默认关闭。",
    "Delete unfinished install sessions older than the stale retention window.": "删除早于过期保留期限的未完成安装会话。",
    "Diagnostics": "诊断",
    "Diagnostics copied": "已复制诊断信息",
    "Disabled": "已禁用",
    "Doctor ok {0} · warn {1} · fail {2}": "诊断 正常 {0} · 警告 {1} · 失败 {2}",
    "Download JSON": "下载 JSON",
    "Download unavailable; showing JSON": "下载不可用；正在显示 JSON",
    "Download unavailable; showing config": "下载不可用；正在显示配置",
    "Download unavailable; showing log": "下载不可用；正在显示日志",
    "Editing module configuration requires the KernelSU WebUI bridge.": "编辑模块配置需要 KernelSU WebUI 桥接。",
    "Empty .vivoFileRecycleBin + Recycle for all users; keeps .nomedia.": "清空所有用户的 .vivoFileRecycleBin 与 Recycle；保留 .nomedia。",
    "Empty .vivoFileRecycleBin and Recycle for all media users; keeps .nomedia.": "清空所有媒体用户的 .vivoFileRecycleBin 和 Recycle；保留 .nomedia。",
    "Empty trash in auto runs": "自动运行时清空回收站",
    "Enable this category in Settings first": "请先在设置中启用此类别",
    "End hour (0..23, local time) of the automatic cleanup window. Auto runs are deferred outside this window. Manual Action and WebUI runs always execute.": "自动清理时间窗口的结束小时（0..23，本地时间）。窗口外会推迟自动运行。手动操作和 WebUI 运行始终执行。",
    "English": "English",
    "Enter a whole number from {0} to {1}": "请输入 {0} 到 {1} 之间的整数",
    "Estimated from recorded cleanup history": "根据已记录的清理历史估算",
    "Estimated reclaimable:": "预计可回收：",
    "Every .thumbnails directory under each media user; keeps .nomedia.": "每个媒体用户下的所有 .thumbnails 目录；保留 .nomedia。",
    "Every {0}h": "每 {0} 小时",
    "Exit code {0}: {1}": "退出码 {0}：{1}",
    "Export": "导出",
    "Export all settings as a backup, or restore settings from a previous export.": "将所有设置导出为备份，或从之前的导出恢复设置。",
    "Export auto log": "导出自动日志",
    "Export cleanup history": "导出清理历史",
    "Export config": "导出配置",
    "Export log": "导出日志",
    "Exporting…": "正在导出…",
    "Ext cache": "外部缓存",
    "External app caches": "外部应用缓存",
    "External cache skip list": "外部缓存跳过列表",
    "Filter cleanup history": "筛选清理历史",
    "Firmware unavailable": "固件不可用",
    "Fix highlighted field": "修正高亮字段",
    "Fix highlighted fields ({0})": "修正高亮字段（{0}）",
    "Fix the external skip list field first": "请先修正外部缓存跳过列表字段",
    "Fix the highlighted fields": "请修正高亮字段",
    "Free": "可用",
    "Free after": "清理后可用",
    "Free before": "清理前可用",
    "Free now": "当前可用",
    "Free space after recent cleanup runs": "最近清理后的剩余空间",
    "Free space now: {0}": "当前可用空间：{0}",
    "Free space trend chart": "剩余空间趋势图",
    "Free {0} of {1} MB threshold": "剩余 {0}，阈值为 {1} MB",
    "Generated {0}": "生成于 {0}",
    "Global": "全球版",
    "Healthy": "正常",
    "History": "历史",
    "History cap {0} · log cap {1}": "历史上限 {0} · 日志上限 {1}",
    "History export failed": "历史导出失败",
    "History export failed: {0}": "历史导出失败：{0}",
    "History exported · {0} run": "已导出历史 · {0} 次运行",
    "History exported · {0} runs": "已导出历史 · {0} 次运行",
    "History max lines": "历史最大行数",
    "How often the boot service re-checks while booted. 0 = only once after boot.": "启动服务在开机状态下重新检查的频率。0 = 仅开机后检查一次。",
    "Import config": "导入配置",
    "Imported files are validated before anything is written. Unknown keys or invalid values abort the import and leave your current config unchanged.": "导入文件在写入前会先验证。未知键或无效值会中止导入并保持当前配置不变。",
    "Importing config…": "正在导入配置…",
    "India": "印度版",
    "Inspect caches": "检查缓存",
    "Inspecting caches…": "正在检查缓存…",
    "Inspecting…": "正在检查…",
    "Internal": "内部",
    "Internal app caches": "应用内部缓存",
    "Invalid JSON backup: {0}": "无效的 JSON 备份：{0}",
    "Invalid JSON from clean.sh: {0}": "来自 clean.sh 的无效 JSON：{0}",
    "KernelSU WebUI bridge unavailable": "KernelSU WebUI 桥接不可用",
    "KernelSU WebUI bridge unavailable.": "KernelSU WebUI 桥接不可用。",
    "Language": "语言",
    "Last clean / auto stamp": "上次清理 / 自动标记",
    "Last run": "上次运行",
    "Last run: {0}": "上次运行：{0}",
    "Last {0} run · newest first": "最近 {0} 次运行 · 最新在前",
    "Last {0} runs · newest first": "最近 {0} 次运行 · 最新在前",
    "Latest": "最新",
    "Latest OTA": "最新 OTA",
    "Loading configuration…": "正在加载配置…",
    "Loading history, statistics and auto log…": "正在加载历史、统计和自动日志…",
    "Lock": "锁",
    "Log export failed": "日志导出失败",
    "Log export failed: {0}": "日志导出失败：{0}",
    "Log exported · {0} line": "已导出日志 · {0} 行",
    "Log exported · {0} lines": "已导出日志 · {0} 行",
    "Log max lines": "日志最大行数",
    "Log retention (hours)": "日志保留（小时）",
    "Log retention returns to a full wipe and low-space cooldown returns to off.": "日志保留恢复为完整清空，低空间冷却恢复为关闭。",
    "Log retention {0}h": "日志保留 {0} 小时",
    "Log {0}": "日志 {0}",
    "Log, crash, ANR, tombstone and dropbox directories; tombstones are age-filtered and capped at the 32 newest files.": "日志、崩溃、ANR、tombstone 与 dropbox 目录；tombstone 按时间过滤并仅保留最新的 32 个文件。",
    "Log, crash, ANR, tombstone and dropbox directories; removes only files older than {0} hours.": "日志、崩溃、ANR、tombstone 与 dropbox 目录；仅删除超过 {0} 小时的文件。",
    "Logs": "日志",
    "Low space {0} MB": "低空间 {0} MB",
    "Low-space cooldown (hours)": "低空间冷却（小时）",
    "Low-space cooldown {0}h": "低空间冷却 {0} 小时",
    "Low-space run {0}": "低空间运行 {0}",
    "Low-space trigger": "低空间触发",
    "Low-space trigger (MB)": "低空间触发阈值（MB）",
    "Manual": "手动",
    "Matched": "已匹配",
    "Max battery temperature (°C)": "最高电池温度（°C）",
    "Maximum lines kept in the automatic cleanup log. The boot service trims the log before each check once it exceeds this cap or 64 KiB. Default 200.": "自动清理日志保留的最大行数。当超过此上限或 64 KiB 时，启动服务会在每次检查前裁剪日志。默认 200。",
    "Maximum recorded cleanup-history entries kept; older entries are trimmed after a run. Default 200.": "保留的清理历史记录最大条数；运行后会裁剪较旧条目。默认 200。",
    "Measure reclaimable space. A scan never deletes anything.": "测量可回收空间。扫描绝不删除任何内容。",
    "Media cache": "媒体缓存",
    "Media thumbnails": "媒体缩略图",
    "Media transform caches": "媒体转换缓存",
    "MediaStore .trashed-* files older than 30 days.": "早于 30 天的 MediaStore .trashed-* 文件。",
    "MediaStore .trashed-* files older than {0} days will be removed.": "将删除早于 {0} 天的 MediaStore .trashed-* 文件。",
    "MediaStore .trashed-* files older than {0} days.": "早于 {0} 天的 MediaStore .trashed-* 文件。",
    "MediaStore trash": "MediaStore 回收站",
    "MediaStore trash (>30 days)": "MediaStore 回收站（>30 天）",
    "MediaStore trash (>{0} days)": "MediaStore 回收站（>{0} 天）",
    "MediaStore trash (optional)": "MediaStore 回收站（可选）",
    "MediaStore trash ON": "MediaStore 回收站 开",
    "MediaStore trash age (days)": "MediaStore 回收站保留天数",
    "Minimum battery (%)": "最低电量（%）",
    "Minimum interval (hours)": "最小间隔（小时）",
    "Minimum time between automatic runs. 0 = every check. Manual Action and WebUI runs always execute.": "自动运行之间的最小时间。0 = 每次检查都运行。手动操作和 WebUI 运行始终执行。",
    "Model": "型号",
    "Module configuration": "模块配置",
    "Must be 1024 characters or fewer": "不得超过 1024 个字符",
    "Must be 512 characters or fewer": "不得超过 512 个字符",
    "Must be between {0} and {1}": "必须在 {0} 到 {1} 之间",
    "Must be on or off": "必须为开或关",
    "Needs attention": "需要处理",
    "Next eligible": "下次可运行",
    "No changes to save": "没有需要保存的更改",
    "No cleanup categories are enabled in Settings": "设置中未启用任何清理类别",
    "No cleanup history yet. Run a cleanup to see totals here.": "尚无清理历史。运行一次清理即可在此查看总计。",
    "No cleanup runs recorded yet. Action and automatic runs will appear here.": "尚未记录任何清理运行。手动操作和自动运行将显示在此处。",
    "No external app caches found.": "未找到外部应用缓存。",
    "No free-space trend yet. Run a cleanup to record storage levels.": "暂无剩余空间趋势。运行一次清理以记录存储水平。",
    "No media storage users detected": "未检测到媒体存储用户",
    "No per-category totals recorded.": "未记录按类别总计。",
    "No runs recorded yet": "尚未记录运行",
    "No scan": "未扫描",
    "No scan yet. Tap {0} (read-only) to measure category sizes. Cleaning still uses your Settings switches.": "尚未扫描。点击 {0}（只读）以测量各类别大小。清理仍会遵循设置中的开关。",
    "No scan yet. Tap {0} to measure what can be reclaimed before cleaning.": "尚未扫描。点击 {0} 可在清理前测量可回收空间。",
    "No space reclaimed": "未回收空间",
    "No {0} runs in the last {1} recorded run.": "在最近 {1} 条记录中没有{0}运行。",
    "No {0} runs in the last {1} recorded runs.": "在最近 {1} 条记录中没有{0}运行。",
    "Not listed in catalog snapshot": "未列在目录快照中",
    "Not scanned": "未扫描",
    "Notify ON": "通知 开",
    "Notify after auto cleanup": "自动清理后通知",
    "OK": "正常",
    "OTA": "OTA",
    "OTA staging entries older than 24 hours; fresh files are kept.": "早于 24 小时的 OTA 暂存项；保留新文件。",
    "OTA staging entries older than {0} hours; fresh files are kept.": "早于 {0} 小时的 OTA 暂存项；保留新文件。",
    "Off by default so deleted files stay recoverable after automatic cleanup. Manual runs still empty trash when its category switch is on.": "默认关闭，以便自动清理后已删除文件仍可恢复。手动运行在回收站类别开关开启时仍会清空回收站。",
    "Off in Settings": "设置中已关闭",
    "Oldest": "最早",
    "Only clean on Wi-Fi": "仅在 Wi-Fi 下清理",
    "Only clean while charging": "仅在充电时清理",
    "Only clean while screen is off": "仅在屏幕关闭时清理",
    "Open this page from KernelSU Manager → module → WebUI": "请从 KernelSU 管理器 → 模块 → WebUI 打开此页面",
    "Open this page from KernelSU Manager → module → WebUI. Settings and cleanup actions are disabled in preview mode.": "请从 KernelSU 管理器 → 模块 → WebUI 打开此页面。预览模式下设置和清理操作已禁用。",
    "Other": "其他",
    "Packages whose external cache is never cleared. Comma- or space-separated; letters, digits, dot, underscore, comma and space; up to 1024 characters. Use the cache inspector below to find heavy packages. Example: com.spotify.music, com.google.android.apps.maps": "永不清理其外部缓存的软件包。以逗号或空格分隔；允许字母、数字、点、下划线、逗号和空格；最多 1024 个字符。可使用下方的缓存检查器找出占用较大的软件包。示例：com.spotify.music, com.google.android.apps.maps",
    "Paste a config backup (KEY=VALUE lines) or choose a backup file. Only keys present in the backup are updated; comments and blank lines are ignored.": "粘贴配置备份（KEY=VALUE 行）或选择备份文件。仅更新备份中存在的键；注释和空行会被忽略。",
    "Paste or choose a config backup first.": "请先粘贴或选择配置备份。",
    "Please keep the WebUI open": "请保持 WebUI 打开",
    "Post a notification summarizing each completed automatic cleanup. Fail-silent when notifications are unavailable.": "每次自动清理完成后发送摘要通知。通知不可用时静默失败。",
    "Potential": "可回收",
    "Potential for {0} enabled categories": "{0} 个已启用类别的可回收空间",
    "Potential for {0} enabled category": "{0} 个已启用类别的可回收空间",
    "Quiet hours": "静默时段",
    "Quiet hours {0}-{1}": "静默时段 {0}-{1}",
    "Quiet-hours end (hour)": "静默时段结束（小时）",
    "Quiet-hours start (hour)": "静默时段开始（小时）",
    "Raw JSON": "原始 JSON",
    "Raw output": "原始输出",
    "Read-only checks for root, device, storage, guards and module files.": "对 root、设备、存储、保护条件和模块文件进行只读检查。",
    "Read-only checks; nothing is changed": "只读检查；不会更改任何内容",
    "Read-only diagnostics; nothing is changed": "只读诊断；不会更改任何内容",
    "Read-only evaluation; nothing is changed": "只读评估；不会更改任何内容",
    "Read-only scan": "只读扫描",
    "Read-only scan of Android/data + Android/media caches for all users. Add heavy packages to the skip list, then save changes.": "只读扫描所有用户的 Android/data 与 Android/media 缓存。将占用较大的软件包加入跳过列表，然后保存更改。",
    "Read-only scan; nothing is deleted": "只读扫描；不会删除任何内容",
    "Reading cleanup history, statistics and the automatic log requires the KernelSU WebUI bridge.": "读取清理历史、统计和自动日志需要 KernelSU WebUI 桥接。",
    "Reading device and storage…": "正在读取设备和存储…",
    "Real files, app data, Android/obb, installed apps and system partitions are not touched. Open logs or active caches may free space after reboot.": "不会触碰真实文件、应用数据、Android/obb、已安装应用和系统分区。打开中的日志或活动缓存可能在重启后释放空间。",
    "Reason": "原因",
    "Recent-task snapshots": "最近任务快照",
    "Recent-task snapshots; Android regenerates them automatically.": "最近任务快照；Android 会自动重建。",
    "Recents": "最近任务",
    "Refresh": "刷新",
    "Remove MediaStore .trashed-* files older than this many days when MediaStore trash cleanup is enabled. Default 30.": "启用 MediaStore 回收站清理时，删除早于这么多天的 MediaStore .trashed-* 文件。默认 30。",
    "Remove OTA staging leftovers and unfinished install sessions older than this many hours. Default 24.": "删除早于这么多小时的 OTA 暂存残留和未完成安装会话。默认 24。",
    "Removing recorded cleanup runs": "正在移除已记录的清理运行",
    "Reset defaults": "恢复默认值",
    "Reset settings to defaults?": "将设置重置为默认值？",
    "Resetting settings…": "正在重置设置…",
    "Restoring bundled defaults": "正在恢复内置默认值",
    "Results open in a modal. Copy JSON or text when troubleshooting.": "结果会在弹窗中打开。排查问题时可复制 JSON 或文本。",
    "Retention": "保留期限",
    "Retention {0}h / {1}d": "保留 {0} 小时 / {1} 天",
    "Retry": "重试",
    "Root commands are only available inside the KernelSU WebUI bridge. When opened there, this page shows device and storage info, runs read-only scans, cleans selected categories, edits module settings, and reads history / auto logs.": "Root 命令仅在 KernelSU WebUI 桥接内可用。在桥接中打开时，此页面会显示设备和存储信息、运行只读扫描、清理所选类别、编辑模块设置以及读取历史/自动日志。",
    "Run a read-only inspection to see which packages use the most external cache space. Skipping a package keeps its cache folders intact on future cleanups.": "运行只读检查以查看哪些软件包占用最多外部缓存空间。跳过某个软件包会在后续清理中保留其缓存文件夹。",
    "Run diagnostics": "运行诊断",
    "Running diagnostics…": "正在运行诊断…",
    "Runs": "运行次数",
    "Save changes": "保存更改",
    "Saving settings…": "正在保存设置…",
    "Scan": "扫描",
    "Scan complete · {0}": "扫描完成 · {0}",
    "Scan failed": "扫描失败",
    "Scan failed: {0}": "扫描失败：{0}",
    "Scan now": "立即扫描",
    "Scan ready": "扫描就绪",
    "Scanned {0}": "已扫描 {0}",
    "Scanning category sizes…": "正在扫描类别大小…",
    "Scanning storage for category sizes…": "正在扫描存储以获取类别大小…",
    "Scanning storage…": "正在扫描存储…",
    "Scanning…": "正在扫描…",
    "Screen": "屏幕",
    "Screen off only": "仅屏幕关闭时",
    "Sections": "分区",
    "Select all": "全选",
    "Select at least one enabled category": "请至少选择一个已启用的类别",
    "Select none": "全不选",
    "Selected potential · {0} selected · {1} enabled in Settings": "所选可回收空间 · 已选 {0} · 设置中启用 {1}",
    "Settings": "设置",
    "Settings reset to defaults": "设置已重置为默认值",
    "Settings reset, but refreshing status failed: {0}": "设置已重置，但刷新状态失败：{0}",
    "Settings saved": "设置已保存",
    "Settings saved, but refreshing status failed: {0}": "设置已保存，但刷新状态失败：{0}",
    "Settings unavailable": "设置不可用",
    "Shell bugreports": "Shell 错误报告",
    "Shell bugreports (>{0}h)": "Shell 错误报告（>{0} 小时）",
    "Shell bugreports (optional)": "Shell 错误报告（可选）",
    "Sizes come from the latest read-only scan. Off categories can be enabled in Settings. Cleaning never touches real files, app data, Android/obb or installed apps.": "大小来自最近一次只读扫描。已关闭的类别可在设置中启用。清理绝不会触碰真实文件、应用数据、Android/obb 或已安装应用。",
    "Sizes scanned {0}": "已扫描大小 {0}",
    "Skip categories in auto runs": "自动运行时跳过类别",
    "Skip list would exceed 1024 characters": "跳过列表将超过 1024 个字符",
    "Skip package": "跳过软件包",
    "Skipped": "已跳过",
    "Snapshot": "快照",
    "Stale OTA staging": "过期 OTA 暂存",
    "Stale install sessions": "过期安装会话",
    "Stale installs": "过期安装",
    "Stale shell bugreport archives older than the retention window; off by default.": "早于保留期限的旧 shell 错误报告归档；默认关闭。",
    "Stale shell bugreport archives older than {0} hours will be removed.": "将删除早于 {0} 小时的旧 shell 错误报告归档。",
    "Stale shell bugreport archives older than {0} hours; off by default.": "早于 {0} 小时的旧 shell 错误报告归档；默认关闭。",
    "Stale staging age (hours)": "过期暂存保留时长（小时）",
    "Start hour (0..23, local time) of the automatic cleanup window. Auto runs are allowed from start up to (not including) end; overnight windows wrap past midnight (for example 22 to 6). Set both to 0, or make start equal to end, to disable.": "自动清理时间窗口的起始小时（0..23，本地时间）。自动运行从起始时间到（不含）结束时间之间允许运行；跨午夜窗口可越过午夜（例如 22 到 6）。两者均设为 0，或起始等于结束，可禁用。",
    "Static preview mode": "静态预览模式",
    "Storage": "存储",
    "Storage Cleaner": "存储清理器",
    "Storage trend": "存储趋势",
    "Support bundle": "支持包",
    "Support bundle copied": "已复制支持包",
    "Support bundle downloaded": "已下载支持包",
    "Support bundle failed": "支持包生成失败",
    "System / vivo / MTK logs": "系统 / vivo / MTK 日志",
    "System / vivo / MTK logs (>{0}h)": "系统 / vivo / MTK 日志（>{0} 小时）",
    "Temp guard {0}°C": "温度保护 {0}°C",
    "Temperature": "温度",
    "The automatic log, last-run stamp and configuration are kept. Future cleanups will start a new history.": "自动日志、上次运行标记和配置会保留。未来的清理将开始新的历史。",
    "These categories will run now:": "以下类别将立即运行：",
    "This may take a few seconds": "这可能需要几秒钟",
    "This package name cannot be added to the skip list": "无法将此软件包名称加入跳过列表",
    "This removes all recorded cleanup runs from {0}.": "这将从 {0} 中移除所有已记录的清理运行。",
    "This rewrites {0} from the bundled {1}.": "这将用内置的 {1} 重写 {0}。",
    "Thumbs": "缩略图",
    "Tiếng Việt": "Tiếng Việt",
    "Total": "总计",
    "Total freed": "总释放",
    "Trash": "回收站",
    "Trash is emptied by manual runs, auto trash stays off, the low-space trigger, charging guard and Wi-Fi-only guard are disabled, quiet hours are off, the battery temperature guard, screen-off-only guard and auto notify stay off, retention returns to 24 hours / 30 days, history and log caps return to 200 lines, the auto-skip and external cache skip lists are cleared, dalvik cache, MediaStore trash, shell bugreports and auto cleanup recycling stay off.": "手动运行会清空回收站，自动清空回收站保持关闭，低空间触发、充电保护和仅 Wi-Fi 保护被禁用，静默时段关闭，电池温度保护、仅屏幕关闭保护和自动通知保持关闭，保留期限恢复为 24 小时 / 30 天，历史和日志上限恢复为 200 行，自动跳过列表和外部缓存跳过列表被清空，Dalvik 缓存、MediaStore 回收站、shell 错误报告和自动清理回收站保持关闭。",
    "Trigger": "触发方式",
    "Trim user-0 app caches and clear secondary-user cache folders.": "整理用户 0 的应用缓存并清空次要用户的缓存文件夹。",
    "Trim user-0 caches via PackageManager and clear secondary-user cache folders.": "通过 PackageManager 整理用户 0 缓存并清空次要用户缓存文件夹。",
    "Unexpected auto check response from clean.sh": "clean.sh 返回了意外的自动检查响应",
    "Unexpected cache inspector response from clean.sh": "来自 clean.sh 的意外缓存检查响应",
    "Unexpected import response": "意外的导入响应",
    "Unexpected status response from clean.sh": "来自 clean.sh 的意外状态响应",
    "Unexpected support bundle response from clean.sh": "clean.sh 返回了意外的支持包响应",
    "Unfinished install sessions older than 24 hours.": "早于 24 小时的未完成安装会话。",
    "Unfinished install sessions older than {0} hours.": "早于 {0} 小时的未完成安装会话。",
    "Unknown": "未知",
    "Unknown setting": "未知设置",
    "Unsupported setting type": "不支持的设置类型",
    "Updating {0} option": "正在更新 {0} 个选项",
    "Updating {0} options": "正在更新 {0} 个选项",
    "Use only letters, digits, dot, underscore, comma and space": "仅使用字母、数字、点、下划线、逗号和空格",
    "Use valid category keys: {0}": "请使用有效的类别键：{0}",
    "Used": "已用",
    "Validating and applying backup": "正在验证并应用备份",
    "View activity": "查看活动",
    "Vivo Storage Cleaner": "Vivo 存储清理器",
    "Vivo trash bins": "vivo 回收站",
    "Vivo trash bins will be permanently emptied for all media users (including App clone). Deleted files cannot be recovered.": "所有媒体用户（包括应用分身）的 vivo 回收站将被永久清空。已删除文件无法恢复。",
    "When above 0, log cleanup removes only regular log files older than this many hours (including tombstones) and keeps newer logs; the newest 32 tombstone files are always kept. 0 wipes the log directories as before, but tombstones are still age-filtered and capped at 32.": "大于 0 时，日志清理仅删除超过此小时数的普通日志文件（包括 tombstone）并保留较新日志；始终保留最新的 32 个 tombstone 文件。0 则像以前一样清空日志目录，但 tombstone 仍按时间过滤并最多保留 32 个。",
    "When free storage is below this many MB, a periodic check bypasses the minimum interval and cleans early (battery guard and switches still apply). 0 disables.": "当可用存储低于此 MB 数时，周期检查会绕过最小间隔并提前清理（电池保护和开关仍然生效）。0 表示禁用。",
    "Wi-Fi": "Wi-Fi",
    "Wi-Fi is disconnected": "Wi-Fi 未连接",
    "Wi-Fi only": "仅 Wi-Fi",
    "Wipe /data/dalvik-cache. Next boot is slower while Android rebuilds optimized code.": "清除 /data/dalvik-cache。Android 重建优化代码时下次启动较慢。",
    "Wipe /data/dalvik-cache; next boot is slower while it rebuilds.": "清除 /data/dalvik-cache；重建时下次启动较慢。",
    "Working…": "处理中…",
    "Would run": "将会运行",
    "Would skip": "将会跳过",
    "allowed": "允许",
    "another cleanup is running": "另一个清理正在运行",
    "auto": "自动",
    "auto cleanup is disabled": "自动清理已禁用",
    "auto needs ≥ {0}%": "自动清理要求电量 ≥ {0}%",
    "available now": "当前可用",
    "battery is below the minimum": "电池低于最低要求",
    "battery is too hot": "电池过热",
    "cache/ folders under Android/data + Android/media for all users; files kept.": "所有用户 Android/data 与 Android/media 下的 cache/ 文件夹；保留文件。",
    "charging": "充电中",
    "clean.sh exited with code {0}": "clean.sh 退出，代码 {0}",
    "clean.sh returned no output": "clean.sh 未返回输出",
    "com.spotify.music, com.google.android.apps.maps": "com.spotify.music, com.google.android.apps.maps",
    "connected": "已连接",
    "deferred": "已推迟",
    "device is not charging": "设备未充电",
    "disabled": "已禁用",
    "disconnected": "未连接",
    "estimated": "估算",
    "expected a JSON object": "应为 JSON 对象",
    "fetched {0}": "获取于 {0}",
    "first run": "首次运行",
    "in {0}h": "{0} 小时后",
    "interval": "间隔",
    "interval elapsed": "间隔已到",
    "largest cleanup": "最大单次清理",
    "low space": "低空间",
    "low-space cooldown is active": "低空间冷却中",
    "manual": "手动",
    "min {0}%": "最低 {0}%",
    "minimum interval has not elapsed": "尚未达到最小间隔",
    "n/a": "无",
    "never": "从未",
    "no battery guard": "无电池保护",
    "none": "无",
    "not charging": "未充电",
    "not created yet": "尚未创建",
    "not scheduled": "未计划",
    "now": "现在",
    "off": "关闭",
    "on": "开",
    "outside quiet hours": "不在静默时段内",
    "per run": "每次运行",
    "pure-script KernelSU module": "纯脚本 KernelSU 模块",
    "recorded runs": "已记录运行",
    "screen is on": "屏幕亮着",
    "slower next boot": "下次启动较慢",
    "trash, recents": "trash, recents",
    "unknown": "未知",
    "unknown time": "未知时间",
    "vivo / iQOO only": "仅限 vivo / iQOO",
    "vivo OS": "vivo OS",
    "{0} added to skip list (unsaved)": "已将 {0} 添加到跳过列表（未保存）",
    "{0} cached package · total {1} · clearable {2}": "{0} 个已缓存软件包 · 总计 {1} · 可清理 {2}",
    "{0} cached packages · total {1} · clearable {2}": "{0} 个已缓存软件包 · 总计 {1} · 可清理 {2}",
    "{0} config keys": "{0} 个配置项",
    "{0} devices": "{0} 款设备",
    "{0} history entries": "{0} 条历史记录",
    "{0} of {1} run · {2} only · newest first": "{1} 次运行中的 {0} 次 · 仅{2} · 最新在前",
    "{0} of {1} runs · {2} only · newest first": "{1} 次运行中的 {0} 次 · 仅{2} · 最新在前",
    "{0} recorded run · estimated from history": "已记录 {0} 次运行 · 根据历史估算",
    "{0} recorded runs · estimated from history": "已记录 {0} 次运行 · 根据历史估算",
    "{0} run": "{0} 次运行",
    "{0} runs": "{0} 次运行",
    "{0} storage users": "{0} 个存储用户",
    "{0} unsaved change": "{0} 项未保存更改",
    "{0} unsaved changes": "{0} 项未保存更改",
    "{0}% of total": "占总量的 {0}%",
    "{0}% used": "已用 {0}%",
    "Русский": "Русский",
    "简体中文": "简体中文"
  },
  "ru": {
    " (+{0} tied entries)": " (+{0} совпадений)",
    "(from last scan; actual space freed may differ)": "(по последнему сканированию; реально освобождено может отличаться)",
    ".transforms and .picker_transcoded caches for all media users.": "Кэши .transforms и .picker_transcoded для всех пользователей мультимедиа.",
    ">{0} days only": "только старше {0} дн.",
    ">{0}h only": "только старше {0} ч",
    "Action failed": "Ошибка действия",
    "Activity": "Активность",
    "Activity unavailable": "Активность недоступна",
    "After a low-space triggered automatic run, suppress further low-space early triggers for this many hours; normal interval logic still applies. 0 disables.": "После автоматического запуска из-за малого места подавлять повторные ранние триггеры в течение указанного числа часов; обычная логика интервала сохраняется. 0 отключает.",
    "All": "Все",
    "All cleanup categories are disabled in Settings. Enable at least one category before cleaning.": "Все категории очистки отключены в настройках. Включите хотя бы одну категорию перед очисткой.",
    "Allow cleanup after boot and on periodic checks while the phone stays booted.": "Разрешить очистку после загрузки и при периодических проверках, пока телефон включён.",
    "Already in the skip list": "Уже в списке пропуска",
    "Android": "Android",
    "App caches are trimmed for all users; apps may reload more slowly the first time.": "Кэши приложений очищаются для всех пользователей; приложения могут загружаться медленнее в первый раз.",
    "Auto": "Авто",
    "Auto OFF": "Авто ВЫКЛ",
    "Auto ON": "Авто ВКЛ",
    "Auto check": "Автопроверка",
    "Auto check copied": "Результат автопроверки скопирован",
    "Auto cleanup check": "Проверка автозапуска",
    "Auto cleanup log": "Журнал автоочистки",
    "Auto log has not been created yet.": "Журнал автоочистки ещё не создан.",
    "Auto log is empty": "Журнал автоочистки пуст",
    "Auto log is empty.": "Журнал автоочистки пуст.",
    "Auto log not created": "Журнал автоочистки не создан",
    "Auto log {0}": "Журнал автоочистки {0}",
    "Auto mode runs after boot and on periodic checks": "Авторежим запускается после загрузки и при периодических проверках",
    "Auto skip {0}": "Авто пропуск {0}",
    "Auto trash ON": "Автоочистка корзины вкл.",
    "Auto trash off": "Автоочистка корзины выкл.",
    "Automatic cleanup": "Автоматическая очистка",
    "Automatic cleanup is deferred below this level. 0 disables the battery guard.": "Автоочистка откладывается при уровне ниже этого значения. 0 отключает защиту по батарее.",
    "Automation": "Автоматизация",
    "Average": "Среднее",
    "Backoff active ({0}s left)": "Задержка активна (осталось {0} с)",
    "Backoff {0}h": "Задержка {0} ч",
    "Battery": "Батарея",
    "Battery & automation": "Батарея и автоматизация",
    "Battery guard off": "Защита по батарее выкл.",
    "Battery guard ≥ {0}%": "Защита батареи ≥ {0}%",
    "Battery {0}°C": "Батарея {0}°C",
    "Best run": "Лучший запуск",
    "Blocked": "Заблокировано",
    "Blocked by": "Причина блокировки",
    "Brand": "Бренд",
    "Bugreports": "Отчёты об ошибках",
    "Bugreports ON": "Отчёты об ошибках ВКЛ",
    "Building support bundle…": "Сбор пакета поддержки…",
    "Cache inspection failed": "Ошибка проверки кэша",
    "Cache inspection failed: {0}": "Ошибка проверки кэша: {0}",
    "Cache inspector": "Инспектор кэша",
    "Cache inspector ready": "Инспектор кэша готов",
    "Cancel": "Отмена",
    "Catalog": "Каталог",
    "Catalog IDs": "ID каталога",
    "Categories": "Категории",
    "Category keys excluded only from automatic runs; manual Action and WebUI runs still clean them. Space- or comma-separated. Keys: trash, logs, external, thumbs, media, recents, ota, stale, internal, dalvik, trashed, bugreports.": "Ключи категорий, исключаемые только из автоматических запусков; ручной запуск и WebUI всё равно их очищают. Через пробел или запятую. Ключи: trash, logs, external, thumbs, media, recents, ota, stale, internal, dalvik, trashed, bugreports.",
    "Category selection and cleanup require the KernelSU WebUI bridge.": "Выбор категорий и очистка требуют моста KernelSU WebUI.",
    "Change": "Изменение",
    "Changes apply to auto and manual runs": "Изменения применяются к авто- и ручным запускам",
    "Charging": "Зарядка",
    "Charging only": "Только при зарядке",
    "Check interval (hours)": "Интервал проверки (часы)",
    "Check {0}h": "Проверка {0} ч",
    "Checked categories run now; off categories must be enabled in Settings first.": "Отмеченные категории запускаются сразу; отключённые нужно сначала включить в настройках.",
    "Checking automatic cleanup…": "Проверка автоматического запуска…",
    "China": "Китай",
    "Choose backup file": "Выберите файл резервной копии",
    "Choose categories": "Выбрать категории",
    "Choose categories for this run": "Выберите категории для этого запуска",
    "Clean": "Очистка",
    "Clean now": "Очистить сейчас",
    "Clean now respects your Settings switches and runs every enabled category (including trash when enabled). Use the Clean tab to choose categories for a single run.": "«Очистить сейчас» учитывает переключатели в настройках и запускает все включённые категории (включая корзину, если она включена). Используйте вкладку «Очистка», чтобы выбрать категории для одного запуска.",
    "Clean now?": "Очистить сейчас?",
    "Clean selected": "Очистить выбранное",
    "Clean selected ({0})": "Очистить выбранное ({0})",
    "Clean selected categories?": "Очистить выбранные категории?",
    "Clean unavailable": "Очистка недоступна",
    "Clean {0}": "Очистить {0}",
    "Clean {0}?": "Очистить {0}?",
    "Cleaned": "Очищено",
    "Cleaned {0} · Free {1} → {2}": "Очищено {0} · Свободно {1} → {2}",
    "Cleaning enabled categories…": "Очистка включённых категорий…",
    "Cleaning selected categories…": "Очистка выбранных категорий…",
    "Cleaning {0}…": "Очистка {0}…",
    "Cleans only known cache / log / trash / staging locations. Real files and app data are never touched.": "Очищает только известные расположения кэша / журналов / корзины / временных данных. Реальные файлы и данные приложений не затрагиваются.",
    "Cleanup categories": "Категории очистки",
    "Cleanup complete": "Очистка завершена",
    "Cleanup complete · {0}": "Очистка завершена · {0}",
    "Cleanup failed (exit {0})": "Ошибка очистки (код {0})",
    "Cleanup finished with issues": "Очистка завершена с проблемами",
    "Cleanup finished, but refreshing status failed: {0}": "Очистка завершена, но не удалось обновить статус: {0}",
    "Cleanup finished.": "Очистка завершена.",
    "Cleanup history": "История очисток",
    "Cleanup history cleared": "История очисток очищена",
    "Cleanup history, statistics and auto log": "История очисток, статистика и журнал автоочистки",
    "Cleanup summary": "Сводка очистки",
    "Clear .thumbnails directories under every media user.": "Очищать каталоги .thumbnails у каждого пользователя мультимедиа.",
    "Clear .transforms and .picker_transcoded caches.": "Очищать кэши .transforms и .picker_transcoded.",
    "Clear cache/ folders under Android/data and Android/media; files are kept.": "Очищать папки cache/ в Android/data и Android/media; файлы сохраняются.",
    "Clear cleanup history?": "Очистить историю очисток?",
    "Clear history": "Очистить историю",
    "Clear log, crash, ANR, tombstone and dropbox directories; tombstones are age-filtered and capped at the 32 newest files.": "Очищать каталоги логов, сбоев, ANR, tombstone и dropbox; tombstone фильтруются по возрасту, сохраняются 32 самых новых файла.",
    "Clear recent-task snapshot directories (regenerated by Android).": "Очищать каталоги снимков недавних задач (Android создаёт их заново).",
    "Clearing history…": "Очистка истории…",
    "Close": "Закрыть",
    "Close WebUI": "Закрыть WebUI",
    "Codename": "Кодовое имя",
    "Command timed out after {0} seconds": "Команда превысила время ожидания ({0} с)",
    "Config backup & restore": "Резервное копирование и восстановление настроек",
    "Config backup contents": "Содержимое резервной копии настроек",
    "Config export failed": "Ошибка экспорта настроек",
    "Config export failed: {0}": "Ошибка экспорта настроек: {0}",
    "Config exported": "Настройки экспортированы",
    "Config file: {0}. Only changed keys are saved; comments in the file are preserved. Reset restores the bundled default.conf.": "Файл настроек: {0}. Сохраняются только изменённые ключи; комментарии в файле сохраняются. Сброс восстанавливает встроенный default.conf.",
    "Config imported · {0} option applied": "Настройки импортированы · применено параметров: {0}",
    "Config imported · {0} options applied": "Настройки импортированы · применено параметров: {0}",
    "Config imported, but refreshing status failed: {0}": "Настройки импортированы, но не удалось обновить статус: {0}",
    "Copy JSON": "Копировать JSON",
    "Copy text": "Копировать текст",
    "Copy unavailable; select the text manually": "Копирование недоступно; выделите текст вручную",
    "Could not load activity": "Не удалось загрузить активность",
    "Could not load configuration": "Не удалось загрузить настройки",
    "Could not load device status": "Не удалось загрузить состояние устройства",
    "Could not read the selected file": "Не удалось прочитать выбранный файл",
    "Dalvik": "Dalvik",
    "Dalvik ON": "Dalvik ВКЛ",
    "Dalvik cache": "Кэш Dalvik",
    "Dalvik cache (optional)": "Кэш Dalvik (необязательно)",
    "Dalvik cache wipe is enabled. The next boot may be slower while Android rebuilds optimized code.": "Включена очистка кэша Dalvik. Следующая загрузка может быть медленнее, пока Android пересобирает оптимизированный код.",
    "Dashboard": "Панель",
    "Defer automatic cleanup unless the battery status is Charging or Full. Manual Action and WebUI runs always execute; unreadable battery status does not block.": "Откладывать автоочистку, если статус батареи не «Заряжается» или «Полностью заряжена». Ручной запуск и WebUI выполняются всегда; нечитаемый статус батареи не блокирует.",
    "Defer automatic cleanup unless the screen is off. If the screen state cannot be determined, cleanup is allowed (fail-open). Manual Action and WebUI runs always execute.": "Откладывать автоочистку, если экран не выключен. Если состояние экрана не определить, очистка разрешается (fail-open). Ручной запуск и WebUI выполняются всегда.",
    "Defer automatic cleanup when known Wi-Fi interfaces are disconnected. If Wi-Fi state cannot be determined, cleanup is allowed (fail-open). Manual Action and WebUI runs always execute.": "Откладывать автоочистку, если известные Wi-Fi-интерфейсы отключены. Если состояние Wi-Fi не определить, очистка разрешается (fail-open). Ручной запуск и WebUI выполняются всегда.",
    "Defer automatic cleanup while the battery is hotter than this temperature (0..100; 0 disables). If the temperature cannot be read, cleanup is allowed (fail-open).": "Откладывать автоочистку, если батарея горячее этой температуры (0..100; 0 отключает). Если температуру не прочитать, очистка разрешается (fail-open).",
    "Delete .trashed-* media files older than the MediaStore trash retention window.": "Удалять медиафайлы .trashed-* старше срока хранения корзины MediaStore.",
    "Delete OTA staging entries older than the stale retention window; fresh files are kept.": "Удалять элементы OTA-подготовки старше срока хранения устаревших данных; свежие файлы сохраняются.",
    "Delete stale shell bugreport archives older than the stale retention window. Off by default.": "Удалять старые архивы bugreport оболочки старше срока хранения устаревших данных. По умолчанию выключено.",
    "Delete unfinished install sessions older than the stale retention window.": "Удалять незавершённые сессии установки старше срока хранения устаревших данных.",
    "Diagnostics": "Диагностика",
    "Diagnostics copied": "Диагностика скопирована",
    "Disabled": "Отключено",
    "Doctor ok {0} · warn {1} · fail {2}": "Диагностика: ок {0} · предупр. {1} · ошибок {2}",
    "Download JSON": "Скачать JSON",
    "Download unavailable; showing JSON": "Загрузка недоступна; показан JSON",
    "Download unavailable; showing config": "Загрузка недоступна; показаны настройки",
    "Download unavailable; showing log": "Загрузка недоступна; показан журнал",
    "Editing module configuration requires the KernelSU WebUI bridge.": "Редактирование настроек модуля требует моста KernelSU WebUI.",
    "Empty .vivoFileRecycleBin + Recycle for all users; keeps .nomedia.": "Очищать .vivoFileRecycleBin и Recycle для всех пользователей; .nomedia сохраняется.",
    "Empty .vivoFileRecycleBin and Recycle for all media users; keeps .nomedia.": "Очищать .vivoFileRecycleBin и Recycle для всех пользователей мультимедиа; .nomedia сохраняется.",
    "Empty trash in auto runs": "Очищать корзину при автоочистке",
    "Enable this category in Settings first": "Сначала включите эту категорию в настройках",
    "End hour (0..23, local time) of the automatic cleanup window. Auto runs are deferred outside this window. Manual Action and WebUI runs always execute.": "Конечный час (0..23, местное время) окна автоочистки. Вне окна авто-запуски откладываются. Ручной запуск и WebUI выполняются всегда.",
    "English": "English",
    "Enter a whole number from {0} to {1}": "Введите целое число от {0} до {1}",
    "Estimated from recorded cleanup history": "Оценка по записанной истории очисток",
    "Estimated reclaimable:": "Ожидаемо освободится:",
    "Every .thumbnails directory under each media user; keeps .nomedia.": "Все каталоги .thumbnails у каждого пользователя мультимедиа; .nomedia сохраняется.",
    "Every {0}h": "Каждые {0} ч",
    "Exit code {0}: {1}": "Код выхода {0}: {1}",
    "Export": "Экспорт",
    "Export all settings as a backup, or restore settings from a previous export.": "Экспортировать все настройки в резервную копию или восстановить из прежнего экспорта.",
    "Export auto log": "Экспорт журнала автоочистки",
    "Export cleanup history": "Экспорт истории очисток",
    "Export config": "Экспорт настроек",
    "Export log": "Экспорт журнала",
    "Exporting…": "Экспорт…",
    "Ext cache": "Внешний кэш",
    "External app caches": "Внешние кэши приложений",
    "External cache skip list": "Список пропуска внешнего кэша",
    "Filter cleanup history": "Фильтр истории очисток",
    "Firmware unavailable": "Прошивка недоступна",
    "Fix highlighted field": "Исправьте выделенное поле",
    "Fix highlighted fields ({0})": "Исправьте выделенные поля ({0})",
    "Fix the external skip list field first": "Сначала исправьте поле списка пропуска внешнего кэша",
    "Fix the highlighted fields": "Исправьте выделенные поля",
    "Free": "Свободно",
    "Free after": "Свободно после",
    "Free before": "Свободно до",
    "Free now": "Свободно сейчас",
    "Free space after recent cleanup runs": "Свободное место после последних запусков",
    "Free space now: {0}": "Свободно сейчас: {0}",
    "Free space trend chart": "График свободного места",
    "Free {0} of {1} MB threshold": "Свободно {0} при пороге {1} МБ",
    "Generated {0}": "Создано {0}",
    "Global": "Глобальная",
    "Healthy": "Исправно",
    "History": "История",
    "History cap {0} · log cap {1}": "Лимит истории {0} · лимит журнала {1}",
    "History export failed": "Ошибка экспорта истории",
    "History export failed: {0}": "Ошибка экспорта истории: {0}",
    "History exported · {0} run": "История экспортирована · запусков: {0}",
    "History exported · {0} runs": "История экспортирована · запусков: {0}",
    "History max lines": "Макс. строк истории",
    "How often the boot service re-checks while booted. 0 = only once after boot.": "Как часто загрузочная служба повторяет проверку, пока телефон включён. 0 = только один раз после загрузки.",
    "Import config": "Импорт настроек",
    "Imported files are validated before anything is written. Unknown keys or invalid values abort the import and leave your current config unchanged.": "Импортируемые файлы проверяются до записи. Неизвестные ключи или недопустимые значения прерывают импорт, оставляя текущие настройки без изменений.",
    "Importing config…": "Импорт настроек…",
    "India": "Индия",
    "Inspect caches": "Проверить кэши",
    "Inspecting caches…": "Проверка кэшей…",
    "Inspecting…": "Проверка…",
    "Internal": "Внутренний",
    "Internal app caches": "Внутренние кэши приложений",
    "Invalid JSON backup: {0}": "Недопустимая резервная копия JSON: {0}",
    "Invalid JSON from clean.sh: {0}": "Недопустимый JSON от clean.sh: {0}",
    "KernelSU WebUI bridge unavailable": "Мост KernelSU WebUI недоступен",
    "KernelSU WebUI bridge unavailable.": "Мост KernelSU WebUI недоступен.",
    "Language": "Язык",
    "Last clean / auto stamp": "Отметка последней очистки / авто",
    "Last run": "Последний запуск",
    "Last run: {0}": "Последний запуск: {0}",
    "Last {0} run · newest first": "Последние {0} запусков · сначала новые",
    "Last {0} runs · newest first": "Последние {0} запусков · сначала новые",
    "Latest": "Последнее",
    "Latest OTA": "Последнее OTA",
    "Loading configuration…": "Загрузка настроек…",
    "Loading history, statistics and auto log…": "Загрузка истории, статистики и журнала…",
    "Lock": "Блокировка",
    "Log export failed": "Ошибка экспорта журнала",
    "Log export failed: {0}": "Ошибка экспорта журнала: {0}",
    "Log exported · {0} line": "Журнал экспортирован · строк: {0}",
    "Log exported · {0} lines": "Журнал экспортирован · строк: {0}",
    "Log max lines": "Макс. строк журнала",
    "Log retention (hours)": "Хранение журналов (часы)",
    "Log retention returns to a full wipe and low-space cooldown returns to off.": "Хранение журналов возвращается к полной очистке, а задержка при малом месте отключается.",
    "Log retention {0}h": "Хранение журналов {0} ч",
    "Log {0}": "Журнал {0}",
    "Log, crash, ANR, tombstone and dropbox directories; tombstones are age-filtered and capped at the 32 newest files.": "Каталоги журналов, сбоев, ANR, tombstone и dropbox; tombstone фильтруются по возрасту, сохраняются 32 самых новых файла.",
    "Log, crash, ANR, tombstone and dropbox directories; removes only files older than {0} hours.": "Каталоги журналов, сбоев, ANR, tombstone и dropbox; удаляются только файлы старше {0} часов.",
    "Logs": "Журналы",
    "Low space {0} MB": "Мало места {0} МБ",
    "Low-space cooldown (hours)": "Задержка при малом месте (часы)",
    "Low-space cooldown {0}h": "Задержка при малом месте {0} ч",
    "Low-space run {0}": "Запуск при малом месте {0}",
    "Low-space trigger": "Триггер малого места",
    "Low-space trigger (MB)": "Порог малого места (МБ)",
    "Manual": "Вручную",
    "Matched": "Совпадение",
    "Max battery temperature (°C)": "Макс. температура батареи (°C)",
    "Maximum lines kept in the automatic cleanup log. The boot service trims the log before each check once it exceeds this cap or 64 KiB. Default 200.": "Максимум строк в журнале автоочистки. Загрузочная служба обрезает журнал перед каждой проверкой, когда он превышает этот лимит или 64 КиБ. По умолчанию 200.",
    "Maximum recorded cleanup-history entries kept; older entries are trimmed after a run. Default 200.": "Максимум записей истории очисток; старые записи обрезаются после запуска. По умолчанию 200.",
    "Measure reclaimable space. A scan never deletes anything.": "Измерить освобождаемое место. Сканирование ничего не удаляет.",
    "Media cache": "Медиакэш",
    "Media thumbnails": "Миниатюры медиа",
    "Media transform caches": "Кэши преобразования медиа",
    "MediaStore .trashed-* files older than 30 days.": "Файлы MediaStore .trashed-* старше 30 дней.",
    "MediaStore .trashed-* files older than {0} days will be removed.": "Будут удалены файлы MediaStore .trashed-* старше {0} дней.",
    "MediaStore .trashed-* files older than {0} days.": "Файлы MediaStore .trashed-* старше {0} дней.",
    "MediaStore trash": "Корзина MediaStore",
    "MediaStore trash (>30 days)": "Корзина MediaStore (>30 дней)",
    "MediaStore trash (>{0} days)": "Корзина MediaStore (>{0} дней)",
    "MediaStore trash (optional)": "Корзина MediaStore (необязательно)",
    "MediaStore trash ON": "Корзина MediaStore ВКЛ",
    "MediaStore trash age (days)": "Срок хранения корзины MediaStore (дни)",
    "Minimum battery (%)": "Мин. заряд батареи (%)",
    "Minimum interval (hours)": "Мин. интервал (часы)",
    "Minimum time between automatic runs. 0 = every check. Manual Action and WebUI runs always execute.": "Минимальное время между автоматическими запусками. 0 = при каждой проверке. Ручной запуск и WebUI выполняются всегда.",
    "Model": "Модель",
    "Module configuration": "Настройки модуля",
    "Must be 1024 characters or fewer": "Не более 1024 символов",
    "Must be 512 characters or fewer": "Не более 512 символов",
    "Must be between {0} and {1}": "Должно быть от {0} до {1}",
    "Must be on or off": "Должно быть включено или выключено",
    "Needs attention": "Требует внимания",
    "Next eligible": "Следующий запуск",
    "No changes to save": "Нет изменений для сохранения",
    "No cleanup categories are enabled in Settings": "В настройках не включено ни одной категории очистки",
    "No cleanup history yet. Run a cleanup to see totals here.": "Истории очисток пока нет. Запустите очистку, чтобы увидеть итоги.",
    "No cleanup runs recorded yet. Action and automatic runs will appear here.": "Записей об очистках пока нет. Ручные и автоматические запуски появятся здесь.",
    "No external app caches found.": "Внешние кэши приложений не найдены.",
    "No free-space trend yet. Run a cleanup to record storage levels.": "Пока нет динамики свободного места. Запустите очистку, чтобы записать уровень хранилища.",
    "No media storage users detected": "Пользователи мультимедиа не обнаружены",
    "No per-category totals recorded.": "Итоги по категориям не записаны.",
    "No runs recorded yet": "Запусков пока нет",
    "No scan": "Нет сканирования",
    "No scan yet. Tap {0} (read-only) to measure category sizes. Cleaning still uses your Settings switches.": "Сканирования ещё не было. Нажмите {0} (только чтение), чтобы измерить размеры категорий. Очистка всё равно учитывает переключатели в настройках.",
    "No scan yet. Tap {0} to measure what can be reclaimed before cleaning.": "Сканирования ещё не было. Нажмите {0}, чтобы измерить освобождаемое место перед очисткой.",
    "No space reclaimed": "Место не освобождено",
    "No {0} runs in the last {1} recorded run.": "Среди последних записанных запусков ({1}) нет запусков «{0}».",
    "No {0} runs in the last {1} recorded runs.": "Среди последних записанных запусков ({1}) нет запусков «{0}».",
    "Not listed in catalog snapshot": "Нет в снимке каталога",
    "Not scanned": "Не сканировано",
    "Notify ON": "Уведомления ВКЛ",
    "Notify after auto cleanup": "Уведомлять после автоочистки",
    "OK": "ОК",
    "OTA": "OTA",
    "OTA staging entries older than 24 hours; fresh files are kept.": "Элементы OTA-подготовки старше 24 часов; свежие файлы сохраняются.",
    "OTA staging entries older than {0} hours; fresh files are kept.": "Элементы OTA-подготовки старше {0} часов; свежие файлы сохраняются.",
    "Off by default so deleted files stay recoverable after automatic cleanup. Manual runs still empty trash when its category switch is on.": "По умолчанию выключено, чтобы удалённые файлы оставались восстановимыми после автоочистки. Ручной запуск всё равно очищает корзину, если её переключатель включён.",
    "Off in Settings": "Выключено в настройках",
    "Oldest": "Самое старое",
    "Only clean on Wi-Fi": "Только при Wi-Fi",
    "Only clean while charging": "Только при зарядке",
    "Only clean while screen is off": "Только при выключенном экране",
    "Open this page from KernelSU Manager → module → WebUI": "Откройте эту страницу через KernelSU Manager → модуль → WebUI",
    "Open this page from KernelSU Manager → module → WebUI. Settings and cleanup actions are disabled in preview mode.": "Откройте эту страницу через KernelSU Manager → модуль → WebUI. В режиме просмотра настройки и действия очистки отключены.",
    "Other": "Другое",
    "Packages whose external cache is never cleared. Comma- or space-separated; letters, digits, dot, underscore, comma and space; up to 1024 characters. Use the cache inspector below to find heavy packages. Example: com.spotify.music, com.google.android.apps.maps": "Пакеты, внешний кэш которых никогда не очищается. Через запятую или пробел; допустимы буквы, цифры, точка, подчёркивание, запятая и пробел; до 1024 символов. Используйте инспектор кэша ниже, чтобы найти крупные пакеты. Пример: com.spotify.music, com.google.android.apps.maps",
    "Paste a config backup (KEY=VALUE lines) or choose a backup file. Only keys present in the backup are updated; comments and blank lines are ignored.": "Вставьте резервную копию настроек (строки KEY=VALUE) или выберите файл. Обновляются только ключи из копии; комментарии и пустые строки игнорируются.",
    "Paste or choose a config backup first.": "Сначала вставьте или выберите резервную копию настроек.",
    "Please keep the WebUI open": "Не закрывайте WebUI",
    "Post a notification summarizing each completed automatic cleanup. Fail-silent when notifications are unavailable.": "Показывать уведомление с итогами каждой завершённой автоочистки. При недоступности уведомлений — без ошибок.",
    "Potential": "Потенциал",
    "Potential for {0} enabled categories": "Потенциал для включённых категорий: {0}",
    "Potential for {0} enabled category": "Потенциал для {0} включённой категории",
    "Quiet hours": "Тихие часы",
    "Quiet hours {0}-{1}": "Тихие часы {0}-{1}",
    "Quiet-hours end (hour)": "Конец тихих часов (час)",
    "Quiet-hours start (hour)": "Начало тихих часов (час)",
    "Raw JSON": "Исходный JSON",
    "Raw output": "Исходный вывод",
    "Read-only checks for root, device, storage, guards and module files.": "Проверки только для чтения: root, устройство, хранилище, защиты и файлы модуля.",
    "Read-only checks; nothing is changed": "Проверки только для чтения; ничего не изменяется",
    "Read-only diagnostics; nothing is changed": "Диагностика только для чтения; ничего не изменяется",
    "Read-only evaluation; nothing is changed": "Оценка только для чтения; ничего не изменяется",
    "Read-only scan": "Сканирование только для чтения",
    "Read-only scan of Android/data + Android/media caches for all users. Add heavy packages to the skip list, then save changes.": "Сканирование только для чтения кэшей Android/data и Android/media для всех пользователей. Добавьте крупные пакеты в список пропуска, затем сохраните изменения.",
    "Read-only scan; nothing is deleted": "Сканирование только для чтения; ничего не удаляется",
    "Reading cleanup history, statistics and the automatic log requires the KernelSU WebUI bridge.": "Для чтения истории очисток, статистики и журнала автоочистки требуется мост KernelSU WebUI.",
    "Reading device and storage…": "Чтение данных устройства и хранилища…",
    "Real files, app data, Android/obb, installed apps and system partitions are not touched. Open logs or active caches may free space after reboot.": "Реальные файлы, данные приложений, Android/obb, установленные приложения и системные разделы не затрагиваются. Открытые журналы или активные кэши могут освободить место после перезагрузки.",
    "Reason": "Причина",
    "Recent-task snapshots": "Снимки недавних задач",
    "Recent-task snapshots; Android regenerates them automatically.": "Снимки недавних задач; Android воссоздаёт их автоматически.",
    "Recents": "Недавние",
    "Refresh": "Обновить",
    "Remove MediaStore .trashed-* files older than this many days when MediaStore trash cleanup is enabled. Default 30.": "Удалять файлы MediaStore .trashed-* старше указанного числа дней, когда включена очистка корзины MediaStore. По умолчанию 30.",
    "Remove OTA staging leftovers and unfinished install sessions older than this many hours. Default 24.": "Удалять остатки OTA-подготовки и незавершённые сессии установки старше указанного числа часов. По умолчанию 24.",
    "Removing recorded cleanup runs": "Удаление записанных очисток",
    "Reset defaults": "Сбросить по умолчанию",
    "Reset settings to defaults?": "Сбросить настройки на значения по умолчанию?",
    "Resetting settings…": "Сброс настроек…",
    "Restoring bundled defaults": "Восстановление встроенных значений по умолчанию",
    "Results open in a modal. Copy JSON or text when troubleshooting.": "Результаты открываются в окне. При устранении неполадок копируйте JSON или текст.",
    "Retention": "Хранение",
    "Retention {0}h / {1}d": "Хранение {0} ч / {1} дн.",
    "Retry": "Повторить",
    "Root commands are only available inside the KernelSU WebUI bridge. When opened there, this page shows device and storage info, runs read-only scans, cleans selected categories, edits module settings, and reads history / auto logs.": "Команды root доступны только через мост KernelSU WebUI. При открытии там эта страница показывает сведения об устройстве и хранилище, запускает сканирование только для чтения, очищает выбранные категории, редактирует настройки модуля и читает историю / журналы автоочистки.",
    "Run a read-only inspection to see which packages use the most external cache space. Skipping a package keeps its cache folders intact on future cleanups.": "Запустите проверку только для чтения, чтобы увидеть, какие пакеты занимают больше всего внешнего кэша. Пропуск пакета сохраняет его папки кэша при будущих очистках.",
    "Run diagnostics": "Запустить диагностику",
    "Running diagnostics…": "Выполнение диагностики…",
    "Runs": "Запуски",
    "Save changes": "Сохранить изменения",
    "Saving settings…": "Сохранение настроек…",
    "Scan": "Сканировать",
    "Scan complete · {0}": "Сканирование завершено · {0}",
    "Scan failed": "Ошибка сканирования",
    "Scan failed: {0}": "Ошибка сканирования: {0}",
    "Scan now": "Сканировать сейчас",
    "Scan ready": "Сканирование готово",
    "Scanned {0}": "Сканировано {0}",
    "Scanning category sizes…": "Сканирование размеров категорий…",
    "Scanning storage for category sizes…": "Сканирование хранилища для определения размеров категорий…",
    "Scanning storage…": "Сканирование хранилища…",
    "Scanning…": "Сканирование…",
    "Screen": "Экран",
    "Screen off only": "Только экран выключен",
    "Sections": "Разделы",
    "Select all": "Выбрать все",
    "Select at least one enabled category": "Выберите хотя бы одну включённую категорию",
    "Select none": "Снять выбор",
    "Selected potential · {0} selected · {1} enabled in Settings": "Потенциал выбранного · выбрано {0} · включено в настройках {1}",
    "Settings": "Настройки",
    "Settings reset to defaults": "Настройки сброшены",
    "Settings reset, but refreshing status failed: {0}": "Настройки сброшены, но не удалось обновить статус: {0}",
    "Settings saved": "Настройки сохранены",
    "Settings saved, but refreshing status failed: {0}": "Настройки сохранены, но не удалось обновить статус: {0}",
    "Settings unavailable": "Настройки недоступны",
    "Shell bugreports": "Bugreport оболочки",
    "Shell bugreports (>{0}h)": "Bugreport оболочки (>{0} ч)",
    "Shell bugreports (optional)": "Bugreport оболочки (необязательно)",
    "Sizes come from the latest read-only scan. Off categories can be enabled in Settings. Cleaning never touches real files, app data, Android/obb or installed apps.": "Размеры основаны на последнем сканировании только для чтения. Отключённые категории можно включить в настройках. Очистка никогда не затрагивает реальные файлы, данные приложений, Android/obb или установленные приложения.",
    "Sizes scanned {0}": "Размеры отсканированы {0}",
    "Skip categories in auto runs": "Пропускать категории при автоочистке",
    "Skip list would exceed 1024 characters": "Список пропуска превысит 1024 символа",
    "Skip package": "Пропустить пакет",
    "Skipped": "Пропущено",
    "Snapshot": "Снимок",
    "Stale OTA staging": "Старая OTA-подготовка",
    "Stale install sessions": "Старые сессии установки",
    "Stale installs": "Старые установки",
    "Stale shell bugreport archives older than the retention window; off by default.": "Старые архивы bugreport оболочки старше срока хранения; по умолчанию выключено.",
    "Stale shell bugreport archives older than {0} hours will be removed.": "Будут удалены старые архивы bugreport оболочки старше {0} часов.",
    "Stale shell bugreport archives older than {0} hours; off by default.": "Старые архивы bugreport оболочки старше {0} часов; по умолчанию выключено.",
    "Stale staging age (hours)": "Срок хранения старых данных (часы)",
    "Start hour (0..23, local time) of the automatic cleanup window. Auto runs are allowed from start up to (not including) end; overnight windows wrap past midnight (for example 22 to 6). Set both to 0, or make start equal to end, to disable.": "Начальный час (0..23, местное время) окна автоочистки. Авто-запуски разрешены с начального часа до конечного (не включая его); окна через полночь переходят на следующие сутки (например, 22–6). Чтобы отключить, задайте оба 0 или сделайте начало равным концу.",
    "Static preview mode": "Режим статического просмотра",
    "Storage": "Хранилище",
    "Storage Cleaner": "Очистка памяти",
    "Storage trend": "Динамика хранилища",
    "Support bundle": "Пакет поддержки",
    "Support bundle copied": "Пакет поддержки скопирован",
    "Support bundle downloaded": "Пакет поддержки скачан",
    "Support bundle failed": "Ошибка пакета поддержки",
    "System / vivo / MTK logs": "Системные журналы / vivo / MTK",
    "System / vivo / MTK logs (>{0}h)": "Системные / vivo / MTK журналы (>{0} ч)",
    "Temp guard {0}°C": "Защита по температуре {0}°C",
    "Temperature": "Температура",
    "The automatic log, last-run stamp and configuration are kept. Future cleanups will start a new history.": "Журнал автоочистки, отметка последнего запуска и настройки сохраняются. Будущие очистки начнут новую историю.",
    "These categories will run now:": "Эти категории будут запущены сейчас:",
    "This may take a few seconds": "Это может занять несколько секунд",
    "This package name cannot be added to the skip list": "Это имя пакета нельзя добавить в список пропуска",
    "This removes all recorded cleanup runs from {0}.": "Это удалит все записанные очистки из {0}.",
    "This rewrites {0} from the bundled {1}.": "Это перезапишет {0} встроенным {1}.",
    "Thumbs": "Миниатюры",
    "Tiếng Việt": "Tiếng Việt",
    "Total": "Всего",
    "Total freed": "Всего освобождено",
    "Trash": "Корзина",
    "Trash is emptied by manual runs, auto trash stays off, the low-space trigger, charging guard and Wi-Fi-only guard are disabled, quiet hours are off, the battery temperature guard, screen-off-only guard and auto notify stay off, retention returns to 24 hours / 30 days, history and log caps return to 200 lines, the auto-skip and external cache skip lists are cleared, dalvik cache, MediaStore trash, shell bugreports and auto cleanup recycling stay off.": "Ручной запуск очищает корзину, автоочистка корзины остаётся выключенной, порог малого места, защита по зарядке и Wi-Fi отключены, тихие часы выключены, защита по температуре батареи, режим «только экран выключен» и автоуведомления выключены, срок хранения возвращается к 24 часам / 30 дням, лимиты истории и журнала — к 200 строкам, списки авто-пропуска и пропуска внешнего кэша очищаются, кэш Dalvik, корзина MediaStore, bugreport оболочки и автоочистка корзины остаются выключенными.",
    "Trigger": "Триггер",
    "Trim user-0 app caches and clear secondary-user cache folders.": "Очищать кэши приложений пользователя 0 и папки кэша вторичных пользователей.",
    "Trim user-0 caches via PackageManager and clear secondary-user cache folders.": "Очищать кэши пользователя 0 через PackageManager и папки кэша вторичных пользователей.",
    "Unexpected auto check response from clean.sh": "Неожиданный ответ автопроверки от clean.sh",
    "Unexpected cache inspector response from clean.sh": "Неожиданный ответ инспектора кэша от clean.sh",
    "Unexpected import response": "Неожиданный ответ импорта",
    "Unexpected status response from clean.sh": "Неожиданный ответ состояния от clean.sh",
    "Unexpected support bundle response from clean.sh": "Неожиданный ответ пакета поддержки от clean.sh",
    "Unfinished install sessions older than 24 hours.": "Незавершённые сессии установки старше 24 часов.",
    "Unfinished install sessions older than {0} hours.": "Незавершённые сессии установки старше {0} часов.",
    "Unknown": "Неизвестно",
    "Unknown setting": "Неизвестный параметр",
    "Unsupported setting type": "Неподдерживаемый тип параметра",
    "Updating {0} option": "Обновление параметров: {0}",
    "Updating {0} options": "Обновление параметров: {0}",
    "Use only letters, digits, dot, underscore, comma and space": "Используйте только буквы, цифры, точку, подчёркивание, запятую и пробел",
    "Use valid category keys: {0}": "Используйте допустимые ключи категорий: {0}",
    "Used": "Занято",
    "Validating and applying backup": "Проверка и применение резервной копии",
    "View activity": "Открыть активность",
    "Vivo Storage Cleaner": "Vivo Очистка памяти",
    "Vivo trash bins": "Корзины vivo",
    "Vivo trash bins will be permanently emptied for all media users (including App clone). Deleted files cannot be recovered.": "Корзины vivo будут безвозвратно очищены для всех пользователей мультимедиа (включая клоны приложений). Удалённые файлы нельзя восстановить.",
    "When above 0, log cleanup removes only regular log files older than this many hours (including tombstones) and keeps newer logs; the newest 32 tombstone files are always kept. 0 wipes the log directories as before, but tombstones are still age-filtered and capped at 32.": "Если больше 0, очистка журналов удаляет только обычные файлы старше указанного числа часов (включая tombstone), сохраняя новые; 32 самых новых файла tombstone сохраняются всегда. 0 очищает каталоги журналов как раньше, но tombstone всё равно фильтруются по возрасту, сохраняются 32 самых новых файла.",
    "When free storage is below this many MB, a periodic check bypasses the minimum interval and cleans early (battery guard and switches still apply). 0 disables.": "Когда свободного места меньше указанного числа МБ, периодическая проверка обходит минимальный интервал и запускает очистку раньше (защита батареи и переключатели всё ещё действуют). 0 отключает.",
    "Wi-Fi": "Wi-Fi",
    "Wi-Fi is disconnected": "Wi-Fi отключён",
    "Wi-Fi only": "Только Wi-Fi",
    "Wipe /data/dalvik-cache. Next boot is slower while Android rebuilds optimized code.": "Очистить /data/dalvik-cache. Следующая загрузка будет медленнее, пока Android пересобирает оптимизированный код.",
    "Wipe /data/dalvik-cache; next boot is slower while it rebuilds.": "Очистить /data/dalvik-cache; следующая загрузка будет медленнее, пока он пересобирается.",
    "Working…": "Выполняется…",
    "Would run": "Будет запущено",
    "Would skip": "Будет пропущено",
    "allowed": "разрешено",
    "another cleanup is running": "выполняется другая очистка",
    "auto": "авто",
    "auto cleanup is disabled": "автоочистка отключена",
    "auto needs ≥ {0}%": "авто требует ≥ {0}%",
    "available now": "доступно сейчас",
    "battery is below the minimum": "заряд ниже минимума",
    "battery is too hot": "батарея перегрета",
    "cache/ folders under Android/data + Android/media for all users; files kept.": "Папки cache/ в Android/data и Android/media для всех пользователей; файлы сохраняются.",
    "charging": "заряжается",
    "clean.sh exited with code {0}": "clean.sh завершён с кодом {0}",
    "clean.sh returned no output": "clean.sh не вернул вывода",
    "com.spotify.music, com.google.android.apps.maps": "com.spotify.music, com.google.android.apps.maps",
    "connected": "подключено",
    "deferred": "отложено",
    "device is not charging": "устройство не заряжается",
    "disabled": "отключено",
    "disconnected": "отключено",
    "estimated": "оценка",
    "expected a JSON object": "ожидался объект JSON",
    "fetched {0}": "получено {0}",
    "first run": "первый запуск",
    "in {0}h": "через {0} ч",
    "interval": "интервал",
    "interval elapsed": "интервал истёк",
    "largest cleanup": "самая большая очистка",
    "low space": "мало места",
    "low-space cooldown is active": "действует задержка при малом месте",
    "manual": "вручную",
    "min {0}%": "минимум {0}%",
    "minimum interval has not elapsed": "минимальный интервал ещё не прошёл",
    "n/a": "н/д",
    "never": "никогда",
    "no battery guard": "без защиты по батарее",
    "none": "нет",
    "not charging": "не заряжается",
    "not created yet": "ещё не создан",
    "not scheduled": "не запланировано",
    "now": "сейчас",
    "off": "выкл.",
    "on": "вкл.",
    "outside quiet hours": "вне тихих часов",
    "per run": "за запуск",
    "pure-script KernelSU module": "чисто скриптовый модуль KernelSU",
    "recorded runs": "записанные запуски",
    "screen is on": "экран включён",
    "slower next boot": "медленнее следующая загрузка",
    "trash, recents": "trash, recents",
    "unknown": "неизвестно",
    "unknown time": "неизвестное время",
    "vivo / iQOO only": "только vivo / iQOO",
    "vivo OS": "vivo OS",
    "{0} added to skip list (unsaved)": "{0} добавлен в список пропуска (не сохранено)",
    "{0} cached package · total {1} · clearable {2}": "Кэшированных пакетов: {0} · всего {1} · можно очистить {2}",
    "{0} cached packages · total {1} · clearable {2}": "Кэшированных пакетов: {0} · всего {1} · можно очистить {2}",
    "{0} config keys": "{0} параметров конфигурации",
    "{0} devices": "устройств: {0}",
    "{0} history entries": "{0} записей истории",
    "{0} of {1} run · {2} only · newest first": "{0} из {1} запусков · только {2} · сначала новые",
    "{0} of {1} runs · {2} only · newest first": "{0} из {1} запусков · только {2} · сначала новые",
    "{0} recorded run · estimated from history": "Записано запусков: {0} · оценка по истории",
    "{0} recorded runs · estimated from history": "Записано запусков: {0} · оценка по истории",
    "{0} run": "запусков: {0}",
    "{0} runs": "запусков: {0}",
    "{0} storage users": "пользователей хранилища: {0}",
    "{0} unsaved change": "несохранённых изменений: {0}",
    "{0} unsaved changes": "несохранённых изменений: {0}",
    "{0}% of total": "{0}% от общего",
    "{0}% used": "занято {0}%",
    "Русский": "Русский",
    "简体中文": "简体中文"
  },
  "vi": {
    " (+{0} tied entries)": " (+{0} mục trùng)",
    "(from last scan; actual space freed may differ)": "(từ lần quét trước; dung lượng giải phóng thực tế có thể khác)",
    ".transforms and .picker_transcoded caches for all media users.": "Bộ nhớ đệm .transforms và .picker_transcoded cho tất cả người dùng phương tiện.",
    ">{0} days only": "chỉ >{0} ngày",
    ">{0}h only": "chỉ >{0} giờ",
    "Action failed": "Thao tác thất bại",
    "Activity": "Hoạt động",
    "Activity unavailable": "Không có hoạt động",
    "After a low-space triggered automatic run, suppress further low-space early triggers for this many hours; normal interval logic still applies. 0 disables.": "Sau lần chạy tự động do dung lượng thấp, tạm chặn kích hoạt sớm vì dung lượng thấp trong số giờ này; logic khoảng thời gian bình thường vẫn áp dụng. 0 tắt.",
    "All": "Tất cả",
    "All cleanup categories are disabled in Settings. Enable at least one category before cleaning.": "Tất cả danh mục dọn dẹp đã bị tắt trong Cài đặt. Hãy bật ít nhất một danh mục trước khi dọn dẹp.",
    "Allow cleanup after boot and on periodic checks while the phone stays booted.": "Cho phép dọn dẹp sau khi khởi động và định kỳ khi điện thoại đang bật.",
    "Already in the skip list": "Đã có trong danh sách bỏ qua",
    "Android": "Android",
    "App caches are trimmed for all users; apps may reload more slowly the first time.": "Bộ nhớ đệm ứng dụng được dọn cho tất cả người dùng; ứng dụng có thể tải chậm hơn lần đầu.",
    "Auto": "Tự động",
    "Auto OFF": "Tự động TẮT",
    "Auto ON": "Tự động BẬT",
    "Auto check": "Kiểm tra tự động",
    "Auto check copied": "Đã sao chép kết quả kiểm tra tự động",
    "Auto cleanup check": "Kiểm tra tự động dọn dẹp",
    "Auto cleanup log": "Nhật ký dọn dẹp tự động",
    "Auto log has not been created yet.": "Chưa tạo nhật ký tự động.",
    "Auto log is empty": "Nhật ký tự động trống",
    "Auto log is empty.": "Nhật ký tự động trống.",
    "Auto log not created": "Chưa tạo nhật ký tự động",
    "Auto log {0}": "Nhật ký tự động {0}",
    "Auto mode runs after boot and on periodic checks": "Chế độ tự động chạy sau khởi động và kiểm tra định kỳ",
    "Auto skip {0}": "Tự động bỏ qua {0}",
    "Auto trash ON": "Tự động dọn thùng rác BẬT",
    "Auto trash off": "Tự động dọn thùng rác TẮT",
    "Automatic cleanup": "Dọn dẹp tự động",
    "Automatic cleanup is deferred below this level. 0 disables the battery guard.": "Dọn dẹp tự động bị hoãn khi dưới mức này. 0 tắt bảo vệ pin.",
    "Automation": "Tự động hóa",
    "Average": "Trung bình",
    "Backoff active ({0}s left)": "Đang tạm hoãn (còn {0} giây)",
    "Backoff {0}h": "Tạm hoãn {0} giờ",
    "Battery": "Pin",
    "Battery & automation": "Pin & tự động hóa",
    "Battery guard off": "Bảo vệ pin TẮT",
    "Battery guard ≥ {0}%": "Bảo vệ pin ≥ {0}%",
    "Battery {0}°C": "Pin {0}°C",
    "Best run": "Lần tốt nhất",
    "Blocked": "Bị chặn",
    "Blocked by": "Bị chặn bởi",
    "Brand": "Thương hiệu",
    "Bugreports": "Báo cáo lỗi",
    "Bugreports ON": "Báo cáo lỗi BẬT",
    "Building support bundle…": "Đang tạo gói hỗ trợ…",
    "Cache inspection failed": "Kiểm tra bộ nhớ đệm thất bại",
    "Cache inspection failed: {0}": "Kiểm tra bộ nhớ đệm thất bại: {0}",
    "Cache inspector": "Trình kiểm tra bộ nhớ đệm",
    "Cache inspector ready": "Trình kiểm tra bộ nhớ đệm sẵn sàng",
    "Cancel": "Hủy",
    "Catalog": "Danh mục thiết bị",
    "Catalog IDs": "ID danh mục",
    "Categories": "Danh mục",
    "Category keys excluded only from automatic runs; manual Action and WebUI runs still clean them. Space- or comma-separated. Keys: trash, logs, external, thumbs, media, recents, ota, stale, internal, dalvik, trashed, bugreports.": "Khóa danh mục chỉ bị loại khỏi lần chạy tự động; thao tác thủ công và WebUI vẫn dọn chúng. Phân tách bằng dấu cách hoặc dấu phẩy. Khóa: trash, logs, external, thumbs, media, recents, ota, stale, internal, dalvik, trashed, bugreports.",
    "Category selection and cleanup require the KernelSU WebUI bridge.": "Chọn danh mục và dọn dẹp cần cầu nối KernelSU WebUI.",
    "Change": "Thay đổi",
    "Changes apply to auto and manual runs": "Thay đổi áp dụng cho cả chạy tự động và thủ công",
    "Charging": "Đang sạc",
    "Charging only": "Chỉ khi sạc",
    "Check interval (hours)": "Khoảng kiểm tra (giờ)",
    "Check {0}h": "Kiểm tra {0} giờ",
    "Checked categories run now; off categories must be enabled in Settings first.": "Danh mục được chọn sẽ chạy ngay; danh mục đang tắt phải bật trong Cài đặt trước.",
    "Checking automatic cleanup…": "Đang kiểm tra dọn dẹp tự động…",
    "China": "Trung Quốc",
    "Choose backup file": "Chọn tệp sao lưu",
    "Choose categories": "Chọn danh mục",
    "Choose categories for this run": "Chọn danh mục cho lần chạy này",
    "Clean": "Dọn dẹp",
    "Clean now": "Dọn dẹp ngay",
    "Clean now respects your Settings switches and runs every enabled category (including trash when enabled). Use the Clean tab to choose categories for a single run.": "Dọn dẹp ngay tuân theo công tắc trong Cài đặt và chạy mọi danh mục đã bật (bao gồm thùng rác khi được bật). Dùng thẻ Dọn dẹp để chọn danh mục cho một lần chạy.",
    "Clean now?": "Dọn dẹp ngay?",
    "Clean selected": "Dọn mục đã chọn",
    "Clean selected ({0})": "Dọn mục đã chọn ({0})",
    "Clean selected categories?": "Dọn các danh mục đã chọn?",
    "Clean unavailable": "Không thể dọn dẹp",
    "Clean {0}": "Dọn {0}",
    "Clean {0}?": "Dọn {0}?",
    "Cleaned": "Đã dọn",
    "Cleaned {0} · Free {1} → {2}": "Đã dọn {0} · Trống {1} → {2}",
    "Cleaning enabled categories…": "Đang dọn các danh mục đã bật…",
    "Cleaning selected categories…": "Đang dọn các danh mục đã chọn…",
    "Cleaning {0}…": "Đang dọn {0}…",
    "Cleans only known cache / log / trash / staging locations. Real files and app data are never touched.": "Chỉ dọn các vị trí bộ nhớ đệm / log / thùng rác / tạm đã biết. Không bao giờ đụng đến tệp thật và dữ liệu ứng dụng.",
    "Cleanup categories": "Danh mục dọn dẹp",
    "Cleanup complete": "Dọn dẹp hoàn tất",
    "Cleanup complete · {0}": "Dọn dẹp hoàn tất · {0}",
    "Cleanup failed (exit {0})": "Dọn dẹp thất bại (mã {0})",
    "Cleanup finished with issues": "Dọn dẹp xong nhưng có vấn đề",
    "Cleanup finished, but refreshing status failed: {0}": "Dọn dẹp xong nhưng làm mới trạng thái thất bại: {0}",
    "Cleanup finished.": "Dọn dẹp hoàn tất.",
    "Cleanup history": "Lịch sử dọn dẹp",
    "Cleanup history cleared": "Đã xóa lịch sử dọn dẹp",
    "Cleanup history, statistics and auto log": "Lịch sử dọn dẹp, thống kê và nhật ký tự động",
    "Cleanup summary": "Tóm tắt dọn dẹp",
    "Clear .thumbnails directories under every media user.": "Xóa thư mục .thumbnails của mọi người dùng phương tiện.",
    "Clear .transforms and .picker_transcoded caches.": "Xóa bộ nhớ đệm .transforms và .picker_transcoded.",
    "Clear cache/ folders under Android/data and Android/media; files are kept.": "Xóa thư mục cache/ trong Android/data và Android/media; giữ nguyên tệp.",
    "Clear cleanup history?": "Xóa lịch sử dọn dẹp?",
    "Clear history": "Xóa lịch sử",
    "Clear log, crash, ANR, tombstone and dropbox directories; tombstones are age-filtered and capped at the 32 newest files.": "Xóa thư mục log, crash, ANR, tombstone và dropbox; tombstone được lọc theo thời gian và giữ tối đa 32 tệp mới nhất.",
    "Clear recent-task snapshot directories (regenerated by Android).": "Xóa thư mục ảnh chụp tác vụ gần đây (Android sẽ tự tạo lại).",
    "Clearing history…": "Đang xóa lịch sử…",
    "Close": "Đóng",
    "Close WebUI": "Đóng WebUI",
    "Codename": "Tên mã",
    "Command timed out after {0} seconds": "Lệnh quá thời gian sau {0} giây",
    "Config backup & restore": "Sao lưu & khôi phục cấu hình",
    "Config backup contents": "Nội dung sao lưu cấu hình",
    "Config export failed": "Xuất cấu hình thất bại",
    "Config export failed: {0}": "Xuất cấu hình thất bại: {0}",
    "Config exported": "Đã xuất cấu hình",
    "Config file: {0}. Only changed keys are saved; comments in the file are preserved. Reset restores the bundled default.conf.": "Tệp cấu hình: {0}. Chỉ lưu các khóa đã thay đổi; chú thích trong tệp được giữ nguyên. Đặt lại sẽ khôi phục default.conf đi kèm.",
    "Config imported · {0} option applied": "Đã nhập cấu hình · áp dụng {0} tùy chọn",
    "Config imported · {0} options applied": "Đã nhập cấu hình · áp dụng {0} tùy chọn",
    "Config imported, but refreshing status failed: {0}": "Đã nhập cấu hình nhưng làm mới trạng thái thất bại: {0}",
    "Copy JSON": "Sao chép JSON",
    "Copy text": "Sao chép văn bản",
    "Copy unavailable; select the text manually": "Không thể sao chép; hãy chọn văn bản thủ công",
    "Could not load activity": "Không tải được hoạt động",
    "Could not load configuration": "Không tải được cấu hình",
    "Could not load device status": "Không tải được trạng thái thiết bị",
    "Could not read the selected file": "Không đọc được tệp đã chọn",
    "Dalvik": "Dalvik",
    "Dalvik ON": "Dalvik BẬT",
    "Dalvik cache": "Bộ nhớ đệm Dalvik",
    "Dalvik cache (optional)": "Bộ nhớ đệm Dalvik (tùy chọn)",
    "Dalvik cache wipe is enabled. The next boot may be slower while Android rebuilds optimized code.": "Đã bật xóa bộ nhớ đệm Dalvik. Lần khởi động tới có thể chậm hơn khi Android dựng lại mã tối ưu.",
    "Dashboard": "Bảng điều khiển",
    "Defer automatic cleanup unless the battery status is Charging or Full. Manual Action and WebUI runs always execute; unreadable battery status does not block.": "Hoãn dọn dẹp tự động trừ khi trạng thái pin là Đang sạc hoặc Đã đầy. Thao tác thủ công và WebUI luôn chạy; không đọc được trạng thái pin thì không chặn.",
    "Defer automatic cleanup unless the screen is off. If the screen state cannot be determined, cleanup is allowed (fail-open). Manual Action and WebUI runs always execute.": "Hoãn dọn dẹp tự động trừ khi màn hình tắt. Nếu không xác định được trạng thái màn hình, cho phép dọn dẹp (fail-open). Thao tác thủ công và WebUI luôn chạy.",
    "Defer automatic cleanup when known Wi-Fi interfaces are disconnected. If Wi-Fi state cannot be determined, cleanup is allowed (fail-open). Manual Action and WebUI runs always execute.": "Hoãn dọn dẹp tự động khi các giao diện Wi-Fi đã biết bị ngắt kết nối. Nếu không xác định được trạng thái Wi-Fi, cho phép dọn dẹp (fail-open). Thao tác thủ công và WebUI luôn chạy.",
    "Defer automatic cleanup while the battery is hotter than this temperature (0..100; 0 disables). If the temperature cannot be read, cleanup is allowed (fail-open).": "Hoãn dọn dẹp tự động khi pin nóng hơn nhiệt độ này (0..100; 0 tắt). Nếu không đọc được nhiệt độ, cho phép dọn dẹp (fail-open).",
    "Delete .trashed-* media files older than the MediaStore trash retention window.": "Xóa tệp phương tiện .trashed-* cũ hơn thời hạn lưu thùng rác MediaStore.",
    "Delete OTA staging entries older than the stale retention window; fresh files are kept.": "Xóa mục OTA tạm cũ hơn thời hạn lưu dữ liệu cũ; giữ tệp mới.",
    "Delete stale shell bugreport archives older than the stale retention window. Off by default.": "Xóa kho lưu trữ báo cáo lỗi shell cũ hơn thời hạn lưu dữ liệu cũ. Mặc định tắt.",
    "Delete unfinished install sessions older than the stale retention window.": "Xóa phiên cài đặt chưa hoàn tất cũ hơn thời hạn lưu dữ liệu cũ.",
    "Diagnostics": "Chẩn đoán",
    "Diagnostics copied": "Đã sao chép chẩn đoán",
    "Disabled": "Đã tắt",
    "Doctor ok {0} · warn {1} · fail {2}": "Chẩn đoán: ổn {0} · cảnh báo {1} · lỗi {2}",
    "Download JSON": "Tải JSON",
    "Download unavailable; showing JSON": "Không thể tải xuống; hiển thị JSON",
    "Download unavailable; showing config": "Không thể tải xuống; hiển thị cấu hình",
    "Download unavailable; showing log": "Không thể tải xuống; hiển thị nhật ký",
    "Editing module configuration requires the KernelSU WebUI bridge.": "Chỉnh sửa cấu hình mô-đun cần cầu nối KernelSU WebUI.",
    "Empty .vivoFileRecycleBin + Recycle for all users; keeps .nomedia.": "Làm trống .vivoFileRecycleBin và Recycle cho tất cả người dùng; giữ .nomedia.",
    "Empty .vivoFileRecycleBin and Recycle for all media users; keeps .nomedia.": "Làm trống .vivoFileRecycleBin và Recycle cho tất cả người dùng phương tiện; giữ .nomedia.",
    "Empty trash in auto runs": "Dọn thùng rác khi chạy tự động",
    "Enable this category in Settings first": "Hãy bật danh mục này trong Cài đặt trước",
    "End hour (0..23, local time) of the automatic cleanup window. Auto runs are deferred outside this window. Manual Action and WebUI runs always execute.": "Giờ kết thúc (0..23, giờ địa phương) của khung dọn dẹp tự động. Ngoài khung này, chạy tự động bị hoãn. Thao tác thủ công và WebUI luôn chạy.",
    "English": "English",
    "Enter a whole number from {0} to {1}": "Nhập số nguyên từ {0} đến {1}",
    "Estimated from recorded cleanup history": "Ước tính từ lịch sử dọn dẹp đã ghi",
    "Estimated reclaimable:": "Ước tính có thể giải phóng:",
    "Every .thumbnails directory under each media user; keeps .nomedia.": "Mọi thư mục .thumbnails của từng người dùng phương tiện; giữ .nomedia.",
    "Every {0}h": "Mỗi {0} giờ",
    "Exit code {0}: {1}": "Mã thoát {0}: {1}",
    "Export": "Xuất",
    "Export all settings as a backup, or restore settings from a previous export.": "Xuất tất cả cài đặt thành bản sao lưu, hoặc khôi phục cài đặt từ bản xuất trước đó.",
    "Export auto log": "Xuất nhật ký tự động",
    "Export cleanup history": "Xuất lịch sử dọn dẹp",
    "Export config": "Xuất cấu hình",
    "Export log": "Xuất nhật ký",
    "Exporting…": "Đang xuất…",
    "Ext cache": "Bộ nhớ đệm ngoài",
    "External app caches": "Bộ nhớ đệm ứng dụng ngoài",
    "External cache skip list": "Danh sách bỏ qua bộ nhớ đệm ngoài",
    "Filter cleanup history": "Lọc lịch sử dọn dẹp",
    "Firmware unavailable": "Không có thông tin firmware",
    "Fix highlighted field": "Sửa trường được đánh dấu",
    "Fix highlighted fields ({0})": "Sửa các trường được đánh dấu ({0})",
    "Fix the external skip list field first": "Hãy sửa trường danh sách bỏ qua bộ nhớ đệm ngoài trước",
    "Fix the highlighted fields": "Hãy sửa các trường được đánh dấu",
    "Free": "Trống",
    "Free after": "Trống sau",
    "Free before": "Trống trước",
    "Free now": "Trống hiện tại",
    "Free space after recent cleanup runs": "Dung lượng trống sau các lần dọn gần đây",
    "Free space now: {0}": "Dung lượng trống hiện tại: {0}",
    "Free space trend chart": "Biểu đồ dung lượng trống",
    "Free {0} of {1} MB threshold": "Còn trống {0} với ngưỡng {1} MB",
    "Generated {0}": "Tạo lúc {0}",
    "Global": "Toàn cầu",
    "Healthy": "Bình thường",
    "History": "Lịch sử",
    "History cap {0} · log cap {1}": "Giới hạn lịch sử {0} · giới hạn nhật ký {1}",
    "History export failed": "Xuất lịch sử thất bại",
    "History export failed: {0}": "Xuất lịch sử thất bại: {0}",
    "History exported · {0} run": "Đã xuất lịch sử · {0} lần chạy",
    "History exported · {0} runs": "Đã xuất lịch sử · {0} lần chạy",
    "History max lines": "Số dòng lịch sử tối đa",
    "How often the boot service re-checks while booted. 0 = only once after boot.": "Tần suất dịch vụ khởi động kiểm tra lại khi máy đang bật. 0 = chỉ một lần sau khởi động.",
    "Import config": "Nhập cấu hình",
    "Imported files are validated before anything is written. Unknown keys or invalid values abort the import and leave your current config unchanged.": "Tệp nhập được kiểm tra trước khi ghi. Khóa lạ hoặc giá trị không hợp lệ sẽ hủy nhập và giữ nguyên cấu hình hiện tại.",
    "Importing config…": "Đang nhập cấu hình…",
    "India": "Ấn Độ",
    "Inspect caches": "Kiểm tra bộ nhớ đệm",
    "Inspecting caches…": "Đang kiểm tra bộ nhớ đệm…",
    "Inspecting…": "Đang kiểm tra…",
    "Internal": "Nội bộ",
    "Internal app caches": "Bộ nhớ đệm ứng dụng nội bộ",
    "Invalid JSON backup: {0}": "Bản sao lưu JSON không hợp lệ: {0}",
    "Invalid JSON from clean.sh: {0}": "JSON không hợp lệ từ clean.sh: {0}",
    "KernelSU WebUI bridge unavailable": "Cầu nối KernelSU WebUI không khả dụng",
    "KernelSU WebUI bridge unavailable.": "Cầu nối KernelSU WebUI không khả dụng.",
    "Language": "Ngôn ngữ",
    "Last clean / auto stamp": "Dấu lần dọn / tự động gần nhất",
    "Last run": "Lần chạy gần nhất",
    "Last run: {0}": "Lần chạy gần nhất: {0}",
    "Last {0} run · newest first": "{0} lần chạy gần nhất · mới nhất trước",
    "Last {0} runs · newest first": "{0} lần chạy gần nhất · mới nhất trước",
    "Latest": "Mới nhất",
    "Latest OTA": "OTA mới nhất",
    "Loading configuration…": "Đang tải cấu hình…",
    "Loading history, statistics and auto log…": "Đang tải lịch sử, thống kê và nhật ký tự động…",
    "Lock": "Khóa",
    "Log export failed": "Xuất nhật ký thất bại",
    "Log export failed: {0}": "Xuất nhật ký thất bại: {0}",
    "Log exported · {0} line": "Đã xuất nhật ký · {0} dòng",
    "Log exported · {0} lines": "Đã xuất nhật ký · {0} dòng",
    "Log max lines": "Số dòng nhật ký tối đa",
    "Log retention (hours)": "Lưu nhật ký (giờ)",
    "Log retention returns to a full wipe and low-space cooldown returns to off.": "Lưu trữ nhật ký trở về xóa toàn bộ và tạm hoãn dung lượng thấp trở về tắt.",
    "Log retention {0}h": "Lưu nhật ký {0} giờ",
    "Log {0}": "Nhật ký {0}",
    "Log, crash, ANR, tombstone and dropbox directories; tombstones are age-filtered and capped at the 32 newest files.": "Thư mục log, crash, ANR, tombstone và dropbox; tombstone được lọc theo thời gian và giữ tối đa 32 tệp mới nhất.",
    "Log, crash, ANR, tombstone and dropbox directories; removes only files older than {0} hours.": "Thư mục log, crash, ANR, tombstone và dropbox; chỉ xóa tệp cũ hơn {0} giờ.",
    "Logs": "Nhật ký",
    "Low space {0} MB": "Sắp hết chỗ {0} MB",
    "Low-space cooldown (hours)": "Tạm hoãn khi sắp đầy (giờ)",
    "Low-space cooldown {0}h": "Tạm hoãn khi sắp đầy {0} giờ",
    "Low-space run {0}": "Lần chạy do sắp đầy {0}",
    "Low-space trigger": "Kích hoạt dung lượng thấp",
    "Low-space trigger (MB)": "Ngưỡng sắp hết chỗ (MB)",
    "Manual": "Thủ công",
    "Matched": "Đã khớp",
    "Max battery temperature (°C)": "Nhiệt độ pin tối đa (°C)",
    "Maximum lines kept in the automatic cleanup log. The boot service trims the log before each check once it exceeds this cap or 64 KiB. Default 200.": "Số dòng tối đa được giữ trong nhật ký dọn dẹp tự động. Dịch vụ khởi động sẽ cắt nhật ký trước mỗi lần kiểm tra khi vượt giới hạn này hoặc 64 KiB. Mặc định 200.",
    "Maximum recorded cleanup-history entries kept; older entries are trimmed after a run. Default 200.": "Số mục lịch sử dọn dẹp tối đa được giữ; mục cũ bị cắt bớt sau mỗi lần chạy. Mặc định 200.",
    "Measure reclaimable space. A scan never deletes anything.": "Đo dung lượng có thể giải phóng. Quét không bao giờ xóa bất cứ thứ gì.",
    "Media cache": "Bộ nhớ đệm đa phương tiện",
    "Media thumbnails": "Ảnh thu nhỏ phương tiện",
    "Media transform caches": "Bộ nhớ đệm chuyển đổi phương tiện",
    "MediaStore .trashed-* files older than 30 days.": "Tệp MediaStore .trashed-* cũ hơn 30 ngày.",
    "MediaStore .trashed-* files older than {0} days will be removed.": "Sẽ xóa tệp MediaStore .trashed-* cũ hơn {0} ngày.",
    "MediaStore .trashed-* files older than {0} days.": "Tệp MediaStore .trashed-* cũ hơn {0} ngày.",
    "MediaStore trash": "Thùng rác MediaStore",
    "MediaStore trash (>30 days)": "Thùng rác MediaStore (>30 ngày)",
    "MediaStore trash (>{0} days)": "Thùng rác MediaStore (>{0} ngày)",
    "MediaStore trash (optional)": "Thùng rác MediaStore (tùy chọn)",
    "MediaStore trash ON": "Thùng rác MediaStore BẬT",
    "MediaStore trash age (days)": "Thời hạn thùng rác MediaStore (ngày)",
    "Minimum battery (%)": "Pin tối thiểu (%)",
    "Minimum interval (hours)": "Khoảng tối thiểu (giờ)",
    "Minimum time between automatic runs. 0 = every check. Manual Action and WebUI runs always execute.": "Thời gian tối thiểu giữa các lần chạy tự động. 0 = mỗi lần kiểm tra. Thao tác thủ công và WebUI luôn chạy.",
    "Model": "Mẫu máy",
    "Module configuration": "Cấu hình mô-đun",
    "Must be 1024 characters or fewer": "Không quá 1024 ký tự",
    "Must be 512 characters or fewer": "Không quá 512 ký tự",
    "Must be between {0} and {1}": "Phải nằm trong khoảng {0} đến {1}",
    "Must be on or off": "Phải là bật hoặc tắt",
    "Needs attention": "Cần chú ý",
    "Next eligible": "Lần kế tiếp đủ điều kiện",
    "No changes to save": "Không có thay đổi để lưu",
    "No cleanup categories are enabled in Settings": "Không có danh mục dọn dẹp nào được bật trong Cài đặt",
    "No cleanup history yet. Run a cleanup to see totals here.": "Chưa có lịch sử dọn dẹp. Hãy chạy dọn dẹp để xem tổng kết tại đây.",
    "No cleanup runs recorded yet. Action and automatic runs will appear here.": "Chưa ghi nhận lần dọn dẹp nào. Thao tác thủ công và chạy tự động sẽ xuất hiện ở đây.",
    "No external app caches found.": "Không tìm thấy bộ nhớ đệm ứng dụng ngoài.",
    "No free-space trend yet. Run a cleanup to record storage levels.": "Chưa có xu hướng dung lượng trống. Hãy chạy dọn dẹp để ghi lại mức lưu trữ.",
    "No media storage users detected": "Không phát hiện người dùng lưu trữ phương tiện",
    "No per-category totals recorded.": "Chưa ghi nhận tổng theo danh mục.",
    "No runs recorded yet": "Chưa ghi nhận lần chạy nào",
    "No scan": "Chưa quét",
    "No scan yet. Tap {0} (read-only) to measure category sizes. Cleaning still uses your Settings switches.": "Chưa quét. Nhấn {0} (chỉ đọc) để đo kích thước danh mục. Dọn dẹp vẫn dùng công tắc trong Cài đặt.",
    "No scan yet. Tap {0} to measure what can be reclaimed before cleaning.": "Chưa quét. Nhấn {0} để đo dung lượng có thể giải phóng trước khi dọn dẹp.",
    "No space reclaimed": "Không giải phóng dung lượng",
    "No {0} runs in the last {1} recorded run.": "Không có lần chạy {0} nào trong {1} lần chạy được ghi gần nhất.",
    "No {0} runs in the last {1} recorded runs.": "Không có lần chạy {0} nào trong {1} lần chạy được ghi gần nhất.",
    "Not listed in catalog snapshot": "Không có trong danh mục chụp sẵn",
    "Not scanned": "Chưa quét",
    "Notify ON": "Thông báo BẬT",
    "Notify after auto cleanup": "Thông báo sau khi dọn dẹp tự động",
    "OK": "Ổn",
    "OTA": "OTA",
    "OTA staging entries older than 24 hours; fresh files are kept.": "Mục OTA tạm cũ hơn 24 giờ; giữ tệp mới.",
    "OTA staging entries older than {0} hours; fresh files are kept.": "Mục OTA tạm cũ hơn {0} giờ; giữ tệp mới.",
    "Off by default so deleted files stay recoverable after automatic cleanup. Manual runs still empty trash when its category switch is on.": "Mặc định tắt để tệp đã xóa vẫn có thể khôi phục sau dọn dẹp tự động. Chạy thủ công vẫn dọn thùng rác khi công tắc danh mục được bật.",
    "Off in Settings": "Đang tắt trong Cài đặt",
    "Oldest": "Cũ nhất",
    "Only clean on Wi-Fi": "Chỉ dọn khi có Wi-Fi",
    "Only clean while charging": "Chỉ dọn khi đang sạc",
    "Only clean while screen is off": "Chỉ dọn khi màn hình tắt",
    "Open this page from KernelSU Manager → module → WebUI": "Mở trang này từ KernelSU Manager → mô-đun → WebUI",
    "Open this page from KernelSU Manager → module → WebUI. Settings and cleanup actions are disabled in preview mode.": "Mở trang này từ KernelSU Manager → mô-đun → WebUI. Cài đặt và thao tác dọn dẹp bị tắt ở chế độ xem trước.",
    "Other": "Khác",
    "Packages whose external cache is never cleared. Comma- or space-separated; letters, digits, dot, underscore, comma and space; up to 1024 characters. Use the cache inspector below to find heavy packages. Example: com.spotify.music, com.google.android.apps.maps": "Các gói không bao giờ xóa bộ nhớ đệm ngoài. Phân tách bằng dấu phẩy hoặc dấu cách; cho phép chữ, số, dấu chấm, gạch dưới, dấu phẩy và dấu cách; tối đa 1024 ký tự. Dùng trình kiểm tra bộ nhớ đệm bên dưới để tìm gói chiếm nhiều dung lượng. Ví dụ: com.spotify.music, com.google.android.apps.maps",
    "Paste a config backup (KEY=VALUE lines) or choose a backup file. Only keys present in the backup are updated; comments and blank lines are ignored.": "Dán bản sao lưu cấu hình (dòng KEY=VALUE) hoặc chọn tệp sao lưu. Chỉ các khóa có trong bản sao lưu được cập nhật; chú thích và dòng trống bị bỏ qua.",
    "Paste or choose a config backup first.": "Hãy dán hoặc chọn bản sao lưu cấu hình trước.",
    "Please keep the WebUI open": "Vui lòng giữ WebUI mở",
    "Post a notification summarizing each completed automatic cleanup. Fail-silent when notifications are unavailable.": "Gửi thông báo tóm tắt sau mỗi lần dọn dẹp tự động hoàn tất. Im lặng nếu thông báo không khả dụng.",
    "Potential": "Tiềm năng",
    "Potential for {0} enabled categories": "Tiềm năng cho {0} danh mục đã bật",
    "Potential for {0} enabled category": "Tiềm năng cho {0} danh mục đã bật",
    "Quiet hours": "Giờ yên lặng",
    "Quiet hours {0}-{1}": "Giờ yên lặng {0}-{1}",
    "Quiet-hours end (hour)": "Giờ kết thúc yên lặng (giờ)",
    "Quiet-hours start (hour)": "Giờ bắt đầu yên lặng (giờ)",
    "Raw JSON": "JSON gốc",
    "Raw output": "Đầu ra gốc",
    "Read-only checks for root, device, storage, guards and module files.": "Kiểm tra chỉ đọc cho root, thiết bị, lưu trữ, bảo vệ và tệp mô-đun.",
    "Read-only checks; nothing is changed": "Kiểm tra chỉ đọc; không thay đổi gì",
    "Read-only diagnostics; nothing is changed": "Chẩn đoán chỉ đọc; không thay đổi gì",
    "Read-only evaluation; nothing is changed": "Đánh giá chỉ đọc; không thay đổi gì",
    "Read-only scan": "Quét chỉ đọc",
    "Read-only scan of Android/data + Android/media caches for all users. Add heavy packages to the skip list, then save changes.": "Quét chỉ đọc bộ nhớ đệm Android/data và Android/media cho tất cả người dùng. Thêm gói chiếm nhiều dung lượng vào danh sách bỏ qua, rồi lưu thay đổi.",
    "Read-only scan; nothing is deleted": "Quét chỉ đọc; không xóa gì",
    "Reading cleanup history, statistics and the automatic log requires the KernelSU WebUI bridge.": "Đọc lịch sử dọn dẹp, thống kê và nhật ký tự động cần cầu nối KernelSU WebUI.",
    "Reading device and storage…": "Đang đọc thiết bị và bộ nhớ…",
    "Real files, app data, Android/obb, installed apps and system partitions are not touched. Open logs or active caches may free space after reboot.": "Không đụng đến tệp thật, dữ liệu ứng dụng, Android/obb, ứng dụng đã cài và phân vùng hệ thống. Log đang mở hoặc bộ nhớ đệm đang hoạt động có thể giải phóng dung lượng sau khi khởi động lại.",
    "Reason": "Lý do",
    "Recent-task snapshots": "Ảnh chụp tác vụ gần đây",
    "Recent-task snapshots; Android regenerates them automatically.": "Ảnh chụp tác vụ gần đây; Android tự tạo lại.",
    "Recents": "Gần đây",
    "Refresh": "Làm mới",
    "Remove MediaStore .trashed-* files older than this many days when MediaStore trash cleanup is enabled. Default 30.": "Xóa tệp MediaStore .trashed-* cũ hơn số ngày này khi bật dọn thùng rác MediaStore. Mặc định 30.",
    "Remove OTA staging leftovers and unfinished install sessions older than this many hours. Default 24.": "Xóa phần còn lại của OTA tạm và phiên cài đặt chưa hoàn tất cũ hơn số giờ này. Mặc định 24.",
    "Removing recorded cleanup runs": "Đang xóa các lần dọn dẹp đã ghi",
    "Reset defaults": "Đặt lại mặc định",
    "Reset settings to defaults?": "Đặt lại cài đặt về mặc định?",
    "Resetting settings…": "Đang đặt lại cài đặt…",
    "Restoring bundled defaults": "Đang khôi phục mặc định đi kèm",
    "Results open in a modal. Copy JSON or text when troubleshooting.": "Kết quả mở trong cửa sổ. Sao chép JSON hoặc văn bản khi cần khắc phục sự cố.",
    "Retention": "Thời hạn lưu",
    "Retention {0}h / {1}d": "Lưu {0} giờ / {1} ngày",
    "Retry": "Thử lại",
    "Root commands are only available inside the KernelSU WebUI bridge. When opened there, this page shows device and storage info, runs read-only scans, cleans selected categories, edits module settings, and reads history / auto logs.": "Lệnh root chỉ khả dụng trong cầu nối KernelSU WebUI. Khi mở tại đó, trang này hiển thị thông tin thiết bị và bộ nhớ, quét chỉ đọc, dọn danh mục đã chọn, sửa cài đặt mô-đun và đọc lịch sử / nhật ký tự động.",
    "Run a read-only inspection to see which packages use the most external cache space. Skipping a package keeps its cache folders intact on future cleanups.": "Chạy kiểm tra chỉ đọc để xem gói nào dùng nhiều bộ nhớ đệm ngoài nhất. Bỏ qua gói sẽ giữ nguyên thư mục bộ nhớ đệm của nó trong các lần dọn dẹp sau.",
    "Run diagnostics": "Chạy chẩn đoán",
    "Running diagnostics…": "Đang chạy chẩn đoán…",
    "Runs": "Lần chạy",
    "Save changes": "Lưu thay đổi",
    "Saving settings…": "Đang lưu cài đặt…",
    "Scan": "Quét",
    "Scan complete · {0}": "Quét xong · {0}",
    "Scan failed": "Quét thất bại",
    "Scan failed: {0}": "Quét thất bại: {0}",
    "Scan now": "Quét ngay",
    "Scan ready": "Sẵn sàng quét",
    "Scanned {0}": "Đã quét {0}",
    "Scanning category sizes…": "Đang quét kích thước danh mục…",
    "Scanning storage for category sizes…": "Đang quét bộ nhớ để lấy kích thước danh mục…",
    "Scanning storage…": "Đang quét bộ nhớ…",
    "Scanning…": "Đang quét…",
    "Screen": "Màn hình",
    "Screen off only": "Chỉ khi màn hình tắt",
    "Sections": "Mục",
    "Select all": "Chọn tất cả",
    "Select at least one enabled category": "Hãy chọn ít nhất một danh mục đã bật",
    "Select none": "Bỏ chọn tất cả",
    "Selected potential · {0} selected · {1} enabled in Settings": "Tiềm năng đã chọn · đã chọn {0} · bật trong Cài đặt {1}",
    "Settings": "Cài đặt",
    "Settings reset to defaults": "Đã đặt lại cài đặt về mặc định",
    "Settings reset, but refreshing status failed: {0}": "Đã đặt lại cài đặt nhưng làm mới trạng thái thất bại: {0}",
    "Settings saved": "Đã lưu cài đặt",
    "Settings saved, but refreshing status failed: {0}": "Đã lưu cài đặt nhưng làm mới trạng thái thất bại: {0}",
    "Settings unavailable": "Không thể cài đặt",
    "Shell bugreports": "Báo cáo lỗi Shell",
    "Shell bugreports (>{0}h)": "Báo cáo lỗi Shell (>{0} giờ)",
    "Shell bugreports (optional)": "Báo cáo lỗi Shell (tùy chọn)",
    "Sizes come from the latest read-only scan. Off categories can be enabled in Settings. Cleaning never touches real files, app data, Android/obb or installed apps.": "Kích thước lấy từ lần quét chỉ đọc gần nhất. Danh mục đang tắt có thể bật trong Cài đặt. Dọn dẹp không bao giờ đụng đến tệp thật, dữ liệu ứng dụng, Android/obb hoặc ứng dụng đã cài.",
    "Sizes scanned {0}": "Đã quét kích thước {0}",
    "Skip categories in auto runs": "Bỏ qua danh mục khi chạy tự động",
    "Skip list would exceed 1024 characters": "Danh sách bỏ qua sẽ vượt quá 1024 ký tự",
    "Skip package": "Bỏ qua gói",
    "Skipped": "Đã bỏ qua",
    "Snapshot": "Ảnh chụp",
    "Stale OTA staging": "OTA tạm cũ",
    "Stale install sessions": "Phiên cài đặt cũ",
    "Stale installs": "Cài đặt cũ",
    "Stale shell bugreport archives older than the retention window; off by default.": "Kho lưu trữ báo cáo lỗi shell cũ hơn thời hạn lưu; mặc định tắt.",
    "Stale shell bugreport archives older than {0} hours will be removed.": "Sẽ xóa kho lưu trữ báo cáo lỗi shell cũ hơn {0} giờ.",
    "Stale shell bugreport archives older than {0} hours; off by default.": "Kho lưu trữ báo cáo lỗi shell cũ hơn {0} giờ; mặc định tắt.",
    "Stale staging age (hours)": "Thời hạn lưu dữ liệu cũ (giờ)",
    "Start hour (0..23, local time) of the automatic cleanup window. Auto runs are allowed from start up to (not including) end; overnight windows wrap past midnight (for example 22 to 6). Set both to 0, or make start equal to end, to disable.": "Giờ bắt đầu (0..23, giờ địa phương) của khung dọn dẹp tự động. Chạy tự động được phép từ giờ bắt đầu đến (không gồm) giờ kết thúc; khung qua đêm sẽ vượt nửa đêm (ví dụ 22 đến 6). Đặt cả hai bằng 0, hoặc bắt đầu bằng kết thúc, để tắt.",
    "Static preview mode": "Chế độ xem trước tĩnh",
    "Storage": "Bộ nhớ",
    "Storage Cleaner": "Dọn dẹp bộ nhớ",
    "Storage trend": "Xu hướng lưu trữ",
    "Support bundle": "Gói hỗ trợ",
    "Support bundle copied": "Đã sao chép gói hỗ trợ",
    "Support bundle downloaded": "Đã tải gói hỗ trợ",
    "Support bundle failed": "Tạo gói hỗ trợ thất bại",
    "System / vivo / MTK logs": "Nhật ký hệ thống / vivo / MTK",
    "System / vivo / MTK logs (>{0}h)": "Nhật ký hệ thống / vivo / MTK (>{0} giờ)",
    "Temp guard {0}°C": "Bảo vệ nhiệt độ {0}°C",
    "Temperature": "Nhiệt độ",
    "The automatic log, last-run stamp and configuration are kept. Future cleanups will start a new history.": "Nhật ký tự động, dấu lần chạy gần nhất và cấu hình được giữ lại. Các lần dọn dẹp sau sẽ bắt đầu lịch sử mới.",
    "These categories will run now:": "Các danh mục này sẽ chạy ngay:",
    "This may take a few seconds": "Việc này có thể mất vài giây",
    "This package name cannot be added to the skip list": "Không thể thêm tên gói này vào danh sách bỏ qua",
    "This removes all recorded cleanup runs from {0}.": "Thao tác này xóa mọi lần dọn dẹp đã ghi khỏi {0}.",
    "This rewrites {0} from the bundled {1}.": "Thao tác này ghi lại {0} từ {1} đi kèm.",
    "Thumbs": "Ảnh thu nhỏ",
    "Tiếng Việt": "Tiếng Việt",
    "Total": "Tổng",
    "Total freed": "Tổng đã giải phóng",
    "Trash": "Thùng rác",
    "Trash is emptied by manual runs, auto trash stays off, the low-space trigger, charging guard and Wi-Fi-only guard are disabled, quiet hours are off, the battery temperature guard, screen-off-only guard and auto notify stay off, retention returns to 24 hours / 30 days, history and log caps return to 200 lines, the auto-skip and external cache skip lists are cleared, dalvik cache, MediaStore trash, shell bugreports and auto cleanup recycling stay off.": "Chạy thủ công sẽ làm trống thùng rác, tự động dọn thùng rác vẫn tắt, kích hoạt khi sắp hết chỗ, bảo vệ khi sạc và chỉ Wi-Fi bị tắt, giờ yên lặng tắt, bảo vệ nhiệt độ pin, chỉ khi màn hình tắt và thông báo tự động vẫn tắt, thời hạn lưu trở về 24 giờ / 30 ngày, giới hạn lịch sử và nhật ký trở về 200 dòng, danh sách bỏ qua tự động và bộ nhớ đệm ngoài bị xóa, bộ nhớ đệm Dalvik, thùng rác MediaStore, báo cáo lỗi shell và tự động dọn thùng rác vẫn tắt.",
    "Trigger": "Kích hoạt",
    "Trim user-0 app caches and clear secondary-user cache folders.": "Dọn bộ nhớ đệm ứng dụng người dùng 0 và xóa thư mục bộ nhớ đệm của người dùng phụ.",
    "Trim user-0 caches via PackageManager and clear secondary-user cache folders.": "Dọn bộ nhớ đệm người dùng 0 qua PackageManager và xóa thư mục bộ nhớ đệm người dùng phụ.",
    "Unexpected auto check response from clean.sh": "Phản hồi kiểm tra tự động không mong đợi từ clean.sh",
    "Unexpected cache inspector response from clean.sh": "Phản hồi trình kiểm tra bộ nhớ đệm bất thường từ clean.sh",
    "Unexpected import response": "Phản hồi nhập bất thường",
    "Unexpected status response from clean.sh": "Phản hồi trạng thái bất thường từ clean.sh",
    "Unexpected support bundle response from clean.sh": "Phản hồi gói hỗ trợ không mong đợi từ clean.sh",
    "Unfinished install sessions older than 24 hours.": "Phiên cài đặt chưa hoàn tất cũ hơn 24 giờ.",
    "Unfinished install sessions older than {0} hours.": "Phiên cài đặt chưa hoàn tất cũ hơn {0} giờ.",
    "Unknown": "Không rõ",
    "Unknown setting": "Cài đặt không xác định",
    "Unsupported setting type": "Loại cài đặt không được hỗ trợ",
    "Updating {0} option": "Đang cập nhật {0} tùy chọn",
    "Updating {0} options": "Đang cập nhật {0} tùy chọn",
    "Use only letters, digits, dot, underscore, comma and space": "Chỉ dùng chữ cái, chữ số, dấu chấm, gạch dưới, dấu phẩy và dấu cách",
    "Use valid category keys: {0}": "Dùng khóa danh mục hợp lệ: {0}",
    "Used": "Đã dùng",
    "Validating and applying backup": "Đang kiểm tra và áp dụng bản sao lưu",
    "View activity": "Xem hoạt động",
    "Vivo Storage Cleaner": "Vivo Dọn dẹp bộ nhớ",
    "Vivo trash bins": "Thùng rác vivo",
    "Vivo trash bins will be permanently emptied for all media users (including App clone). Deleted files cannot be recovered.": "Thùng rác vivo sẽ bị làm trống vĩnh viễn cho tất cả người dùng phương tiện (bao gồm nhân bản ứng dụng). Tệp đã xóa không thể khôi phục.",
    "When above 0, log cleanup removes only regular log files older than this many hours (including tombstones) and keeps newer logs; the newest 32 tombstone files are always kept. 0 wipes the log directories as before, but tombstones are still age-filtered and capped at 32.": "Khi lớn hơn 0, dọn nhật ký chỉ xóa tệp nhật ký thường cũ hơn số giờ này (kể cả tombstone) và giữ tệp mới hơn; luôn giữ 32 tệp tombstone mới nhất. 0 xóa toàn bộ thư mục nhật ký như trước, nhưng tombstone vẫn được lọc theo thời gian và giữ tối đa 32 tệp.",
    "When free storage is below this many MB, a periodic check bypasses the minimum interval and cleans early (battery guard and switches still apply). 0 disables.": "Khi dung lượng trống dưới số MB này, lần kiểm tra định kỳ sẽ bỏ qua khoảng tối thiểu và dọn sớm (bảo vệ pin và công tắc vẫn áp dụng). 0 tắt.",
    "Wi-Fi": "Wi-Fi",
    "Wi-Fi is disconnected": "Wi-Fi chưa kết nối",
    "Wi-Fi only": "Chỉ Wi-Fi",
    "Wipe /data/dalvik-cache. Next boot is slower while Android rebuilds optimized code.": "Xóa /data/dalvik-cache. Lần khởi động tới sẽ chậm hơn khi Android dựng lại mã tối ưu.",
    "Wipe /data/dalvik-cache; next boot is slower while it rebuilds.": "Xóa /data/dalvik-cache; lần khởi động tới sẽ chậm hơn khi dựng lại.",
    "Working…": "Đang xử lý…",
    "Would run": "Sẽ chạy",
    "Would skip": "Sẽ bỏ qua",
    "allowed": "được phép",
    "another cleanup is running": "một lần dọn dẹp khác đang chạy",
    "auto": "tự động",
    "auto cleanup is disabled": "dọn dẹp tự động đã tắt",
    "auto needs ≥ {0}%": "tự động cần ≥ {0}%",
    "available now": "khả dụng hiện tại",
    "battery is below the minimum": "pin dưới mức tối thiểu",
    "battery is too hot": "pin quá nóng",
    "cache/ folders under Android/data + Android/media for all users; files kept.": "Thư mục cache/ trong Android/data và Android/media cho tất cả người dùng; giữ nguyên tệp.",
    "charging": "đang sạc",
    "clean.sh exited with code {0}": "clean.sh thoát với mã {0}",
    "clean.sh returned no output": "clean.sh không trả về đầu ra",
    "com.spotify.music, com.google.android.apps.maps": "com.spotify.music, com.google.android.apps.maps",
    "connected": "đã kết nối",
    "deferred": "tạm hoãn",
    "device is not charging": "thiết bị chưa sạc",
    "disabled": "đã tắt",
    "disconnected": "mất kết nối",
    "estimated": "ước tính",
    "expected a JSON object": "cần một đối tượng JSON",
    "fetched {0}": "lấy ngày {0}",
    "first run": "lần chạy đầu tiên",
    "in {0}h": "sau {0} giờ",
    "interval": "khoảng thời gian",
    "interval elapsed": "đã hết khoảng thời gian",
    "largest cleanup": "lần dọn lớn nhất",
    "low space": "dung lượng thấp",
    "low-space cooldown is active": "đang tạm hoãn do dung lượng thấp",
    "manual": "thủ công",
    "min {0}%": "tối thiểu {0}%",
    "minimum interval has not elapsed": "chưa đủ khoảng thời gian tối thiểu",
    "n/a": "không có",
    "never": "chưa bao giờ",
    "no battery guard": "không bảo vệ pin",
    "none": "không",
    "not charging": "không sạc",
    "not created yet": "chưa được tạo",
    "not scheduled": "chưa lên lịch",
    "now": "bây giờ",
    "off": "tắt",
    "on": "bật",
    "outside quiet hours": "ngoài giờ yên lặng",
    "per run": "mỗi lần chạy",
    "pure-script KernelSU module": "mô-đun KernelSU thuần tập lệnh",
    "recorded runs": "lần chạy đã ghi",
    "screen is on": "màn hình đang bật",
    "slower next boot": "khởi động sau chậm hơn",
    "trash, recents": "trash, recents",
    "unknown": "không rõ",
    "unknown time": "thời gian không rõ",
    "vivo / iQOO only": "chỉ dành cho vivo / iQOO",
    "vivo OS": "vivo OS",
    "{0} added to skip list (unsaved)": "Đã thêm {0} vào danh sách bỏ qua (chưa lưu)",
    "{0} cached package · total {1} · clearable {2}": "{0} gói có bộ nhớ đệm · tổng {1} · có thể xóa {2}",
    "{0} cached packages · total {1} · clearable {2}": "{0} gói có bộ nhớ đệm · tổng {1} · có thể xóa {2}",
    "{0} config keys": "{0} khóa cấu hình",
    "{0} devices": "{0} thiết bị",
    "{0} history entries": "{0} mục lịch sử",
    "{0} of {1} run · {2} only · newest first": "{0} trong {1} lần chạy · chỉ {2} · mới nhất trước",
    "{0} of {1} runs · {2} only · newest first": "{0} trong {1} lần chạy · chỉ {2} · mới nhất trước",
    "{0} recorded run · estimated from history": "Đã ghi {0} lần chạy · ước tính từ lịch sử",
    "{0} recorded runs · estimated from history": "Đã ghi {0} lần chạy · ước tính từ lịch sử",
    "{0} run": "{0} lần chạy",
    "{0} runs": "{0} lần chạy",
    "{0} storage users": "{0} người dùng lưu trữ",
    "{0} unsaved change": "{0} thay đổi chưa lưu",
    "{0} unsaved changes": "{0} thay đổi chưa lưu",
    "{0}% of total": "{0}% tổng dung lượng",
    "{0}% used": "Đã dùng {0}%",
    "Русский": "Русский",
    "简体中文": "简体中文"
  }
};

  function loadLang() {
    var lang = 'en';
    try {
      var saved = window.localStorage && window.localStorage.getItem(LANG_KEY);
      if (saved && LANG_CODES[saved]) lang = saved;
    } catch (e) { /* ignore */ }
    return lang;
  }

  function saveLang(lang) {
    try {
      if (window.localStorage && LANG_CODES[lang]) window.localStorage.setItem(LANG_KEY, lang);
    } catch (e) { /* ignore */ }
  }

  function langHtmlLang(lang) {
    for (var i = 0; i < LANGS.length; i++) {
      if (LANGS[i].code === lang) return LANGS[i].htmlLang;
    }
    return 'en';
  }

  function t(s) {
    var str = String(s == null ? '' : s);
    if (!state || !state.lang || state.lang === 'en') return str;
    var dict = I18N[state.lang];
    if (dict && Object.prototype.hasOwnProperty.call(dict, str)) return dict[str];
    return str;
  }

  function tf(s) {
    var out = t(s);
    for (var i = 1; i < arguments.length; i++) {
      var arg = arguments[i] == null ? '' : String(arguments[i]);
      out = out.split('{' + (i - 1) + '}').join(arg);
    }
    return out;
  }

  var CATS = [
    { key: 'trash', label: 'Vivo trash bins', config: 'CLEAN_RECYCLE_BIN', icon: 'trash', desc: 'Empty .vivoFileRecycleBin + Recycle for all users; keeps .nomedia.' },
    { key: 'logs', label: 'System / vivo / MTK logs', config: 'CLEAN_SYSTEM_LOGS', icon: 'terminal', desc: 'Log, crash, ANR, tombstone and dropbox directories; tombstones are age-filtered and capped at the 32 newest files.' },
    { key: 'external', label: 'External app caches', config: 'CLEAN_EXTERNAL_CACHES', icon: 'hdd', desc: 'cache/ folders under Android/data + Android/media for all users; files kept.' },
    { key: 'thumbs', label: 'Media thumbnails', config: 'CLEAN_THUMBNAILS', icon: 'clean', desc: 'Every .thumbnails directory under each media user; keeps .nomedia.' },
    { key: 'media', label: 'Media transform caches', config: 'CLEAN_MEDIA_CACHES', icon: 'clean', desc: '.transforms and .picker_transcoded caches for all media users.' },
    { key: 'recents', label: 'Recent-task snapshots', config: 'CLEAN_RECENTS_SNAPSHOTS', icon: 'clock', desc: 'Recent-task snapshots; Android regenerates them automatically.' },
    { key: 'ota', label: 'Stale OTA staging', config: 'CLEAN_OTA_LEFTOVERS', icon: 'refresh', desc: 'OTA staging entries older than 24 hours; fresh files are kept.' },
    { key: 'stale', label: 'Stale install sessions', config: 'CLEAN_STALE_INSTALLS', icon: 'clock', desc: 'Unfinished install sessions older than 24 hours.' },
    { key: 'internal', label: 'Internal app caches', config: 'TRIM_INTERNAL_CACHES', icon: 'device', desc: 'Trim user-0 app caches and clear secondary-user cache folders.' },
    { key: 'dalvik', label: 'Dalvik cache', config: 'CLEAN_DALVIK_CACHE', icon: 'warn', desc: 'Wipe /data/dalvik-cache; next boot is slower while it rebuilds.' },
    { key: 'trashed', label: 'MediaStore trash (>30 days)', config: 'CLEAN_MEDIASTORE_TRASH', icon: 'trash', desc: 'MediaStore .trashed-* files older than 30 days.' },
    { key: 'bugreports', label: 'Shell bugreports', config: 'CLEAN_SHELL_BUGREPORTS', icon: 'terminal', desc: 'Stale shell bugreport archives older than the retention window; off by default.' }
  ];

  var CAT_KEYS = CATS.map(function (c) { return c.key; });
  var CAT_BY_KEY = {};
  CATS.forEach(function (c) { CAT_BY_KEY[c.key] = c; });

  function catLabel(cat, cfg) {
    if (cat.key === 'logs') {
      var logHours = cfg && cfg.LOG_RETENTION_HOURS != null ? cfg.LOG_RETENTION_HOURS : 0;
      if (Number(logHours) > 0) return tf('System / vivo / MTK logs (>{0}h)', logHours);
    }
    if (cat.key === 'trashed') {
      var days = cfg && cfg.TRASH_RETENTION_DAYS != null ? cfg.TRASH_RETENTION_DAYS : 30;
      return tf('MediaStore trash (>{0} days)', days);
    }
    if (cat.key === 'bugreports') {
      var hours = cfg && cfg.STALE_RETENTION_HOURS != null ? cfg.STALE_RETENTION_HOURS : 24;
      return tf('Shell bugreports (>{0}h)', hours);
    }
    return t(cat.label);
  }

  function catDesc(cat, cfg) {
    if (cat.key === 'logs') {
      var logHoursD = cfg && cfg.LOG_RETENTION_HOURS != null ? cfg.LOG_RETENTION_HOURS : 0;
      if (Number(logHoursD) > 0) return tf('Log, crash, ANR, tombstone and dropbox directories; removes only files older than {0} hours.', logHoursD);
    }
    if (cat.key === 'ota') {
      var hours = cfg && cfg.STALE_RETENTION_HOURS != null ? cfg.STALE_RETENTION_HOURS : 24;
      return tf('OTA staging entries older than {0} hours; fresh files are kept.', hours);
    }
    if (cat.key === 'stale') {
      var hours2 = cfg && cfg.STALE_RETENTION_HOURS != null ? cfg.STALE_RETENTION_HOURS : 24;
      return tf('Unfinished install sessions older than {0} hours.', hours2);
    }
    if (cat.key === 'trashed') {
      var days = cfg && cfg.TRASH_RETENTION_DAYS != null ? cfg.TRASH_RETENTION_DAYS : 30;
      return tf('MediaStore .trashed-* files older than {0} days.', days);
    }
    if (cat.key === 'bugreports') {
      var hours3 = cfg && cfg.STALE_RETENTION_HOURS != null ? cfg.STALE_RETENTION_HOURS : 24;
      return tf('Stale shell bugreport archives older than {0} hours; off by default.', hours3);
    }
    return t(cat.desc);
  }

  function parseSkipList(raw) {
    return String(raw == null ? '' : raw).split(/[ ,]+/).filter(Boolean);
  }

  var SETTINGS_GROUPS = [
    {
      title: 'Automation',
      icon: 'clock',
      items: [
        { key: 'AUTO_ON_BOOT', type: 'bool', def: 1, label: 'Automatic cleanup', desc: 'Allow cleanup after boot and on periodic checks while the phone stays booted.' },
        { key: 'AUTO_MIN_INTERVAL_HOURS', type: 'int', def: 72, min: 0, max: 876000, label: 'Minimum interval (hours)', desc: 'Minimum time between automatic runs. 0 = every check. Manual Action and WebUI runs always execute.' },
        { key: 'AUTO_CHECK_INTERVAL_HOURS', type: 'int', def: 6, min: 0, max: 8760, label: 'Check interval (hours)', desc: 'How often the boot service re-checks while booted. 0 = only once after boot.' },
        { key: 'AUTO_MIN_BATTERY_PERCENT', type: 'int', def: 15, min: 0, max: 100, label: 'Minimum battery (%)', desc: 'Automatic cleanup is deferred below this level. 0 disables the battery guard.' },
        { key: 'AUTO_LOW_SPACE_MB', type: 'int', def: 0, min: 0, max: 1048576, label: 'Low-space trigger (MB)', desc: 'When free storage is below this many MB, a periodic check bypasses the minimum interval and cleans early (battery guard and switches still apply). 0 disables.' },
        { key: 'AUTO_LOW_SPACE_BACKOFF_HOURS', type: 'int', def: 0, min: 0, max: 8760, label: 'Low-space cooldown (hours)', desc: 'After a low-space triggered automatic run, suppress further low-space early triggers for this many hours; normal interval logic still applies. 0 disables.' },
        { key: 'AUTO_REQUIRE_CHARGING', type: 'bool', def: 0, label: 'Only clean while charging', desc: 'Defer automatic cleanup unless the battery status is Charging or Full. Manual Action and WebUI runs always execute; unreadable battery status does not block.' },
        { key: 'AUTO_ONLY_ON_WIFI', type: 'bool', def: 0, label: 'Only clean on Wi-Fi', desc: 'Defer automatic cleanup when known Wi-Fi interfaces are disconnected. If Wi-Fi state cannot be determined, cleanup is allowed (fail-open). Manual Action and WebUI runs always execute.' },
        { key: 'AUTO_QUIET_START', type: 'int', def: 0, min: 0, max: 23, label: 'Quiet-hours start (hour)', desc: 'Start hour (0..23, local time) of the automatic cleanup window. Auto runs are allowed from start up to (not including) end; overnight windows wrap past midnight (for example 22 to 6). Set both to 0, or make start equal to end, to disable.' },
        { key: 'AUTO_QUIET_END', type: 'int', def: 0, min: 0, max: 23, label: 'Quiet-hours end (hour)', desc: 'End hour (0..23, local time) of the automatic cleanup window. Auto runs are deferred outside this window. Manual Action and WebUI runs always execute.' },
        { key: 'AUTO_CLEAN_RECYCLE_BIN', type: 'bool', def: 0, label: 'Empty trash in auto runs', desc: 'Off by default so deleted files stay recoverable after automatic cleanup. Manual runs still empty trash when its category switch is on.' },
        { key: 'AUTO_SKIP_CATEGORIES', type: 'catlist', def: '', label: 'Skip categories in auto runs', desc: 'Category keys excluded only from automatic runs; manual Action and WebUI runs still clean them. Space- or comma-separated. Keys: trash, logs, external, thumbs, media, recents, ota, stale, internal, dalvik, trashed, bugreports.', placeholder: 'trash, recents' },
        { key: 'AUTO_MAX_BATTERY_TEMP_C', type: 'int', def: 0, min: 0, max: 100, label: 'Max battery temperature (°C)', desc: 'Defer automatic cleanup while the battery is hotter than this temperature (0..100; 0 disables). If the temperature cannot be read, cleanup is allowed (fail-open).' },
        { key: 'AUTO_SCREEN_OFF_ONLY', type: 'bool', def: 0, label: 'Only clean while screen is off', desc: 'Defer automatic cleanup unless the screen is off. If the screen state cannot be determined, cleanup is allowed (fail-open). Manual Action and WebUI runs always execute.' },
        { key: 'AUTO_NOTIFY', type: 'bool', def: 0, label: 'Notify after auto cleanup', desc: 'Post a notification summarizing each completed automatic cleanup. Fail-silent when notifications are unavailable.' }
      ]
    },
    {
      title: 'Cleanup categories',
      icon: 'clean',
      items: [
        { key: 'CLEAN_RECYCLE_BIN', type: 'bool', def: 1, label: 'Vivo trash bins', desc: 'Empty .vivoFileRecycleBin and Recycle for all media users; keeps .nomedia.' },
        { key: 'CLEAN_SYSTEM_LOGS', type: 'bool', def: 1, label: 'System / vivo / MTK logs', desc: 'Clear log, crash, ANR, tombstone and dropbox directories; tombstones are age-filtered and capped at the 32 newest files.' },
        { key: 'TRIM_INTERNAL_CACHES', type: 'bool', def: 1, label: 'Internal app caches', desc: 'Trim user-0 caches via PackageManager and clear secondary-user cache folders.' },
        { key: 'CLEAN_EXTERNAL_CACHES', type: 'bool', def: 1, label: 'External app caches', desc: 'Clear cache/ folders under Android/data and Android/media; files are kept.' },
        { key: 'CLEAN_THUMBNAILS', type: 'bool', def: 1, label: 'Media thumbnails', desc: 'Clear .thumbnails directories under every media user.' },
        { key: 'CLEAN_MEDIA_CACHES', type: 'bool', def: 1, label: 'Media transform caches', desc: 'Clear .transforms and .picker_transcoded caches.' },
        { key: 'CLEAN_RECENTS_SNAPSHOTS', type: 'bool', def: 1, label: 'Recent-task snapshots', desc: 'Clear recent-task snapshot directories (regenerated by Android).' },
        { key: 'CLEAN_OTA_LEFTOVERS', type: 'bool', def: 1, label: 'Stale OTA staging', desc: 'Delete OTA staging entries older than the stale retention window; fresh files are kept.' },
        { key: 'CLEAN_STALE_INSTALLS', type: 'bool', def: 1, label: 'Stale install sessions', desc: 'Delete unfinished install sessions older than the stale retention window.' },
        { key: 'CLEAN_DALVIK_CACHE', type: 'bool', def: 0, label: 'Dalvik cache (optional)', desc: 'Wipe /data/dalvik-cache. Next boot is slower while Android rebuilds optimized code.' },
        { key: 'CLEAN_MEDIASTORE_TRASH', type: 'bool', def: 0, label: 'MediaStore trash (optional)', desc: 'Delete .trashed-* media files older than the MediaStore trash retention window.' },
        { key: 'CLEAN_SHELL_BUGREPORTS', type: 'bool', def: 0, label: 'Shell bugreports (optional)', desc: 'Delete stale shell bugreport archives older than the stale retention window. Off by default.' }
      ]
    },
    {
      title: 'Retention',
      icon: 'clock',
      items: [
        { key: 'STALE_RETENTION_HOURS', type: 'int', def: 24, min: 1, max: 8760, label: 'Stale staging age (hours)', desc: 'Remove OTA staging leftovers and unfinished install sessions older than this many hours. Default 24.' },
        { key: 'TRASH_RETENTION_DAYS', type: 'int', def: 30, min: 1, max: 3650, label: 'MediaStore trash age (days)', desc: 'Remove MediaStore .trashed-* files older than this many days when MediaStore trash cleanup is enabled. Default 30.' },
        { key: 'LOG_RETENTION_HOURS', type: 'int', def: 0, min: 0, max: 8760, label: 'Log retention (hours)', desc: 'When above 0, log cleanup removes only regular log files older than this many hours (including tombstones) and keeps newer logs; the newest 32 tombstone files are always kept. 0 wipes the log directories as before, but tombstones are still age-filtered and capped at 32.' },
        { key: 'HISTORY_MAX_LINES', type: 'int', def: 200, min: 1, max: 2000, label: 'History max lines', desc: 'Maximum recorded cleanup-history entries kept; older entries are trimmed after a run. Default 200.' },
        { key: 'LOG_MAX_LINES', type: 'int', def: 200, min: 1, max: 2000, label: 'Log max lines', desc: 'Maximum lines kept in the automatic cleanup log. The boot service trims the log before each check once it exceeds this cap or 64 KiB. Default 200.' }
      ]
    },
    {
      title: 'Other',
      icon: 'settings',
      items: [
        { key: 'EXTERNAL_CACHE_SKIP', type: 'text', def: '', label: 'External cache skip list', desc: 'Packages whose external cache is never cleared. Comma- or space-separated; letters, digits, dot, underscore, comma and space; up to 1024 characters. Use the cache inspector below to find heavy packages. Example: com.spotify.music, com.google.android.apps.maps', placeholder: 'com.spotify.music, com.google.android.apps.maps' }
      ]
    }
  ];

  var CONFIG_MAP = {};
  var CONFIG_KEYS = [];
  SETTINGS_GROUPS.forEach(function (group) {
    group.items.forEach(function (item) {
      CONFIG_MAP[item.key] = item;
      CONFIG_KEYS.push(item.key);
    });
  });

  var HISTORY_FIELDS = [
    ['trash', 'Trash'], ['logs', 'Logs'], ['ext_cache', 'Ext cache'], ['thumbs', 'Thumbs'],
    ['media_cache', 'Media cache'], ['recents', 'Recents'], ['ota', 'OTA'],
    ['stale_installs', 'Stale installs'], ['internal', 'Internal'], ['dalvik', 'Dalvik'],
    ['trashed', 'MediaStore trash'], ['bugreports', 'Bugreports']
  ];
  var STATS_CAT_LABELS = {
    trash: 'Trash', logs: 'Logs', external: 'Ext cache', thumbs: 'Thumbs', media: 'Media cache',
    recents: 'Recents', ota: 'OTA', stale: 'Stale installs', internal: 'Internal', dalvik: 'Dalvik',
    trashed: 'MediaStore trash', bugreports: 'Bugreports'
  };

  var state = {
    ksu: null,
    offline: false,
    modDir: DEFAULT_MOD_DIR,
    lang: loadLang(),
    tab: 'dashboard',
    busy: false,
    status: null,
    statusLoading: false,
    statusError: '',
    scan: null,
    scanAt: 0,
    scanEpoch: 0,
    scanning: false,
    scanError: '',
    selected: {},
    selectionInit: false,
    settingsDraft: null,
    settingsBaseline: null,
    settingsDirty: false,
    topCaches: null,
    topCachesError: '',
    topCachesLoading: false,
    topCachesAt: 0,
    history: null,
    log: null,
    stats: null,
    activityLoaded: false,
    activityLoading: false,
    activityStale: false,
    activityError: '',
    historyFilter: 'all',
    exportingHistory: false,
    exportingLog: false,
    exportingConfig: false,
    importingConfig: false,
    doctor: null,
    doctorAt: 0,
    doctorLoading: false,
    doctorError: '',
    autoCheck: null,
    autoCheckAt: 0,
    autoCheckLoading: false,
    supportBundle: null,
    supportBundleAt: 0,
    supportBundleLoading: false,
    settingsEls: null,
    settingsErrEls: null,
    modal: null
  };

  var cbSeq = 0;
  var toastTimer = null;

  function $(sel, root) { return (root || document).querySelector(sel); }
  function $all(sel, root) { return Array.prototype.slice.call((root || document).querySelectorAll(sel)); }

  function setText(el, text) {
    if (!el) return;
    var v = String(text == null ? '' : text);
    if (el.textContent !== v) el.textContent = v;
  }

  function setHtml(el, html) {
    if (!el) return false;
    var v = String(html == null ? '' : html);
    if (el.__vscHtml === v) return false;
    el.__vscHtml = v;
    el.innerHTML = v;
    return true;
  }

  function esc(v) {
    return String(v == null ? '' : v)
      .replace(/&/g, '&amp;').replace(/</g, '&lt;').replace(/>/g, '&gt;')
      .replace(/"/g, '&quot;').replace(/'/g, '&#39;');
  }

  function ic(name, cls) {
    return '<svg' + (cls ? ' class="' + esc(cls) + '"' : '') + ' viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="2" stroke-linecap="round" stroke-linejoin="round" aria-hidden="true"><use href="#i-' + esc(name) + '"></use></svg>';
  }

  function shQuote(s) {
    return "'" + String(s).replace(/'/g, "'\\''") + "'";
  }

  function fmtKb(kb) {
    var n = Number(kb);
    if (!isFinite(n) || n < 0) n = 0;
    if (n >= 1048576) return (n / 1048576).toFixed(2) + ' GB';
    if (n >= 1024) return (n / 1024).toFixed(1) + ' MB';
    return Math.round(n) + ' KB';
  }

  function fmtBytes(n) {
    var v = Number(n);
    if (!isFinite(v) || v < 0) v = 0;
    if (v >= 1048576) return (v / 1048576).toFixed(2) + ' MB';
    if (v >= 1024) return (v / 1024).toFixed(1) + ' KB';
    return Math.round(v) + ' B';
  }

  function fmtTime(ts) {
    try { return new Date(ts).toLocaleTimeString([], { hour: '2-digit', minute: '2-digit' }); }
    catch (e) { return ''; }
  }

  function shortMsg(msg, max) {
    var s = String(msg == null ? '' : msg).replace(/\s+/g, ' ').trim();
    var limit = max || 600;
    return s.length > limit ? s.slice(0, limit - 1) + '…' : s;
  }

  function isOnValue(v) {
    return v === true || v === 1 || v === '1' || v === 'true' || v === 'TRUE' || v === 'on' || v === 'ON' || v === 'yes' || v === 'YES';
  }

  function switchOn(cfg, key) {
    return !!(cfg && isOnValue(cfg[key]));
  }

  function cleanPath() {
    return state.modDir.replace(/\/+$/, '') + '/clean.sh';
  }

  function buildCmd(args) {
    return 'sh ' + shQuote(cleanPath()) + (args && args.length ? ' ' + args.map(shQuote).join(' ') : '');
  }

  function resolveModuleDir(ksu) {
    var dir = DEFAULT_MOD_DIR;
    try {
      if (typeof ksu.moduleInfo === 'function') {
        var raw = ksu.moduleInfo();
        var info = typeof raw === 'string' ? JSON.parse(raw) : raw;
        if (info && typeof info.moduleDir === 'string' && info.moduleDir.charAt(0) === '/') {
          dir = info.moduleDir.replace(/\/+$/, '') || DEFAULT_MOD_DIR;
        }
      }
    } catch (e) { dir = DEFAULT_MOD_DIR; }
    return dir;
  }

  function execCommand(cmd) {
    return new Promise(function (resolve, reject) {
      var ksu = state.ksu;
      if (!ksu || typeof ksu.exec !== 'function') {
        reject(new Error(t('KernelSU WebUI bridge unavailable')));
        return;
      }
      var cbName = '__vsc_cb_' + (++cbSeq) + '_' + Date.now();
      var settled = false;
      var timer = setTimeout(function () {
        if (settled) return;
        settled = true;
        cleanup();
        reject(new Error(tf('Command timed out after {0} seconds', Math.round(EXEC_TIMEOUT_MS / 1000))));
      }, EXEC_TIMEOUT_MS);
      function cleanup() {
        clearTimeout(timer);
        try { delete window[cbName]; } catch (e) { window[cbName] = undefined; }
      }
      window[cbName] = function (errno, stdout, stderr) {
        if (settled) return;
        settled = true;
        cleanup();
        var code = Number(errno);
        resolve({
          code: isNaN(code) ? 0 : code,
          stdout: stdout == null ? '' : String(stdout),
          stderr: stderr == null ? '' : String(stderr)
        });
      };
      try {
        ksu.exec(cmd, JSON.stringify({ cwd: '/' }), cbName);
      } catch (err) {
        if (!settled) {
          settled = true;
          cleanup();
          reject(err instanceof Error ? err : new Error(String(err)));
        }
      }
    });
  }

  // KernelSU's ksu.exec blocks the page's JS thread until the command ends, so
  // yield one frame first to let the busy overlay / scanning state paint.
  function yieldForPaint() {
    return new Promise(function (resolve) {
      var done = false;
      var fallback = null;
      function finish() {
        if (done) return;
        done = true;
        if (fallback) clearTimeout(fallback);
        resolve();
      }
      fallback = setTimeout(finish, 120);
      try {
        if (typeof window.requestAnimationFrame === 'function') {
          window.requestAnimationFrame(function () { setTimeout(finish, 0); });
        } else {
          setTimeout(finish, 20);
        }
      } catch (e) {
        finish();
      }
    });
  }

  function execErrorMessage(res) {
    var parts = [];
    var err = res && res.stderr ? String(res.stderr).trim() : '';
    var out = res && res.stdout ? String(res.stdout).trim() : '';
    if (err) parts.push(err);
    if (out) parts.push(out);
    return parts.join('\n') || tf('clean.sh exited with code {0}', (res && res.code != null) ? res.code : '?');
  }

  async function execJson(args) {
    var res = await execCommand(buildCmd(args));
    if (res.code !== 0) throw new Error(execErrorMessage(res));
    var text = (res.stdout || '').trim();
    if (!text) throw new Error(t('clean.sh returned no output') + (res.stderr ? ': ' + res.stderr.trim() : ''));
    try {
      return JSON.parse(text);
    } catch (e) {
      throw new Error(tf('Invalid JSON from clean.sh: {0}', e.message));
    }
  }

  // ---------- state helpers / data loading ----------

  function baselineFromConfig(cfg) {
    var out = {};
    CONFIG_KEYS.forEach(function (key) {
      var item = CONFIG_MAP[key];
      var v = cfg && Object.prototype.hasOwnProperty.call(cfg, key) ? cfg[key] : item.def;
      if (item.type === 'bool') out[key] = isOnValue(v) ? '1' : '0';
      else if (item.type === 'int') out[key] = (v === null || v === undefined || v === '') ? String(item.def) : String(v);
      else out[key] = (v === null || v === undefined) ? '' : String(v);
    });
    return out;
  }

  function syncSelectionFromConfig(cfg) {
    CATS.forEach(function (cat) {
      state.selected[cat.key] = switchOn(cfg, cat.config);
    });
    state.selectionInit = true;
  }

  function clearScan() {
    state.scan = null;
    state.scanAt = 0;
    state.scanError = '';
    state.scanEpoch++;
  }

  async function fetchStatus() {
    var data = await execJson(['--status', '--json']);
    if (!data || data.ok !== true) throw new Error(t('Unexpected status response from clean.sh'));
    return data;
  }

  async function loadInitialStatus() {
    if (state.offline || state.statusLoading) return;
    state.statusLoading = true;
    state.statusError = '';
    renderCurrentTab();
    try {
      var data = await fetchStatus();
      state.status = data;
      state.statusError = '';
      state.settingsBaseline = baselineFromConfig(data.config || {});
      state.settingsDraft = Object.assign({}, state.settingsBaseline);
      state.settingsDirty = false;
      syncSelectionFromConfig(data.config || {});
      clearGlobalError();
    } catch (err) {
      state.statusError = err && err.message ? err.message : String(err);
    } finally {
      state.statusLoading = false;
      if (state.tab === 'dashboard' || state.tab === 'clean' || state.tab === 'settings') renderCurrentTab();
    }
  }

  async function refreshStatusAfterChange(opts) {
    opts = opts || {};
    var data = await fetchStatus();
    state.status = data;
    state.statusError = '';
    syncSelectionFromConfig(data.config || {});
    if (opts.resetDraft || !state.settingsDirty) {
      state.settingsBaseline = baselineFromConfig(data.config || {});
      state.settingsDraft = Object.assign({}, state.settingsBaseline);
      state.settingsDirty = false;
    }
    return data;
  }

  async function scanStorage(useOverlay) {
    if (state.offline || state.scanning) return;
    if (useOverlay && state.busy) return;
    var epoch = ++state.scanEpoch;
    state.scanning = true;
    state.scanError = '';
    if (useOverlay) {
      state.busy = true;
      showBusy(t('Scanning storage…'), t('Read-only scan; nothing is deleted'));
    } else if (state.tab === 'clean' || state.tab === 'dashboard') {
      renderCurrentTab();
    }
    await yieldForPaint();
    try {
      var data = await execJson(['--dry-run', '--json']);
      if (epoch !== state.scanEpoch) return;
      state.scan = data;
      state.scanAt = Date.now();
      state.scanError = '';
      if (!state.selectionInit) {
        syncSelectionFromConfig(data.config || {});
      } else {
        var cfg = state.status ? state.status.config : (data.config || {});
        CATS.forEach(function (cat) {
          if (!switchOn(cfg, cat.config)) state.selected[cat.key] = false;
          else if (typeof state.selected[cat.key] !== 'boolean') state.selected[cat.key] = true;
        });
      }
      clearGlobalError();
      showToast(tf('Scan complete · {0}', data.potential_human || fmtKb(data.potential_kb)));
    } catch (err) {
      if (epoch === state.scanEpoch) {
        state.scanError = err && err.message ? err.message : String(err);
        setGlobalError(tf('Scan failed: {0}', shortMsg(state.scanError, 600)));
        showToast(t('Scan failed'));
      }
    } finally {
      state.scanning = false;
      if (useOverlay) {
        state.busy = false;
        hideBusy();
      }
      if (state.tab === 'clean' || state.tab === 'dashboard') renderCurrentTab();
    }
  }

  function maybeAutoScan() {
    if (state.offline) return;
    if (!state.scan && !state.scanning) scanStorage(false);
  }

  // ---------- tabs ----------

  function switchTab(tab) {
    if (tab !== 'dashboard' && tab !== 'clean' && tab !== 'settings' && tab !== 'activity') tab = 'dashboard';
    state.tab = tab;
    $all('.tab').forEach(function (btn) {
      var active = btn.getAttribute('data-tab') === tab;
      btn.classList.toggle('active', active);
      btn.setAttribute('aria-selected', active ? 'true' : 'false');
    });
    $all('.view').forEach(function (view) {
      view.classList.toggle('hidden', view.id !== 'view-' + tab);
    });
    renderCurrentTab();
    if (tab === 'clean') maybeAutoScan();
    else if (tab === 'activity') maybeLoadActivity();
  }

  function renderCurrentTab() {
    if (state.tab === 'dashboard') renderDashboard();
    else if (state.tab === 'clean') renderClean();
    else if (state.tab === 'settings') renderSettings();
    else if (state.tab === 'activity') renderActivity();
  }

  // ---------- render helpers ----------

  function errorCardHtml(title, message, action) {
    return '<div class="card">' +
      '<div class="card-head"><div><div class="card-title">' + ic('warn') + ' ' + esc(title) + '</div></div></div>' +
      '<div class="banner banner-danger">' + esc(shortMsg(message, 800)) + '</div>' +
      (action ? '<div class="btn-row"><button class="btn" type="button" data-action="' + esc(action) + '">' + ic('refresh') + ' ' + esc(t('Retry')) + '</button></div>' : '') +
      '</div>';
  }

  function offlineTabHtml(title, text) {
    return '<div class="card">' +
      '<div class="card-head"><div><div class="card-title">' + ic('info') + ' ' + esc(title) + '</div><div class="card-sub">' + esc(t('KernelSU WebUI bridge unavailable')) + '</div></div></div>' +
      '<p class="muted small">' + esc(text) + '</p>' +
      '</div>';
  }

  function offlineDashboardHtml() {
    return '<div class="card">' +
      '<div class="card-head"><div><div class="card-title">' + ic('shield') + ' ' + esc(t('Static preview mode')) + '</div><div class="card-sub">' + esc(t('Open this page from KernelSU Manager → module → WebUI')) + '</div></div><span class="chip">v' + esc(APP_VERSION) + '</span></div>' +
      '<p class="muted small">' + esc(t('Root commands are only available inside the KernelSU WebUI bridge. When opened there, this page shows device and storage info, runs read-only scans, cleans selected categories, edits module settings, and reads history / auto logs.')) + '</p>' +
      '<div class="chips mt-12"><span class="chip accent">' + esc(t('Dashboard')) + '</span><span class="chip accent">' + esc(t('Clean')) + '</span><span class="chip accent">' + esc(t('Settings')) + '</span><span class="chip accent">' + esc(t('Activity')) + '</span><span class="chip good">' + esc(t('vivo / iQOO only')) + '</span></div>' +
      '</div>';
  }

  function scanSummaryHtml() {
    if (state.scan) {
      var sc = state.scan;
      var planned = 0;
      if (Array.isArray(sc.categories)) {
        sc.categories.forEach(function (c) { if (c.planned) planned++; });
      }
      var potentialLabel = planned === 1
        ? tf('Potential for {0} enabled category', planned)
        : tf('Potential for {0} enabled categories', planned);
      return '<div class="potential-box">' +
        '<div><div class="potential-value">' + esc(sc.potential_human || fmtKb(sc.potential_kb)) + '</div>' +
        '<div class="potential-label">' + esc(potentialLabel) + '</div></div>' +
        '<button class="btn ghost small" type="button" data-tab-link="clean">' + esc(t('Choose categories')) + '</button>' +
        '</div>' +
        '<p class="muted small mt-8">' + esc(tf('Free space now: {0}', sc.free_human || fmtKb(sc.free_kb))) + '</p>';
    }
    if (state.scanning) {
      return '<div class="loading-line compact"><div class="spinner sm"></div>' + esc(t('Scanning category sizes…')) + '</div>';
    }
    return '<p class="muted small">' + tf('No scan yet. Tap {0} to measure what can be reclaimed before cleaning.', '<strong>' + esc(t('Scan now')) + '</strong>') + '</p>';
  }

  function renderDashboard() {
    var el = $('#dashboard-body');
    if (!el) return;
    if (state.offline) {
      setHtml(el, offlineDashboardHtml());
      return;
    }
    if (!state.status) {
      if (state.statusError) {
        setHtml(el, errorCardHtml(t('Could not load device status'), state.statusError, 'retry-status'));
      } else {
        setHtml(el, '<div class="card"><div class="loading-line"><div class="spinner sm"></div>' + esc(t('Reading device and storage…')) + '</div></div>');
      }
      return;
    }
    var s = state.status || {};
    var d = s.device || {};
    var c = s.catalog || {};
    var cfg = s.config || {};
    var st = s.storage || {};
    var last = s.last_run || {};
    var logInfo = s.log || {};
    var histInfo = s.history || {};
    var media = Array.isArray(st.media) ? st.media : [];
    var total = Number(st.total_kb) || 0;
    var used = Number(st.used_kb) || 0;
    var free = Number(st.free_kb) || 0;
    var pct = Number(st.used_percent);
    if (!isFinite(pct) || pct < 0) pct = total > 0 ? Math.round(used * 100 / total) : 0;
    pct = Math.max(0, Math.min(100, pct));
    var freePct = Math.max(0, 100 - pct);
    var freeHuman = st.free_human || fmtKb(free);

    var region = c.region ? String(c.region) : '';
    if (region) region = t(region.charAt(0).toUpperCase() + region.slice(1));
    var catalogMain = c.matched
      ? (c.label || t('Matched')) + (c.brand ? ' · ' + c.brand : '') + (region ? ' · ' + region : '')
      : t('Not listed in catalog snapshot');
    var catalogIds = '';
    if (c.matched) {
      if (c.public) catalogIds += c.public;
      if (c.codenames) catalogIds += (catalogIds ? ' / ' : '') + c.codenames;
    }
    var snapshot = tf('{0} devices', Number(c.total) || 0);
    if (c.fetched) snapshot += ' · ' + tf('fetched {0}', c.fetched);
    var androidText = d.android ? String(d.android) : '—';
    if (d.sdk) androidText += ' (SDK ' + d.sdk + ')';
    var osText = d.os_version ? String(d.os_version) : '';
    if (d.os_name) osText += (osText ? ' · ' : '') + d.os_name;
    var brandText = d.brand || '—';
    if (d.manufacturer && d.manufacturer !== d.brand) brandText += ' / ' + d.manufacturer;
    var ties = Number(c.ties) || 0;
    var tiesText = ties > 1 ? tf(' (+{0} tied entries)', ties - 1) : '';

    var deviceCard = '<div class="card">' +
      '<div class="card-head"><div><div class="card-title">' + ic('device') + ' ' + esc(s.device_summary || ((d.brand || 'vivo') + ' ' + (d.model || ''))) + '</div>' +
      '<div class="card-sub">' + esc(s.firmware || t('Firmware unavailable')) + '</div></div><span class="chip good">vivo / iQOO</span></div>' +
      '<dl class="kv">' +
      '<dt>' + esc(t('Brand')) + '</dt><dd>' + esc(brandText) + '</dd>' +
      '<dt>' + esc(t('Model')) + '</dt><dd>' + esc(d.model || '—') + '</dd>' +
      '<dt>' + esc(t('Codename')) + '</dt><dd>' + esc(d.codename || '—') + '</dd>' +
      '<dt>' + esc(t('Android')) + '</dt><dd>' + esc(androidText) + '</dd>' +
      (osText ? '<dt>' + esc(t('vivo OS')) + '</dt><dd>' + esc(osText) + '</dd>' : '') +
      '<dt>' + esc(t('Catalog')) + '</dt><dd>' + esc(catalogMain + tiesText) + '</dd>' +
      (catalogIds ? '<dt>' + esc(t('Catalog IDs')) + '</dt><dd>' + esc(catalogIds) + '</dd>' : '') +
      (c.latest ? '<dt>' + esc(t('Latest OTA')) + '</dt><dd>' + esc(c.latest) + '</dd>' : '') +
      '<dt>' + esc(t('Snapshot')) + '</dt><dd>' + esc(snapshot) + '</dd>' +
      '</dl></div>';

    var storageCard = '<div class="card">' +
      '<div class="card-head"><div><div class="card-title">' + ic('hdd') + ' ' + esc(t('Storage')) + '</div>' +
      '<div class="card-sub">' + (media.length ? esc(media.join(' · ')) : esc(t('No media storage users detected'))) + '</div></div>' +
      '<span class="chip accent">' + esc(tf('{0}% used', pct)) + '</span></div>' +
      '<div class="bar" role="img" aria-label="' + pct + '% used"><div class="bar-used" style="width:' + pct + '%"></div><div class="bar-free" style="width:' + freePct + '%"></div></div>' +
      '<div class="grid-3">' +
      '<div class="stat"><div class="stat-label">' + esc(t('Free')) + '</div><div class="stat-value good-text">' + esc(freeHuman) + '</div><div class="stat-note">' + esc(t('available now')) + '</div></div>' +
      '<div class="stat"><div class="stat-label">' + esc(t('Used')) + '</div><div class="stat-value">' + esc(fmtKb(used)) + '</div><div class="stat-note">' + esc(tf('{0}% of total', pct)) + '</div></div>' +
      '<div class="stat"><div class="stat-label">' + esc(t('Total')) + '</div><div class="stat-value">' + esc(fmtKb(total)) + '</div><div class="stat-note">' + esc(tf('{0} storage users', media.length)) + '</div></div>' +
      '</div></div>';

    var autoOn = switchOn(cfg, 'AUTO_ON_BOOT');
    var guard = cfg.AUTO_MIN_BATTERY_PERCENT != null ? cfg.AUTO_MIN_BATTERY_PERCENT : 15;
    var intervalH = cfg.AUTO_MIN_INTERVAL_HOURS != null ? cfg.AUTO_MIN_INTERVAL_HOURS : 72;
    var checkH = cfg.AUTO_CHECK_INTERVAL_HOURS != null ? cfg.AUTO_CHECK_INTERVAL_HOURS : 6;
    var autoTrash = switchOn(cfg, 'AUTO_CLEAN_RECYCLE_BIN');
    var dalvikOn = switchOn(cfg, 'CLEAN_DALVIK_CACHE');
    var trashStoreOn = switchOn(cfg, 'CLEAN_MEDIASTORE_TRASH');
    var bugreportsOn = switchOn(cfg, 'CLEAN_SHELL_BUGREPORTS');
    var lowSpaceMb = Number(cfg.AUTO_LOW_SPACE_MB) || 0;
    var lowBackoffH = Number(cfg.AUTO_LOW_SPACE_BACKOFF_HOURS) || 0;
    if (!isFinite(lowBackoffH) || lowBackoffH < 0) lowBackoffH = 0;
    var logRetH = Number(cfg.LOG_RETENTION_HOURS) || 0;
    if (!isFinite(logRetH) || logRetH < 0) logRetH = 0;
    var lowLast = s.low_space_last_run || {};
    var hasLowLast = !lowLast.never && !!lowLast.epoch;
    var chargingOnly = switchOn(cfg, 'AUTO_REQUIRE_CHARGING');
    var wifiOnly = switchOn(cfg, 'AUTO_ONLY_ON_WIFI');
    var quietStart = Number(cfg.AUTO_QUIET_START != null ? cfg.AUTO_QUIET_START : 0);
    var quietEnd = Number(cfg.AUTO_QUIET_END != null ? cfg.AUTO_QUIET_END : 0);
    if (!isFinite(quietStart)) quietStart = 0;
    if (!isFinite(quietEnd)) quietEnd = 0;
    var quietActive = quietStart !== quietEnd;
    var maxTempC = Number(cfg.AUTO_MAX_BATTERY_TEMP_C) || 0;
    if (!isFinite(maxTempC) || maxTempC < 0) maxTempC = 0;
    var screenOffOnly = switchOn(cfg, 'AUTO_SCREEN_OFF_ONLY');
    var autoNotify = switchOn(cfg, 'AUTO_NOTIFY');
    var historyMax = cfg.HISTORY_MAX_LINES != null ? cfg.HISTORY_MAX_LINES : 200;
    var logMax = cfg.LOG_MAX_LINES != null ? cfg.LOG_MAX_LINES : 200;
    var autoSkip = String(cfg.AUTO_SKIP_CATEGORIES || '').trim();
    var staleRet = cfg.STALE_RETENTION_HOURS != null ? cfg.STALE_RETENTION_HOURS : 24;
    var trashRet = cfg.TRASH_RETENTION_DAYS != null ? cfg.TRASH_RETENTION_DAYS : 30;
    var battText = (s.battery_percent === null || s.battery_percent === undefined) ? t('n/a') : s.battery_percent + '%';
    var battTemp = s.battery_temp_c;
    var hasBattTemp = typeof battTemp === 'number' && isFinite(battTemp);
    var guardNumber = Number(guard);
    var guardChip = (isFinite(guardNumber) && guardNumber > 0)
      ? tf('Battery guard ≥ {0}%', guard)
      : t('Battery guard off');
    var histCount = Number(histInfo.count) || 0;
    var logExists = !!logInfo.exists;
    var hasLastRun = !last.never && !!last.epoch;
    var lastHuman = hasLastRun ? (last.human || '—') : t('never');
    var lastNote = hasLastRun ? t('Last clean / auto stamp') : t('No runs recorded yet');
    var histValue = histCount === 1 ? tf('{0} run', histCount) : tf('{0} runs', histCount);
    var automationCard = '<div class="card">' +
      '<div class="card-head"><div><div class="card-title">' + ic('battery') + ' ' + esc(t('Battery & automation')) + '</div>' +
      '<div class="card-sub">' + esc(t('Auto mode runs after boot and on periodic checks')) + '</div></div>' +
      '<span class="chip ' + (autoOn ? 'good' : '') + '">' + esc(autoOn ? t('Auto ON') : t('Auto OFF')) + '</span></div>' +
      '<div class="grid-3">' +
      '<div class="stat"><div class="stat-label">' + esc(t('Battery')) + '</div><div class="stat-value">' + esc(battText) + '</div><div class="stat-note">' + esc((isFinite(guardNumber) && guardNumber > 0) ? tf('auto needs ≥ {0}%', guard) : t('no battery guard')) + '</div></div>' +
      '<div class="stat"><div class="stat-label">' + esc(t('Last run')) + '</div><div class="stat-value sm">' + esc(lastHuman) + '</div><div class="stat-note">' + esc(lastNote) + '</div></div>' +
      '<div class="stat"><div class="stat-label">' + esc(t('History')) + '</div><div class="stat-value">' + esc(histValue) + '</div><div class="stat-note">' + (logExists ? esc(tf('Auto log {0}', fmtBytes(logInfo.size_bytes))) : esc(t('Auto log not created'))) + '</div></div>' +
      '</div>' +
      '<div class="chips mt-12">' +
      '<span class="chip">' + esc(tf('Every {0}h', intervalH)) + '</span>' +
      '<span class="chip">' + esc(tf('Check {0}h', checkH)) + '</span>' +
      '<span class="chip ' + ((isFinite(guardNumber) && guardNumber > 0) ? '' : 'warn') + '">' + esc(guardChip) + '</span>' +
      (chargingOnly ? '<span class="chip">' + esc(t('Charging only')) + '</span>' : '') +
      (wifiOnly ? '<span class="chip">' + esc(t('Wi-Fi only')) + '</span>' : '') +
      (quietActive ? '<span class="chip">' + esc(tf('Quiet hours {0}-{1}', quietStart, quietEnd)) + '</span>' : '') +
      (maxTempC > 0 ? '<span class="chip">' + esc(tf('Temp guard {0}°C', maxTempC)) + '</span>' : '') +
      (screenOffOnly ? '<span class="chip">' + esc(t('Screen off only')) + '</span>' : '') +
      (autoNotify ? '<span class="chip">' + esc(t('Notify ON')) + '</span>' : '') +
      (hasBattTemp ? '<span class="chip">' + esc(tf('Battery {0}°C', battTemp)) + '</span>' : '') +
      '<span class="chip ' + (autoTrash ? 'warn' : '') + '">' + esc(autoTrash ? t('Auto trash ON') : t('Auto trash off')) + '</span>' +
      (lowSpaceMb > 0 ? '<span class="chip">' + esc(tf('Low space {0} MB', lowSpaceMb)) + '</span>' : '') +
      (lowSpaceMb > 0 && lowBackoffH > 0 ? '<span class="chip">' + esc(tf('Low-space cooldown {0}h', lowBackoffH)) + '</span>' : '') +
      (hasLowLast ? '<span class="chip">' + esc(tf('Low-space run {0}', lowLast.human || '—')) + '</span>' : '') +
      '<span class="chip">' + esc(tf('Retention {0}h / {1}d', staleRet, trashRet)) + '</span>' +
      (logRetH > 0 ? '<span class="chip">' + esc(tf('Log retention {0}h', logRetH)) + '</span>' : '') +
      (autoSkip ? '<span class="chip">' + esc(tf('Auto skip {0}', autoSkip)) + '</span>' : '') +
      '<span class="chip">' + esc(tf('History cap {0} · log cap {1}', historyMax, logMax)) + '</span>' +
      (dalvikOn ? '<span class="chip warn">' + esc(t('Dalvik ON')) + '</span>' : '') +
      (trashStoreOn ? '<span class="chip warn">' + esc(t('MediaStore trash ON')) + '</span>' : '') +
      (bugreportsOn ? '<span class="chip warn">' + esc(t('Bugreports ON')) + '</span>' : '') +
      '</div></div>';

    var scanCard = '<div class="card">' +
      '<div class="card-head"><div><div class="card-title">' + ic('scan') + ' ' + esc(t('Read-only scan')) + '</div>' +
      '<div class="card-sub">' + esc(t('Measure reclaimable space. A scan never deletes anything.')) + '</div></div>' +
      '<span class="chip ' + (state.scan ? 'accent' : '') + '">' + esc(state.scan ? tf('Scanned {0}', fmtTime(state.scanAt)) : (state.scanning ? t('Scanning…') : t('Not scanned'))) + '</span></div>' +
      (state.scanError ? '<div class="banner banner-danger">' + esc(shortMsg(state.scanError, 500)) + '</div>' : '') +
      scanSummaryHtml() +
      '<div class="btn-row mt-12">' +
      '<button class="btn" type="button" data-action="scan"' + ((state.scanning || state.busy) ? ' disabled' : '') + '>' + (state.scanning ? '<span class="spinner sm"></span>' : ic('scan')) + ' ' + esc(state.scanning ? t('Scanning…') : t('Scan now')) + '</button>' +
      '<button class="btn primary" type="button" data-action="clean-all"' + ((state.scanning || state.busy) ? ' disabled' : '') + '>' + ic('broom') + ' ' + esc(t('Clean now')) + '</button>' +
      '</div>' +
      '<p class="muted small mt-10">' + esc(t('Clean now respects your Settings switches and runs every enabled category (including trash when enabled). Use the Clean tab to choose categories for a single run.')) + '</p>' +
      '</div>';

    var diagBusy = state.busy;
    var diagnosticsCard = '<div class="card">' +
      '<div class="card-head"><div><div class="card-title">' + ic('shield') + ' ' + esc(t('Diagnostics')) + '</div>' +
      '<div class="card-sub">' + esc(t('Read-only checks for root, device, storage, guards and module files.')) + '</div></div></div>' +
      '<div class="btn-row">' +
      '<button class="btn ghost small" type="button" data-action="auto-check"' + (diagBusy ? ' disabled' : '') + '>' + ic('clock') + ' ' + esc(t('Auto check')) + '</button>' +
      '<button class="btn ghost small" type="button" data-action="doctor"' + (diagBusy ? ' disabled' : '') + '>' + ic('scan') + ' ' + esc(t('Run diagnostics')) + '</button>' +
      '<button class="btn ghost small" type="button" data-action="support-bundle"' + (diagBusy ? ' disabled' : '') + '>' + ic('save') + ' ' + esc(t('Support bundle')) + '</button>' +
      '</div>' +
      '<p class="muted small mt-8">' + esc(t('Results open in a modal. Copy JSON or text when troubleshooting.')) + '</p>' +
      '</div>';

    setHtml(el, '<div class="stack">' + deviceCard + storageCard + automationCard + scanCard + diagnosticsCard + '</div>');
  }
  function renderClean() {
    var el = $('#clean-body');
    if (!el) return;
    if (state.offline) {
      setHtml(el, '<div class="view-title"><div>' + esc(t('Clean')) + '<div class="sub">' + esc(t('Choose categories for this run')) + '</div></div></div>' +
        offlineTabHtml(t('Clean unavailable'), t('Category selection and cleanup require the KernelSU WebUI bridge.')));
      return;
    }
    if (!state.status) {
      if (state.statusError) {
        setHtml(el, '<div class="view-title"><div>' + esc(t('Clean')) + '<div class="sub">' + esc(t('Choose categories for this run')) + '</div></div></div>' +
          errorCardHtml(t('Could not load configuration'), state.statusError, 'retry-status'));
      } else {
        setHtml(el, '<div class="view-title"><div>' + esc(t('Clean')) + '<div class="sub">' + esc(t('Choose categories for this run')) + '</div></div></div>' +
          '<div class="card"><div class="loading-line"><div class="spinner sm"></div>' + esc(t('Loading configuration…')) + '</div></div>');
      }
      return;
    }

    var cfg = state.status.config || {};
    var scan = state.scan;
    var scanMap = {};
    if (scan && Array.isArray(scan.categories)) {
      scan.categories.forEach(function (c) { scanMap[c.key] = c; });
    }
    var enabledCount = 0;
    var selectedCount = 0;
    var potentialKb = 0;
    var rows = '';
    var busy = state.scanning || state.busy;

    var trashDays = cfg.TRASH_RETENTION_DAYS != null ? cfg.TRASH_RETENTION_DAYS : 30;
    var staleRet = cfg.STALE_RETENTION_HOURS != null ? cfg.STALE_RETENTION_HOURS : 24;
    CATS.forEach(function (cat) {
      var enabled = switchOn(cfg, cat.config);
      var checked = enabled && state.selected[cat.key] === true;
      if (enabled) enabledCount++;
      if (checked) selectedCount++;
      var sc = scanMap[cat.key];
      var sizeHuman = sc ? (sc.size_human || fmtKb(sc.size_kb)) : '—';
      if (checked && sc) potentialKb += Number(sc.size_kb) || 0;
      var label = catLabel(cat, cfg);
      var desc = catDesc(cat, cfg);
      var badges = '';
      if (!enabled) badges += '<span class="chip">' + esc(t('Off in Settings')) + '</span>';
      if (cat.key === 'dalvik') badges += '<span class="chip warn">' + esc(t('slower next boot')) + '</span>';
      if (cat.key === 'trashed') badges += '<span class="chip warn">' + esc(tf('>{0} days only', trashDays)) + '</span>';
      if (cat.key === 'bugreports') badges += '<span class="chip warn">' + esc(tf('>{0}h only', staleRet)) + '</span>';
      rows += '<div class="cat-row ' + (checked ? 'selected' : '') + (enabled ? '' : ' off') + '">' +
        '<label class="cat-check"><input type="checkbox" data-cat-toggle="' + esc(cat.key) + '"' + (checked ? ' checked' : '') + (enabled ? '' : ' disabled') + ' aria-label="' + esc(label) + '"><span class="box">' + ic('check') + '</span></label>' +
        '<div class="cat-main"><div class="cat-name">' + esc(label) + ' ' + badges + '</div><div class="cat-desc">' + esc(desc) + '</div></div>' +
        '<div class="cat-side"><div class="cat-size">' + esc(sizeHuman) + '</div>' +
        '<button class="btn ghost small cat-clean-btn" type="button" data-action="clean-cat" data-cat="' + esc(cat.key) + '"' + ((!enabled || busy) ? ' disabled' : '') + ' aria-label="' + esc(tf('Clean {0}', label)) + '">' + esc(t('Clean')) + '</button></div></div>';
    });

    var potentialLabel = tf('Selected potential · {0} selected · {1} enabled in Settings', selectedCount, enabledCount);
    var selectedBtnLabel = selectedCount ? tf('Clean selected ({0})', selectedCount) : t('Clean selected');
    var html = '<div class="view-title"><div>' + esc(t('Clean')) + '<div class="sub">' + esc(t('Choose categories for this run')) + '</div></div>' +
      '<span class="chip ' + (scan ? 'accent' : '') + '">' + esc(scan ? tf('Sizes scanned {0}', fmtTime(state.scanAt)) : (state.scanning ? t('Scanning…') : t('Not scanned'))) + '</span></div>';
    if (state.scanning) {
      html += '<div class="banner banner-info"><div class="loading-line compact"><div class="spinner sm"></div>' + esc(t('Scanning storage for category sizes…')) + '</div></div>';
    }
    if (state.scanError) {
      html += '<div class="banner banner-danger">' + esc(tf('Scan failed: {0}', shortMsg(state.scanError, 500))) + '</div>';
    }
    if (!scan && !state.scanning) {
      html += '<div class="banner banner-info">' + tf('No scan yet. Tap {0} (read-only) to measure category sizes. Cleaning still uses your Settings switches.', '<strong>' + esc(t('Scan')) + '</strong>') + '</div>';
    }
    if (enabledCount === 0) {
      html += '<div class="banner banner-warn">' + esc(t('All cleanup categories are disabled in Settings. Enable at least one category before cleaning.')) + '</div>';
    }

    html += '<div class="card"><div class="card-head"><div><div class="card-title">' + ic('list') + ' ' + esc(t('Categories')) + '</div>' +
      '<div class="card-sub">' + esc(t('Checked categories run now; off categories must be enabled in Settings first.')) + '</div></div></div>' +
      rows +
      '<div class="potential-box"><div><div class="potential-value">' + (scan ? esc(fmtKb(potentialKb)) : '—') + '</div>' +
      '<div class="potential-label">' + esc(potentialLabel) + '</div></div>' +
      '<span class="chip accent">' + esc(scan ? t('Scan ready') : t('No scan')) + '</span></div>' +
      '<div class="btn-row mt-12">' +
      '<button class="btn ghost small" type="button" data-action="select-all"' + ((!enabledCount || busy) ? ' disabled' : '') + '>' + ic('check') + ' ' + esc(t('Select all')) + '</button>' +
      '<button class="btn ghost small" type="button" data-action="select-none"' + ((!selectedCount || busy) ? ' disabled' : '') + '>' + esc(t('Select none')) + '</button>' +
      '<button class="btn ghost small" type="button" data-action="scan"' + (busy ? ' disabled' : '') + '>' + (state.scanning ? '<span class="spinner sm"></span>' : ic('scan')) + ' ' + esc(state.scanning ? t('Scanning…') : t('Scan')) + '</button>' +
      '</div>' +
      '<div class="btn-row mt-8">' +
      '<button class="btn primary" type="button" data-action="clean-selected"' + ((!selectedCount || busy) ? ' disabled' : '') + '>' + ic('broom') + ' ' + esc(selectedBtnLabel) + '</button>' +
      '</div></div>';
    html += '<p class="muted small">' + esc(t('Sizes come from the latest read-only scan. Off categories can be enabled in Settings. Cleaning never touches real files, app data, Android/obb or installed apps.')) + '</p>';
    setHtml(el, html);
  }

  // ---------- settings ----------

  function validateConfigValue(key, raw) {
    var item = CONFIG_MAP[key];
    if (!item) return { ok: false, error: t('Unknown setting') };
    var s = String(raw == null ? '' : raw);
    if (item.type === 'bool') {
      if (s === '1' || s === '0') return { ok: true, value: s };
      return { ok: false, error: t('Must be on or off') };
    }
    if (item.type === 'int') {
      var v = s.trim();
      if (!/^[0-9]+$/.test(v)) return { ok: false, error: tf('Enter a whole number from {0} to {1}', item.min, item.max) };
      var n = Number(v);
      if (!isFinite(n) || n < item.min || n > item.max) return { ok: false, error: tf('Must be between {0} and {1}', item.min, item.max) };
      return { ok: true, value: String(Math.floor(n)) };
    }
    if (item.type === 'catlist') {
      var cl = s.trim();
      if (!cl) return { ok: true, value: '' };
      if (cl.length > 512) return { ok: false, error: t('Must be 512 characters or fewer') };
      var tokens = cl.split(/[ ,]+/).filter(Boolean);
      if (!tokens.length) return { ok: false, error: tf('Use valid category keys: {0}', CAT_KEYS.join(', ')) };
      var seen = {};
      var out = [];
      for (var i = 0; i < tokens.length; i++) {
        var tok = tokens[i];
        if (!CAT_BY_KEY[tok]) return { ok: false, error: tf('Use valid category keys: {0}', CAT_KEYS.join(', ')) };
        if (!seen[tok]) {
          seen[tok] = true;
          out.push(tok);
        }
      }
      return { ok: true, value: out.join(' ') };
    }
    if (item.type === 'text') {
      var tval = s.trim();
      if (tval.length > 1024) return { ok: false, error: t('Must be 1024 characters or fewer') };
      if (!/^[A-Za-z0-9._, ]*$/.test(tval)) return { ok: false, error: t('Use only letters, digits, dot, underscore, comma and space') };
      return { ok: true, value: tval };
    }
    return { ok: false, error: t('Unsupported setting type') };
  }

  function validateDraft() {
    var draft = state.settingsDraft || {};
    var errors = {};
    var normalized = {};
    CONFIG_KEYS.forEach(function (key) {
      var r = validateConfigValue(key, draft[key] === undefined ? '' : draft[key]);
      if (r.ok) normalized[key] = r.value;
      else errors[key] = r.error;
    });
    return { errors: errors, normalized: normalized };
  }

  function computeChanges(normalized) {
    var baseline = state.settingsBaseline || baselineFromConfig(state.status ? state.status.config : {});
    var changes = [];
    CONFIG_KEYS.forEach(function (key) {
      if (normalized[key] !== baseline[key]) changes.push({ key: key, value: normalized[key] });
    });
    return changes;
  }

  function updateSettingsStatusUi() {
    if (!state.settingsDraft || state.offline) return;
    var result = validateDraft();
    var baseline = state.settingsBaseline || baselineFromConfig(state.status ? state.status.config : {});
    var inputs = state.settingsEls || {};
    var errEls = state.settingsErrEls || {};
    var anyPending = false;
    CONFIG_KEYS.forEach(function (key) {
      var err = result.errors[key] || '';
      var errEl = errEls[key];
      var input = inputs[key];
      setText(errEl, err);
      if (input) input.classList.toggle('input-invalid', !!err);
      if (err) anyPending = true;
      else if (result.normalized[key] !== baseline[key]) anyPending = true;
    });
    state.settingsDirty = anyPending;
    var errCount = Object.keys(result.errors).length;
    var changes = errCount ? [] : computeChanges(result.normalized);
    var flag = $('#settings-dirty');
    var saveBtn = $('#btn-save-settings');
    if (flag) {
      if (errCount) setText(flag, errCount === 1 ? t('Fix highlighted field') : tf('Fix highlighted fields ({0})', errCount));
      else if (changes.length) setText(flag, changes.length === 1 ? tf('{0} unsaved change', changes.length) : tf('{0} unsaved changes', changes.length));
      else setText(flag, '');
      var cls = 'dirty-flag' + (errCount ? ' danger-text' : '');
      if (flag.className !== cls) flag.className = cls;
    }
    if (saveBtn) saveBtn.disabled = !!(state.busy || errCount > 0 || changes.length === 0);
    return { errors: result.errors, normalized: result.normalized, changes: changes };
  }

  function cacheInspectorHtml() {
    var busy = state.busy || state.topCachesLoading;
    var html = '<div class="card"><div class="card-head"><div><div class="card-title">' + ic('hdd') + ' ' + esc(t('Cache inspector')) + '</div>' +
      '<div class="card-sub">' + esc(t('Read-only scan of Android/data + Android/media caches for all users. Add heavy packages to the skip list, then save changes.')) + '</div></div>' +
      '<button class="btn ghost small" type="button" data-action="inspect-caches"' + (busy ? ' disabled' : '') + '>' + (state.topCachesLoading ? '<span class="spinner sm"></span>' : ic('scan')) + ' ' + esc(state.topCachesLoading ? t('Inspecting…') : t('Inspect caches')) + '</button></div>';
    if (state.topCachesError) {
      html += '<div class="banner banner-danger">' + esc(shortMsg(state.topCachesError, 500)) + '</div>';
    }
    if (state.topCaches) {
      var data = state.topCaches;
      var pkgs = Array.isArray(data.packages) ? data.packages : [];
      var skipList = parseSkipList(state.settingsDraft ? state.settingsDraft.EXTERNAL_CACHE_SKIP : '');
      if (!pkgs.length) {
        html += '<div class="empty">' + esc(t('No external app caches found.')) + '</div>';
      } else {
        var count = Number(data.package_count) || pkgs.length;
        var summary = count === 1
          ? tf('{0} cached package · total {1} · clearable {2}', count, fmtKb(data.total_kb), fmtKb(data.clearable_kb))
          : tf('{0} cached packages · total {1} · clearable {2}', count, fmtKb(data.total_kb), fmtKb(data.clearable_kb));
        html += '<p class="muted small">' + esc(summary) + '</p>';
        pkgs.forEach(function (p) {
          var name = String(p.package == null ? '' : p.package);
          var isSkipped = skipList.indexOf(name) >= 0;
          html += '<div class="cache-row"><div class="cat-main"><div class="cache-name">' + esc(name) + '</div><div class="cat-desc">' + esc(p.cache_human || fmtKb(p.cache_kb)) + '</div></div>' +
            (isSkipped ? '<span class="chip good">' + esc(t('Skipped')) + '</span>' : '<button class="btn ghost small" type="button" data-action="skip-pkg" data-pkg="' + esc(name) + '">' + esc(t('Skip package')) + '</button>') + '</div>';
        });
      }
    } else if (!state.topCachesLoading && !state.topCachesError) {
      html += '<p class="muted small">' + esc(t('Run a read-only inspection to see which packages use the most external cache space. Skipping a package keeps its cache folders intact on future cleanups.')) + '</p>';
    }
    return html + '</div>';
  }

  function configToolsHtml() {
    var busy = state.busy || state.exportingConfig || state.importingConfig;
    return '<div class="card"><div class="card-head"><div><div class="card-title">' + ic('save') + ' ' + esc(t('Config backup & restore')) + '</div>' +
      '<div class="card-sub">' + esc(t('Export all settings as a backup, or restore settings from a previous export.')) + '</div></div></div>' +
      '<div class="btn-row">' +
      '<button class="btn" type="button" data-action="export-config"' + (busy ? ' disabled' : '') + '>' + ic('save') + ' ' + esc(state.exportingConfig ? t('Exporting…') : t('Export config')) + '</button>' +
      '<button class="btn" type="button" data-action="import-config"' + (busy ? ' disabled' : '') + '>' + ic('refresh') + ' ' + esc(t('Import config')) + '</button>' +
      '</div>' +
      '<p class="muted small mt-10">' + esc(t('Imported files are validated before anything is written. Unknown keys or invalid values abort the import and leave your current config unchanged.')) + '</p>' +
      '</div>';
  }

  function addSkipPackage(pkg) {
    if (!pkg || !state.settingsDraft) return;
    if (!/^[A-Za-z0-9._]+$/.test(pkg)) {
      showToast(t('This package name cannot be added to the skip list'));
      return;
    }
    var list = parseSkipList(state.settingsDraft.EXTERNAL_CACHE_SKIP || '');
    if (list.indexOf(pkg) >= 0) {
      showToast(t('Already in the skip list'));
      return;
    }
    var raw = String(state.settingsDraft.EXTERNAL_CACHE_SKIP || '').trim();
    if (raw && !/^[A-Za-z0-9._, ]*$/.test(raw)) {
      showToast(t('Fix the external skip list field first'));
      return;
    }
    var next = raw ? raw.replace(/[ ,]+$/, '') + ', ' + pkg : pkg;
    if (next.length > 1024) {
      showToast(t('Skip list would exceed 1024 characters'));
      return;
    }
    state.settingsDraft.EXTERNAL_CACHE_SKIP = next;
    renderCurrentTab();
    showToast(tf('{0} added to skip list (unsaved)', pkg));
  }

  async function loadTopCaches() {
    if (state.offline || state.busy || state.topCachesLoading || !state.status) return;
    state.topCachesLoading = true;
    state.topCachesError = '';
    state.busy = true;
    showBusy(t('Inspecting caches…'), t('Read-only scan; nothing is deleted'));
    await yieldForPaint();
    try {
      var data = await execJson(['--top-caches=10', '--json']);
      if (!data || data.ok !== true || !Array.isArray(data.packages)) throw new Error(t('Unexpected cache inspector response from clean.sh'));
      state.topCaches = data;
      state.topCachesAt = Date.now();
      clearGlobalError();
      showToast(t('Cache inspector ready'));
    } catch (err) {
      state.topCachesError = err && err.message ? err.message : String(err);
      setGlobalError(tf('Cache inspection failed: {0}', shortMsg(state.topCachesError, 600)));
      showToast(t('Cache inspection failed'));
    } finally {
      state.topCachesLoading = false;
      state.busy = false;
      hideBusy();
      if (state.tab === 'settings') renderCurrentTab();
    }
  }

  function renderSettings() {
    var el = $('#settings-body');
    if (!el) return;
    if (state.offline) {
      setHtml(el, '<div class="view-title"><div>' + esc(t('Settings')) + '<div class="sub">' + esc(t('Module configuration')) + '</div></div></div>' +
        offlineTabHtml(t('Settings unavailable'), t('Editing module configuration requires the KernelSU WebUI bridge.')));
      return;
    }
    if (!state.status) {
      if (state.statusError) {
        setHtml(el, '<div class="view-title"><div>' + esc(t('Settings')) + '<div class="sub">' + esc(t('Module configuration')) + '</div></div></div>' +
          errorCardHtml(t('Could not load configuration'), state.statusError, 'retry-status'));
      } else {
        setHtml(el, '<div class="view-title"><div>' + esc(t('Settings')) + '<div class="sub">' + esc(t('Module configuration')) + '</div></div></div>' +
          '<div class="card"><div class="loading-line"><div class="spinner sm"></div>' + esc(t('Loading configuration…')) + '</div></div>');
      }
      return;
    }
    if (!state.settingsBaseline) state.settingsBaseline = baselineFromConfig(state.status.config || {});
    if (!state.settingsDraft) state.settingsDraft = Object.assign({}, state.settingsBaseline);
    var draft = state.settingsDraft;

    var html = '<div class="view-title"><div>' + esc(t('Settings')) + '<div class="sub">' + esc(t('Changes apply to auto and manual runs')) + '</div></div>' +
      '<button class="btn ghost small" type="button" data-action="reset-settings">' + ic('reset') + ' ' + esc(t('Reset defaults')) + '</button></div>';

    SETTINGS_GROUPS.forEach(function (group) {
      html += '<div class="set-group"><div class="set-group-title">' + ic(group.icon) + ' ' + esc(t(group.title)) + '</div><div class="set-card">';
      group.items.forEach(function (item) {
        var val = draft[item.key] === undefined ? (state.settingsBaseline[item.key] || '') : draft[item.key];
        var label = t(item.label);
        var desc = t(item.desc);
        if (item.type === 'bool') {
          var checked = val === '1';
          html += '<div class="set-row"><div class="set-info"><div class="set-name">' + esc(label) + '</div>' +
            '<div class="set-desc">' + esc(desc) + '</div><div class="set-key">' + esc(item.key) + '</div></div>' +
            '<label class="switch"><input type="checkbox" data-config-key="' + esc(item.key) + '"' + (checked ? ' checked' : '') +
            ' aria-label="' + esc(label) + '"><span class="slider"></span></label></div>';
        } else if (item.type === 'int') {
          html += '<div class="set-row stack-row"><div class="set-info"><div class="set-name">' + esc(label) + '</div>' +
            '<div class="set-desc">' + esc(desc) + '</div><div class="set-key">' + esc(item.key) + ' · ' + item.min + '–' + item.max + '</div></div>' +
            '<div><input class="num-input" type="text" inputmode="numeric" autocomplete="off" spellcheck="false" data-config-key="' + esc(item.key) +
            '" value="' + esc(val) + '" aria-label="' + esc(label) + '"><div class="field-error" id="err-' + esc(item.key) + '"></div></div></div>';
        } else {
          html += '<div class="set-row stack-row"><div class="set-info"><div class="set-name">' + esc(label) + '</div>' +
            '<div class="set-desc">' + esc(desc) + '</div><div class="set-key">' + esc(item.key) + '</div></div>' +
            '<div><input class="text-input" type="text" autocomplete="off" autocapitalize="off" spellcheck="false" placeholder="' + esc(item.placeholder || 'com.spotify.music, com.google.android.apps.maps') + '" data-config-key="' + esc(item.key) +
            '" value="' + esc(val) + '" aria-label="' + esc(label) + '"><div class="field-error" id="err-' + esc(item.key) + '"></div></div></div>';
        }
      });
      html += '</div></div>';
    });

    html += cacheInspectorHtml();

    var configPath = state.status.config_path || '/data/adb/vivo_storage_cleaner.conf';
    html += '<div class="settings-actions">' +
      '<button class="btn primary" type="button" id="btn-save-settings" data-action="save-settings" disabled>' + ic('save') + ' ' + esc(t('Save changes')) + '</button>' +
      '<span class="dirty-flag" id="settings-dirty"></span></div>';
    html += '<div class="card flat small muted">' + tf('Config file: {0}. Only changed keys are saved; comments in the file are preserved. Reset restores the bundled default.conf.', '<code>' + esc(configPath) + '</code>') + '</div>';
    html += configToolsHtml();
    setHtml(el, html);
    var inputs = {};
    var errEls = {};
    CONFIG_KEYS.forEach(function (key) {
      var input = el.querySelector('[data-config-key="' + key + '"]');
      if (input) inputs[key] = input;
      var errEl = el.querySelector('#err-' + key);
      if (errEl) errEls[key] = errEl;
    });
    state.settingsEls = inputs;
    state.settingsErrEls = errEls;
    updateSettingsStatusUi();
  }

  function onSettingsEdit(ev) {
    var target = ev.target;
    if (!target || !target.getAttribute) return;
    var key = target.getAttribute('data-config-key');
    if (!key || !CONFIG_MAP[key]) return;
    if (!state.settingsDraft) state.settingsDraft = Object.assign({}, state.settingsBaseline || {});
    if (CONFIG_MAP[key].type === 'bool') state.settingsDraft[key] = target.checked ? '1' : '0';
    else state.settingsDraft[key] = target.value;
    updateSettingsStatusUi();
  }

  function applyLocalConfig(cfg) {
    state.status = Object.assign({}, state.status, { config: cfg });
    state.settingsBaseline = baselineFromConfig(cfg);
    state.settingsDraft = Object.assign({}, state.settingsBaseline);
    state.settingsDirty = false;
    syncSelectionFromConfig(cfg);
  }

  async function saveSettings() {
    if (state.offline || state.busy || !state.status || !state.settingsDraft) return;
    var checked = updateSettingsStatusUi();
    if (!checked) return;
    if (Object.keys(checked.errors).length) {
      showToast(t('Fix the highlighted fields'));
      return;
    }
    var changes = checked.changes;
    if (!changes.length) {
      showToast(t('No changes to save'));
      return;
    }
    var args = [];
    changes.forEach(function (ch) {
      args.push('--set-config');
      args.push(ch.key + '=' + ch.value);
    });
    var sub = changes.length === 1 ? tf('Updating {0} option', changes.length) : tf('Updating {0} options', changes.length);
    await runBusy(t('Saving settings…'), sub, async function () {
      var res = await execCommand(buildCmd(args));
      if (res.code !== 0) throw new Error(execErrorMessage(res));
      clearScan();
      var newCfg = Object.assign({}, state.status.config || {});
      changes.forEach(function (ch) {
        var item = CONFIG_MAP[ch.key];
        if (item.type === 'bool') newCfg[ch.key] = ch.value === '1' ? 1 : 0;
        else if (item.type === 'int') newCfg[ch.key] = Number(ch.value);
        else newCfg[ch.key] = ch.value;
      });
      applyLocalConfig(newCfg);
      try {
        await refreshStatusAfterChange({ resetDraft: true });
        clearGlobalError();
      } catch (refreshErr) {
        applyLocalConfig(newCfg);
        setGlobalError(tf('Settings saved, but refreshing status failed: {0}', shortMsg(refreshErr && refreshErr.message ? refreshErr.message : String(refreshErr), 400)));
      }
      showToast(t('Settings saved'));
      renderCurrentTab();
    });
  }

  async function promptResetSettings() {
    if (state.offline || state.busy || !state.status) return;
    var bodyHtml = '<p>' + tf('This rewrites {0} from the bundled {1}.', '<code>' + esc(state.status.config_path || '/data/adb/vivo_storage_cleaner.conf') + '</code>', '<code>default.conf</code>') + '</p>' +
      '<p class="muted small">' + esc(t('Trash is emptied by manual runs, auto trash stays off, the low-space trigger, charging guard and Wi-Fi-only guard are disabled, quiet hours are off, the battery temperature guard, screen-off-only guard and auto notify stay off, retention returns to 24 hours / 30 days, history and log caps return to 200 lines, the auto-skip and external cache skip lists are cleared, dalvik cache, MediaStore trash, shell bugreports and auto cleanup recycling stay off.')) + '</p>' +
      '<p class="muted small">' + esc(t('Log retention returns to a full wipe and low-space cooldown returns to off.')) + '</p>';
    var choice = await showModal({
      title: t('Reset settings to defaults?'),
      bodyHtml: bodyHtml,
      buttons: [
        { label: t('Cancel'), cls: 'ghost', act: 'cancel' },
        { label: t('Reset defaults'), cls: 'danger', act: 'confirm' }
      ],
      dismissible: true
    });
    if (choice !== 'confirm') return;
    await runBusy(t('Resetting settings…'), t('Restoring bundled defaults'), async function () {
      var res = await execCommand(buildCmd(['--reset-config']));
      if (res.code !== 0) throw new Error(execErrorMessage(res));
      clearScan();
      var defCfg = {};
      CONFIG_KEYS.forEach(function (key) {
        var item = CONFIG_MAP[key];
        if (item.type === 'bool') defCfg[key] = item.def ? 1 : 0;
        else defCfg[key] = item.def;
      });
      applyLocalConfig(defCfg);
      try {
        await refreshStatusAfterChange({ resetDraft: true });
        clearGlobalError();
      } catch (refreshErr) {
        applyLocalConfig(defCfg);
        setGlobalError(tf('Settings reset, but refreshing status failed: {0}', shortMsg(refreshErr && refreshErr.message ? refreshErr.message : String(refreshErr), 400)));
      }
      showToast(t('Settings reset to defaults'));
      renderCurrentTab();
    });
  }

  // ---------- config backup / restore / diagnostics ----------

  async function exportConfig() {
    if (state.offline || state.busy || state.exportingConfig || !state.status) return;
    state.exportingConfig = true;
    if (state.tab === 'settings') renderSettings();
    try {
      var res = await execCommand(buildCmd(['--export-config']));
      if (res.code !== 0) throw new Error(execErrorMessage(res));
      var text = res.stdout || '';
      var filename = 'vivo-storage-cleaner-config-' + historyExportStamp() + '.conf';
      clearGlobalError();
      if (triggerDownload(filename, text, 'text/plain')) {
        showToast(t('Config exported'));
      } else {
        showToast(t('Download unavailable; showing config'));
        await showModal({
          title: t('Export config'),
          bodyHtml: '<p class="muted small">' + esc(filename) + '</p><pre class="log-view">' + esc(text) + '</pre>',
          buttons: [{ label: t('Close'), cls: 'primary', act: 'close' }],
          wide: true,
          dismissible: true
        });
      }
    } catch (err) {
      var msg = err && err.message ? err.message : String(err);
      setGlobalError(tf('Config export failed: {0}', shortMsg(msg, 600)));
      showToast(t('Config export failed'));
    } finally {
      state.exportingConfig = false;
      if (state.tab === 'settings') renderSettings();
    }
  }

  async function promptImportConfig(prefill, priorError) {
    if (state.offline || state.busy || !state.status) return;
    var content = prefill || '';
    var errMsg = priorError || '';
    var act = await showModal({
      title: t('Import config'),
      wide: true,
      dismissible: true,
      bodyHtml: '<p>' + esc(t('Paste a config backup (KEY=VALUE lines) or choose a backup file. Only keys present in the backup are updated; comments and blank lines are ignored.')) + '</p>' +
        '<div class="mt-8"><input id="import-config-file" class="file-input" type="file" accept=".conf,.txt,.json,text/plain,application/json" aria-label="' + esc(t('Choose backup file')) + '"></div>' +
        '<textarea id="import-config-text" class="import-area mt-8" rows="10" spellcheck="false" aria-label="' + esc(t('Config backup contents')) + '" placeholder="' + esc('# Vivo Storage Cleaner config backup\nAUTO_ON_BOOT=1') + '">' + esc(content) + '</textarea>' +
        '<div class="field-error mt-8" id="import-config-error" role="alert">' + esc(errMsg) + '</div>',
      buttons: [
        { label: t('Cancel'), cls: 'ghost', act: 'cancel' },
        { label: t('Import config'), cls: 'primary', act: 'import' }
      ],
      onOpen: function (root) {
        var ta = root.querySelector('#import-config-text');
        var fileInput = root.querySelector('#import-config-file');
        if (ta) ta.addEventListener('input', function () { content = ta.value; });
        if (fileInput) fileInput.addEventListener('change', function () {
          var f = fileInput.files && fileInput.files[0];
          if (!f) return;
          try {
            var reader = new FileReader();
            reader.onload = function () {
              content = String(reader.result == null ? '' : reader.result);
              var target = root.querySelector('#import-config-text');
              if (target) target.value = content;
            };
            reader.onerror = function () { showToast(t('Could not read the selected file')); };
            reader.readAsText(f);
          } catch (e) { showToast(t('Could not read the selected file')); }
        });
      }
    });
    if (act !== 'import') return;
    if (!String(content || '').trim()) {
      promptImportConfig(content, t('Paste or choose a config backup first.'));
      return;
    }
    var payload = String(content);
    var trimmed = payload.replace(/^\s+/, '');
    if (trimmed.charAt(0) === '{') {
      try {
        var obj = JSON.parse(payload);
        var cfgObj = (obj && typeof obj === 'object' && obj.config && typeof obj.config === 'object' && !Array.isArray(obj.config)) ? obj.config : obj;
        if (!cfgObj || typeof cfgObj !== 'object' || Array.isArray(cfgObj)) throw new Error(t('expected a JSON object'));
        var outLines = [];
        Object.keys(cfgObj).forEach(function (k) {
          var v = cfgObj[k];
          if (v === null || v === undefined) v = '';
          outLines.push(k + '=' + String(v));
        });
        payload = outLines.join('\n') + '\n';
      } catch (e) {
        promptImportConfig(content, tf('Invalid JSON backup: {0}', e && e.message ? e.message : String(e)));
        return;
      }
    }
    var importErr = '';
    state.importingConfig = true;
    var outcome = await runBusy(t('Importing config…'), t('Validating and applying backup'), async function () {
      var res = await execCommand('printf %s ' + shQuote(payload) + ' | ' + buildCmd(['--import-config', '-', '--json']));
      if (res.code !== 0) {
        importErr = execErrorMessage(res);
        return null;
      }
      var data = null;
      try { data = JSON.parse((res.stdout || '').trim()); } catch (e) { data = null; }
      if (!data || data.ok !== true) {
        importErr = (res.stdout || res.stderr || '').trim() || t('Unexpected import response');
        return null;
      }
      clearScan();
      state.topCaches = null;
      state.topCachesError = '';
      state.activityLoaded = false;
      state.activityStale = true;
      state.history = null;
      state.log = null;
      state.stats = null;
      state.activityError = '';
      var refreshErr = '';
      try {
        await refreshStatusAfterChange({ resetDraft: true });
      } catch (err) {
        refreshErr = err && err.message ? err.message : String(err);
      }
      if (refreshErr) setGlobalError(tf('Config imported, but refreshing status failed: {0}', shortMsg(refreshErr, 400)));
      else clearGlobalError();
      return { imported: Number(data.imported) || 0, refreshErr: refreshErr };
    });
    state.importingConfig = false;
    if (state.tab === 'settings') renderCurrentTab();
    if (!outcome) {
      if (importErr) promptImportConfig(content, shortMsg(importErr, 500));
      return;
    }
    var n = outcome.imported;
    if (!outcome.refreshErr) {
      showToast(n === 1 ? tf('Config imported · {0} option applied', n) : tf('Config imported · {0} options applied', n));
    }
  }

  function doctorJsonText(data) {
    return JSON.stringify(data, null, 2) + '\n';
  }

  function doctorPlainText(data) {
    var lines = ['=== Vivo Storage Cleaner v' + (data.version || APP_VERSION) + ' - doctor ==='];
    var checks = Array.isArray(data.checks) ? data.checks : [];
    checks.forEach(function (c) {
      var tag = c.status === 'ok' ? '[OK]' : (c.status === 'warn' ? '[WARN]' : '[FAIL]');
      lines.push(tag + ' ' + (c.name || '') + ': ' + (c.detail || ''));
    });
    var s = data.summary || {};
    lines.push('Summary     : ok=' + (s.ok || 0) + ' warn=' + (s.warn || 0) + ' fail=' + (s.fail || 0));
    return lines.join('\n') + '\n';
  }

  function copyText(text) {
    return new Promise(function (resolve) {
      function fallback() {
        try {
          var ta = document.createElement('textarea');
          ta.value = text;
          ta.setAttribute('readonly', '');
          ta.style.position = 'fixed';
          ta.style.opacity = '0';
          document.body.appendChild(ta);
          ta.focus();
          ta.select();
          var ok = false;
          try { ok = !!(document.execCommand && document.execCommand('copy')); } catch (e) { ok = false; }
          document.body.removeChild(ta);
          resolve(ok);
        } catch (e) { resolve(false); }
      }
      try {
        if (typeof navigator !== 'undefined' && navigator.clipboard && typeof navigator.clipboard.writeText === 'function') {
          navigator.clipboard.writeText(text).then(function () { resolve(true); }, fallback);
        } else {
          fallback();
        }
      } catch (e) { fallback(); }
    });
  }

  function showDoctorModal(data) {
    var summary = data.summary || {};
    var checks = Array.isArray(data.checks) ? data.checks : [];
    var rows = checks.map(function (c) {
      var st = c.status === 'ok' ? 'ok' : (c.status === 'warn' ? 'warn' : 'fail');
      var tagCls = st === 'ok' ? 'ok' : (st === 'warn' ? 'warn' : 'fail');
      return '<div class="doctor-row ' + st + '"><span class="result-tag ' + tagCls + '">' + esc(st.toUpperCase()) + '</span>' +
        '<div class="doctor-main"><div class="doctor-name">' + esc(c.name || '') + '</div><div class="doctor-detail">' + esc(c.detail || '') + '</div></div></div>';
    }).join('');
    var html = '<div class="chips">' +
      '<span class="chip good">ok ' + esc(summary.ok || 0) + '</span>' +
      '<span class="chip ' + ((summary.warn || 0) ? 'warn' : '') + '">warn ' + esc(summary.warn || 0) + '</span>' +
      '<span class="chip ' + ((summary.fail || 0) ? 'danger' : '') + '">fail ' + esc(summary.fail || 0) + '</span>' +
      '<span class="chip ' + (data.healthy ? 'good' : 'danger') + '">' + esc(data.healthy ? t('Healthy') : t('Needs attention')) + '</span>' +
      '</div>' +
      '<div class="doctor-list mt-10">' + rows + '</div>' +
      '<details class="raw-details"><summary>' + esc(t('Raw JSON')) + '</summary><pre>' + esc(doctorJsonText(data)) + '</pre></details>';
    var jsonText = doctorJsonText(data);
    var textOut = doctorPlainText(data);
    showModal({
      title: t('Diagnostics'),
      bodyHtml: html,
      wide: true,
      dismissible: true,
      buttons: [
        { label: t('Close'), cls: 'ghost', act: 'close' },
        { label: t('Copy text'), cls: 'ghost', act: 'copy-text', keepOpen: true },
        { label: t('Copy JSON'), cls: 'primary', act: 'copy-json', keepOpen: true }
      ],
      onButton: function (act) {
        var out = act === 'copy-json' ? jsonText : textOut;
        copyText(out).then(function (ok) {
          showToast(ok ? t('Diagnostics copied') : t('Copy unavailable; select the text manually'));
        });
      }
    });
  }

  async function runDoctor() {
    if (state.offline || state.busy || state.doctorLoading || !state.status) return;
    state.doctorLoading = true;
    var data = await runBusy(t('Running diagnostics…'), t('Read-only checks; nothing is changed'), async function () {
      var res = await execCommand(buildCmd(['--doctor', '--json']));
      var parsed = null;
      try { parsed = JSON.parse((res.stdout || '').trim()); } catch (e) { parsed = null; }
      if (!parsed || typeof parsed !== 'object' || !Array.isArray(parsed.checks)) {
        throw new Error(execErrorMessage(res));
      }
      state.doctor = parsed;
      state.doctorAt = Date.now();
      state.doctorError = '';
      clearGlobalError();
      return parsed;
    });
    state.doctorLoading = false;
    if (!data) return;
    showDoctorModal(data);
  }

  function autoReasonLabel(reason) {
    var map = {
      first_run: 'first run',
      interval_elapsed: 'interval elapsed',
      low_space: 'low space',
      auto_disabled: 'auto cleanup is disabled',
      interval_not_elapsed: 'minimum interval has not elapsed',
      low_space_backoff: 'low-space cooldown is active',
      battery_low: 'battery is below the minimum',
      not_charging: 'device is not charging',
      wifi_disconnected: 'Wi-Fi is disconnected',
      quiet_hours: 'outside quiet hours',
      battery_hot: 'battery is too hot',
      screen_on: 'screen is on',
      locked: 'another cleanup is running'
    };
    return map[reason] ? t(map[reason]) : String(reason || t('Unknown'));
  }

  function autoTriggerLabel(trigger) {
    if (trigger === 'low_space') return t('low space');
    if (trigger === 'interval') return t('interval');
    if (trigger === 'none') return t('none');
    return String(trigger || t('Unknown'));
  }

  function autoGuardLabel(name) {
    var map = {
      battery: 'Battery', charging: 'Charging', wifi: 'Wi-Fi',
      quiet_hours: 'Quiet hours', battery_temperature: 'Temperature',
      screen: 'Screen', lock: 'Lock'
    };
    return map[name] ? t(map[name]) : String(name || '');
  }

  function autoCheckGuardChips(data) {
    var g = (data && data.guards) || {};
    function chip(label, obj, detail) {
      if (!obj) return '';
      var ok = obj.ok !== false;
      return '<span class="chip ' + (ok ? 'good' : 'warn') + '">' + esc(label) + ' ' + esc(ok ? t('OK') : t('Blocked')) +
        (detail ? ' · ' + esc(detail) : '') + '</span>';
    }
    var items = [];
    if (g.battery) {
      var bp = g.battery.percent === null || g.battery.percent === undefined ? '?' : g.battery.percent;
      items.push(chip(t('Battery'), g.battery, bp + '% / ' + tf('min {0}%', g.battery.min_percent)));
    }
    if (g.charging) items.push(chip(t('Charging'), g.charging, g.charging.required ? t(g.charging.charging ? 'charging' : 'not charging') : t('off')));
    if (g.wifi) items.push(chip(t('Wi-Fi'), g.wifi, g.wifi.required ? t(String(g.wifi.state || 'unknown')) : t('off')));
    if (g.quiet_hours) items.push(chip(t('Quiet hours'), g.quiet_hours, g.quiet_hours.state === 'disabled' ? t('off') : t(String(g.quiet_hours.state || 'unknown'))));
    if (g.battery_temperature) {
      var maxT = Number(g.battery_temperature.max_c) || 0;
      var curT = g.battery_temperature.temp_c;
      items.push(chip(t('Temperature'), g.battery_temperature, maxT > 0 ? ((curT === null || curT === undefined ? '?' : curT) + '°C / ' + maxT + '°C') : t('off')));
    }
    if (g.screen) items.push(chip(t('Screen'), g.screen, g.screen.required ? t(String(g.screen.state || 'unknown')) : t('off')));
    if (g.lock) items.push(chip(t('Lock'), g.lock, g.lock.locked ? (String(g.lock.mode || '') + ' pid=' + (g.lock.pid || '?')).trim() : t('off')));
    return items.join('');
  }

  function autoCheckPlainText(data) {
    var run = data && data.should_run === true;
    var lines = ['=== Vivo Storage Cleaner v' + (data.version || APP_VERSION) + ' - auto check ==='];
    lines.push('Decision    : ' + (run ? 'RUN now (' + (data.reason || '') + ')' : 'SKIP (' + (data.reason || '') + ')'));
    lines.push('Trigger     : ' + (data.trigger || ''));
    lines.push('Summary     : ' + (data.summary || ''));
    var last = data.last_run || {};
    lines.push('Last run    : ' + (last.human || 'never'));
    var low = data.low_space || {};
    lines.push('Low space   : threshold=' + (low.threshold_mb || 0) + 'MB free=' + (low.free_human || '?') + ' due=' + (low.due ? 'yes' : 'no') + ' backoff=' + (low.backoff_hours || 0) + 'h active=' + (low.backoff_active ? 'yes' : 'no') + ' last=' + (low.last_human || 'never'));
    var next = data.next_eligible || {};
    lines.push('Next eligible: ' + (run ? 'now' : (next.epoch ? (next.human || '') + (next.seconds > 0 ? ' (in ' + next.hours + 'h)' : '') : 'not scheduled')));
    return lines.join('\n') + '\n';
  }

  function showAutoCheckModal(data) {
    var run = data.should_run === true;
    var last = data.last_run || {};
    var low = data.low_space || {};
    var next = data.next_eligible || {};
    var nextText = run ? t('now') : (next.epoch ? (next.human || '—') + (next.seconds > 0 ? ' · ' + tf('in {0}h', next.hours) : '') : t('not scheduled'));
    var lowText = Number(low.threshold_mb) > 0
      ? tf('Free {0} of {1} MB threshold', low.free_human || '—', low.threshold_mb)
      : t('Disabled');
    if (Number(low.backoff_hours) > 0) {
      lowText += ' · ' + (low.backoff_active ? tf('Backoff active ({0}s left)', low.backoff_remaining_seconds) : tf('Backoff {0}h', low.backoff_hours));
    }
    var jsonText = JSON.stringify(data, null, 2) + '\n';
    var textOut = autoCheckPlainText(data);
    var html =
      '<div class="chips">' +
      '<span class="chip ' + (run ? 'good' : 'warn') + '">' + esc(run ? t('Would run') : t('Would skip')) + '</span>' +
      '<span class="chip">' + esc(t('Reason')) + ': ' + esc(autoReasonLabel(data.reason)) + '</span>' +
      '<span class="chip">' + esc(t('Trigger')) + ': ' + esc(autoTriggerLabel(data.trigger)) + '</span>' +
      (data.blocked_by ? '<span class="chip warn">' + esc(t('Blocked by')) + ': ' + esc(autoGuardLabel(data.blocked_by)) + '</span>' : '') +
      '</div>' +
      '<p class="mt-8">' + esc(data.summary || '') + '</p>' +
      '<dl class="kv mt-10">' +
      '<dt>' + esc(t('Last run')) + '</dt><dd>' + esc(last.never ? t('never') : (last.human || '—')) + '</dd>' +
      '<dt>' + esc(t('Next eligible')) + '</dt><dd>' + esc(nextText) + '</dd>' +
      '<dt>' + esc(t('Low-space trigger')) + '</dt><dd>' + esc(lowText) + '</dd>' +
      '</dl>' +
      '<div class="chips mt-10">' + autoCheckGuardChips(data) + '</div>' +
      '<details class="raw-details"><summary>' + esc(t('Raw JSON')) + '</summary><pre>' + esc(jsonText) + '</pre></details>';
    function copyToast(ok) { showToast(ok ? t('Auto check copied') : t('Copy unavailable; select the text manually')); }
    showModal({
      title: t('Auto cleanup check'),
      bodyHtml: html,
      wide: true,
      dismissible: true,
      buttons: [
        { label: t('Close'), cls: 'ghost', act: 'close' },
        { label: t('Copy text'), cls: 'ghost', act: 'copy-text', keepOpen: true },
        { label: t('Copy JSON'), cls: 'primary', act: 'copy-json', keepOpen: true }
      ],
      onButton: function (act) {
        if (act === 'copy-json') {
          copyText(jsonText).then(copyToast);
          return;
        }
        if (act === 'copy-text') {
          execCommand(buildCmd(['--auto-check'])).then(function (res) {
            var out = res && res.code === 0 && res.stdout ? res.stdout : textOut;
            copyText(out).then(copyToast);
          }, function () { copyText(textOut).then(copyToast); });
        }
      }
    });
  }

  async function runAutoCheck() {
    if (state.offline || state.busy || state.autoCheckLoading || !state.status) return;
    state.autoCheckLoading = true;
    var data = await runBusy(t('Checking automatic cleanup…'), t('Read-only evaluation; nothing is changed'), async function () {
      var res = await execJson(['--auto-check', '--json']);
      if (!res || res.ok !== true || typeof res.summary !== 'string') throw new Error(t('Unexpected auto check response from clean.sh'));
      state.autoCheck = res;
      state.autoCheckAt = Date.now();
      clearGlobalError();
      return res;
    });
    state.autoCheckLoading = false;
    if (!data) return;
    showAutoCheckModal(data);
  }

  function showSupportBundleModal(data) {
    var doctor = data.doctor || {};
    var dsum = doctor.summary || {};
    var auto = data.auto_check || {};
    var cfg = data.config || {};
    var hist = data.history || {};
    var log = data.log || {};
    var jsonText = JSON.stringify(data, null, 2) + '\n';
    var filename = 'vivo-storage-cleaner-support-' + historyExportStamp() + '.json';
    var html =
      '<div class="chips">' +
      '<span class="chip accent">v' + esc(data.version || APP_VERSION) + '</span>' +
      '<span class="chip ' + (doctor.healthy ? 'good' : 'danger') + '">' + esc(doctor.healthy ? t('Healthy') : t('Needs attention')) + '</span>' +
      '<span class="chip">' + esc(tf('Doctor ok {0} · warn {1} · fail {2}', dsum.ok || 0, dsum.warn || 0, dsum.fail || 0)) + '</span>' +
      '<span class="chip ' + (auto.should_run ? 'good' : 'warn') + '">' + esc(t('Auto check')) + ': ' + esc(auto.should_run ? t('Would run') : t('Would skip')) + '</span>' +
      '<span class="chip">' + esc(tf('{0} config keys', Object.keys(cfg).length)) + '</span>' +
      '<span class="chip">' + esc(tf('{0} history entries', Number(hist.count) || 0)) + '</span>' +
      '<span class="chip">' + esc(tf('Log {0}', fmtBytes(log.size_bytes))) + '</span>' +
      '</div>' +
      '<p class="mt-8">' + esc(data.device_summary || '') + ' · ' + esc(data.firmware || '') + '</p>' +
      '<p class="muted small mt-8">' + esc(tf('Generated {0}', data.generated_human || '—')) + '</p>' +
      '<div class="btn-row mt-8"><button class="btn ghost small" type="button" data-modal-act="copy-text" data-modal-keep="1">' + ic('save') + ' ' + esc(t('Copy text')) + '</button></div>' +
      '<details class="raw-details"><summary>' + esc(t('Raw JSON')) + '</summary><pre>' + esc(jsonText) + '</pre></details>';
    function copyBundleToast(ok) { showToast(ok ? t('Support bundle copied') : t('Copy unavailable; select the text manually')); }
    showModal({
      title: t('Support bundle'),
      bodyHtml: html,
      wide: true,
      dismissible: true,
      buttons: [
        { label: t('Close'), cls: 'ghost', act: 'close' },
        { label: t('Copy JSON'), cls: 'ghost', act: 'copy-json', keepOpen: true },
        { label: t('Download JSON'), cls: 'primary', act: 'download-json', keepOpen: true }
      ],
      onButton: function (act) {
        if (act === 'copy-json') {
          copyText(jsonText).then(copyBundleToast);
        } else if (act === 'copy-text') {
          execCommand(buildCmd(['--support-bundle'])).then(function (res) {
            if (!res || res.code !== 0 || !res.stdout) throw new Error(execErrorMessage(res || {}));
            return copyText(res.stdout);
          }).then(copyBundleToast, function () {
            showToast(t('Support bundle failed'));
          });
        } else if (act === 'download-json') {
          if (triggerJsonDownload(filename, jsonText)) showToast(t('Support bundle downloaded'));
          else showToast(t('Download unavailable; showing JSON'));
        }
      }
    });
  }

  async function runSupportBundle() {
    if (state.offline || state.busy || state.supportBundleLoading || !state.status) return;
    state.supportBundleLoading = true;
    var data = await runBusy(t('Building support bundle…'), t('Read-only diagnostics; nothing is changed'), async function () {
      var res = await execJson(['--support-bundle', '--json']);
      if (!res || res.ok !== true || !res.doctor || !res.auto_check) throw new Error(t('Unexpected support bundle response from clean.sh'));
      state.supportBundle = res;
      state.supportBundleAt = Date.now();
      clearGlobalError();
      return res;
    });
    state.supportBundleLoading = false;
    if (!data) return;
    showSupportBundleModal(data);
  }

  async function exportLog() {
    if (state.offline || state.busy || state.exportingLog || !state.status) return;
    state.exportingLog = true;
    if (state.tab === 'activity') renderActivity();
    try {
      var cfg = state.status.config || {};
      var cap = Number(cfg.LOG_MAX_LINES);
      if (!isFinite(cap) || cap < 1) cap = 200;
      if (cap > 2000) cap = 2000;
      var res = await execJson(['--log=' + Math.floor(cap), '--json']);
      var lines = Array.isArray(res && res.lines) ? res.lines : [];
      var filename = 'vivo-storage-cleaner-log-' + historyExportStamp() + '.log';
      clearGlobalError();
      if (!lines.length) {
        showToast(t('Auto log is empty'));
      } else if (triggerDownload(filename, lines.join('\n') + '\n', 'text/plain')) {
        showToast(lines.length === 1 ? tf('Log exported · {0} line', lines.length) : tf('Log exported · {0} lines', lines.length));
      } else {
        showToast(t('Download unavailable; showing log'));
        await showModal({
          title: t('Export auto log'),
          bodyHtml: '<p class="muted small">' + esc(filename) + '</p><pre class="log-view">' + esc(lines.join('\n') + '\n') + '</pre>',
          buttons: [{ label: t('Close'), cls: 'primary', act: 'close' }],
          wide: true,
          dismissible: true
        });
      }
    } catch (err) {
      var msg = err && err.message ? err.message : String(err);
      setGlobalError(tf('Log export failed: {0}', shortMsg(msg, 600)));
      showToast(t('Log export failed'));
    } finally {
      state.exportingLog = false;
      if (state.tab === 'activity') renderActivity();
    }
  }
  // ---------- activity ----------

  function parseHistoryLine(line) {
    var parts = String(line).split('|');
    var item = { raw: String(line), ts: parts[0] || '', mode: parts[1] || '', fields: {}, valid: parts.length >= 2 && !!parts[0] && !!parts[1] };
    for (var i = 2; i < parts.length; i++) {
      var idx = parts[i].indexOf('=');
      if (idx > 0) item.fields[parts[i].slice(0, idx)] = parts[i].slice(idx + 1);
    }
    return item;
  }

  function historyLinesForFilter(lines, filter) {
    var list = Array.isArray(lines) ? lines : [];
    if (!filter || filter === 'all') return list.slice();
    return list.filter(function (line) {
      var it = parseHistoryLine(line);
      return it.valid && it.mode === filter;
    });
  }

  function historyExportStamp() {
    var d = new Date();
    function p(n) { return (n < 10 ? '0' : '') + n; }
    return d.getFullYear() + p(d.getMonth() + 1) + p(d.getDate()) + '-' + p(d.getHours()) + p(d.getMinutes()) + p(d.getSeconds());
  }

  function triggerDownload(filename, text, mime) {
    var baseUrl = null;
    try {
      var urlApi = window.URL || window.webkitURL;
      if (urlApi && typeof urlApi.createObjectURL === 'function' && typeof Blob === 'function') {
        var blob = new Blob([text], { type: mime || 'application/octet-stream' });
        baseUrl = urlApi.createObjectURL(blob);
        if (baseUrl) {
          var a = document.createElement('a');
          a.href = baseUrl;
          a.download = filename;
          a.style.display = 'none';
          document.body.appendChild(a);
          a.click();
          document.body.removeChild(a);
          setTimeout(function () {
            try { if (typeof urlApi.revokeObjectURL === 'function') urlApi.revokeObjectURL(baseUrl); } catch (e) { /* ignore */ }
          }, 1000);
          return true;
        }
      }
    } catch (e) { /* fall through */ }
    try {
      var a2 = document.createElement('a');
      a2.href = 'data:' + (mime || 'application/octet-stream') + ';charset=utf-8,' + encodeURIComponent(text);
      a2.download = filename;
      a2.style.display = 'none';
      document.body.appendChild(a2);
      a2.click();
      document.body.removeChild(a2);
      return true;
    } catch (e2) {
      return false;
    }
  }

  function triggerJsonDownload(filename, text) {
    return triggerDownload(filename, text, 'application/json');
  }

  function historyItemHtml(line) {
    var it = parseHistoryLine(line);
    if (!it.valid) {
      return '<div class="hist-item"><div class="hist-summary mono break">' + esc(it.raw) + '</div></div>';
    }
    var f = it.fields;
    var ts = it.ts.replace('T', ' ');
    var chips = '';
    HISTORY_FIELDS.forEach(function (pair) {
      var v = f[pair[0]];
      if (v && !/^0(?:\.0+)?\s*(?:B|KB|MB|GB)$/i.test(v)) {
        chips += '<span class="chip good">' + esc(t(pair[1])) + ' ' + esc(v) + '</span>';
      }
    });
    return '<div class="hist-item">' +
      '<div class="hist-head"><span class="hist-time">' + esc(ts || t('unknown time')) + '</span><span class="hist-mode">' + esc(it.mode || 'run') + '</span></div>' +
      '<div class="hist-summary">' + esc(tf('Cleaned {0} · Free {1} → {2}', f.cleaned || '—', f.free_before || '?', f.free_after || '?')) + '</div>' +
      '<div class="chips hist-chips">' + (chips || '<span class="chip">' + esc(t('No space reclaimed')) + '</span>') + '</div>' +
      '</div>';
  }

  function parseHumanKb(text) {
    var raw = String(text == null ? '' : text).trim();
    var m = raw.match(/^([0-9]+(?:\.[0-9]+)?)\s*(B|KB|MB|GB|TB)$/i);
    if (!m) return null;
    var n = parseFloat(m[1]);
    if (!isFinite(n)) return null;
    var unit = m[2].toUpperCase();
    var mul = 1;
    if (unit === 'B') mul = 1 / 1024;
    else if (unit === 'KB') mul = 1;
    else if (unit === 'MB') mul = 1024;
    else if (unit === 'GB') mul = 1048576;
    else if (unit === 'TB') mul = 1073741824;
    return n * mul;
  }

  function storageTrendCardHtml(allHistory) {
    var lines = Array.isArray(allHistory) ? allHistory : [];
    var points = [];
    lines.forEach(function (line) {
      var it = parseHistoryLine(line);
      if (!it.valid) return;
      var after = parseHumanKb(it.fields.free_after);
      var before = parseHumanKb(it.fields.free_before);
      var free = after !== null ? after : before;
      if (free === null) return;
      points.push({ label: it.ts.replace('T', ' '), free: free });
    });
    var shown = points.slice(-20);
    var html = '<div class="card trend-card" data-trend="storage"><div class="card-head"><div><div class="card-title">' + ic('history') + ' ' + esc(t('Storage trend')) + '</div>' +
      '<div class="card-sub">' + esc(t('Free space after recent cleanup runs')) + '</div></div>';
    if (!shown.length) {
      return html + '</div><div class="empty">' + esc(t('No free-space trend yet. Run a cleanup to record storage levels.')) + '</div></div>';
    }
    var latest = shown[shown.length - 1];
    var first = shown[0];
    var delta = latest.free - first.free;
    var deltaStr = (delta > 0 ? '+' : (delta < 0 ? '-' : '')) + fmtKb(Math.abs(delta));
    var deltaCls = delta > 0 ? ' good-text' : (delta < 0 ? ' danger-text' : '');
    html += '<span class="chip accent">' + esc(shown.length === 1 ? tf('{0} run', shown.length) : tf('{0} runs', shown.length)) + '</span></div>';
    var min = shown[0].free, max = shown[0].free;
    shown.forEach(function (p) { if (p.free < min) min = p.free; if (p.free > max) max = p.free; });
    if (max === min) max = min + 1024;
    var w = 320, h = 96, padX = 16, top = 12, bottom = 18;
    var n = shown.length;
    var coords = [];
    for (var i = 0; i < n; i++) {
      var x = n === 1 ? w / 2 : padX + (w - padX * 2) * i / (n - 1);
      var y = top + (h - top - bottom) * (1 - (shown[i].free - min) / (max - min));
      coords.push({ x: x, y: y, free: shown[i].free, label: shown[i].label });
    }
    var pts = coords.map(function (c) { return c.x.toFixed(1) + ',' + c.y.toFixed(1); }).join(' ');
    var baseY = (h - bottom).toFixed(1);
    var area = n > 1 ? coords[0].x.toFixed(1) + ',' + baseY + ' ' + pts + ' ' + coords[n - 1].x.toFixed(1) + ',' + baseY : '';
    var svg = '<svg class="trend-svg" viewBox="0 0 ' + w + ' ' + h + '" role="img" aria-label="' + esc(t('Free space trend chart')) + '">' +
      '<line class="trend-axis" x1="' + padX + '" y1="' + baseY + '" x2="' + (w - padX) + '" y2="' + baseY + '"/>' +
      (n > 1 ? '<polygon class="trend-area" points="' + area + '"/><polyline class="trend-line" points="' + pts + '"/>' : '') +
      coords.map(function (c, idx) {
        return '<circle class="trend-point' + (idx === n - 1 ? ' last' : '') + '" cx="' + c.x.toFixed(1) + '" cy="' + c.y.toFixed(1) + '" r="' + (idx === n - 1 ? '3' : '2.2') + '"><title>' + esc(c.label + ' · ' + fmtKb(c.free)) + '</title></circle>';
      }).join('') +
      '</svg>';
    html += svg +
      '<div class="trend-labels"><span>' + esc(t('Oldest')) + ': ' + esc(fmtKb(first.free)) + '</span><span>' + esc(t('Latest')) + ': ' + esc(fmtKb(latest.free)) + '</span></div>' +
      '<div class="trend-meta">' +
      '<div><span class="trend-meta-label">' + esc(t('Latest')) + '</span><span class="trend-meta-value">' + esc(fmtKb(latest.free)) + '</span></div>' +
      '<div><span class="trend-meta-label">' + esc(t('Change')) + '</span><span class="trend-meta-value' + deltaCls + '">' + esc(deltaStr) + '</span></div>' +
      '</div></div>';
    return html;
  }

  function statsCardHtml() {
    var st = state.stats;
    var sub = t('Estimated from recorded cleanup history');
    if (st && Number(st.runs)) {
      sub = Number(st.runs) === 1
        ? tf('{0} recorded run · estimated from history', Number(st.runs))
        : tf('{0} recorded runs · estimated from history', Number(st.runs));
    }
    var html = '<div class="card"><div class="card-head"><div><div class="card-title">' + ic('list') + ' ' + esc(t('Cleanup summary')) + '</div>' +
      '<div class="card-sub">' + esc(sub) + '</div></div></div>';
    if (!st || !Number(st.runs)) {
      return html + '<div class="empty">' + esc(t('No cleanup history yet. Run a cleanup to see totals here.')) + '</div></div>';
    }
    var runs = Number(st.runs) || 0;
    html += '<div class="grid-2">' +
      '<div class="stat"><div class="stat-label">' + esc(t('Runs')) + '</div><div class="stat-value">' + runs + '</div><div class="stat-note">' + esc(t('recorded runs')) + '</div></div>' +
      '<div class="stat"><div class="stat-label">' + esc(t('Total freed')) + '</div><div class="stat-value good-text">' + esc(fmtKb(st.total_kb)) + '</div><div class="stat-note">' + esc(t('estimated')) + '</div></div>' +
      '<div class="stat"><div class="stat-label">' + esc(t('Average')) + '</div><div class="stat-value sm">' + esc(fmtKb(st.avg_kb)) + '</div><div class="stat-note">' + esc(t('per run')) + '</div></div>' +
      '<div class="stat"><div class="stat-label">' + esc(t('Best run')) + '</div><div class="stat-value sm">' + esc(fmtKb(st.max_kb)) + '</div><div class="stat-note">' + esc(t('largest cleanup')) + '</div></div>' +
      '</div>';
    if (st.last_run) html += '<p class="muted small mt-10">' + esc(tf('Last run: {0}', String(st.last_run).replace('T', ' '))) + '</p>';
    var byCat = st.by_category || {};
    var chips = '';
    CATS.forEach(function (cat) {
      var kb = Number(byCat[cat.key]) || 0;
      if (kb > 0) chips += '<span class="chip good">' + esc(t(STATS_CAT_LABELS[cat.key] || cat.key)) + ' ' + esc(fmtKb(kb)) + '</span>';
    });
    if (chips) html += '<div class="chips mt-10">' + chips + '</div>';
    else html += '<p class="muted small mt-10">' + esc(t('No per-category totals recorded.')) + '</p>';
    return html + '</div>';
  }

  async function promptClearHistory() {
    if (state.offline || state.busy || !state.status) return;
    var histPath = state.status.history ? state.status.history.path : '/data/adb/vivo_storage_cleaner.history';
    var bodyHtml = '<p>' + tf('This removes all recorded cleanup runs from {0}.', '<code>' + esc(histPath) + '</code>') + '</p>' +
      '<p class="muted small">' + esc(t('The automatic log, last-run stamp and configuration are kept. Future cleanups will start a new history.')) + '</p>';
    var choice = await showModal({
      title: t('Clear cleanup history?'),
      bodyHtml: bodyHtml,
      buttons: [
        { label: t('Cancel'), cls: 'ghost', act: 'cancel' },
        { label: t('Clear history'), cls: 'danger', act: 'confirm' }
      ],
      dismissible: true
    });
    if (choice !== 'confirm') return;
    await runBusy(t('Clearing history…'), t('Removing recorded cleanup runs'), async function () {
      var res = await execCommand(buildCmd(['--clear-history', '--json']));
      if (res.code !== 0) throw new Error(execErrorMessage(res));
      state.history = [];
      state.stats = { ok: true, runs: 0, total_kb: 0, avg_kb: 0, max_kb: 0, first_run: '', last_run: '', by_category: {} };
      if (state.status && state.status.history) state.status.history.count = 0;
      state.activityLoaded = true;
      state.activityStale = false;
      state.activityError = '';
      clearGlobalError();
      showToast(t('Cleanup history cleared'));
      renderCurrentTab();
    });
  }

  function renderActivity() {
    var el = $('#activity-body');
    if (!el) return;
    if (state.offline) {
      setHtml(el, '<div class="view-title"><div>' + esc(t('Activity')) + '<div class="sub">' + esc(t('Cleanup history, statistics and auto log')) + '</div></div></div>' +
        offlineTabHtml(t('Activity unavailable'), t('Reading cleanup history, statistics and the automatic log requires the KernelSU WebUI bridge.')));
      return;
    }
    var allHistory = Array.isArray(state.history) ? state.history : [];
    var filter = state.historyFilter || 'all';
    if (filter !== 'action' && filter !== 'auto') filter = 'all';
    var actions = '<div class="view-actions">' +
      '<button class="btn ghost small" type="button" data-action="refresh-activity"' + (state.activityLoading ? ' disabled' : '') + '>' + ic('refresh') + ' ' + esc(t('Refresh')) + '</button>' +
      '<button class="btn ghost small" type="button" data-action="export-history"' + ((state.activityLoading || state.busy || state.exportingHistory || !allHistory.length) ? ' disabled' : '') + '>' + ic('save') + ' ' + esc(state.exportingHistory ? t('Exporting…') : t('Export')) + '</button>' +
      '<button class="btn ghost small" type="button" data-action="clear-history"' + ((state.activityLoading || state.busy) ? ' disabled' : '') + '>' + ic('trash') + ' ' + esc(t('Clear history')) + '</button>' +
      '</div>';
    var html = '<div class="view-title"><div>' + esc(t('Activity')) + '<div class="sub">' + esc(t('Cleanup history, statistics and auto log')) + '</div></div>' + actions + '</div>';

    if (!state.activityLoaded) {
      if (state.activityError && !state.activityLoading) {
        setHtml(el, html + errorCardHtml(t('Could not load activity'), state.activityError, 'refresh-activity'));
      } else {
        setHtml(el, html + '<div class="card"><div class="loading-line"><div class="spinner sm"></div>' + esc(t('Loading history, statistics and auto log…')) + '</div></div>');
      }
      return;
    }
    if (state.activityError) {
      html += '<div class="banner banner-danger">' + esc(shortMsg(state.activityError, 600)) + '</div>';
    }
    var historyLines = historyLinesForFilter(allHistory, filter);
    var logData = state.log || { lines: [], exists: false, path: '', size_bytes: 0 };
    var logLines = Array.isArray(logData.lines) ? logData.lines : [];

    var filterButtons = '<div class="history-filter-row" role="group" aria-label="' + esc(t('Filter cleanup history')) + '">' +
      [['all', t('All')], ['action', t('Manual')], ['auto', t('Auto')]].map(function (f) {
        var active = filter === f[0];
        return '<button class="filter-btn' + (active ? ' active' : '') + '" type="button" data-action="set-history-filter" data-filter="' + f[0] + '" aria-pressed="' + (active ? 'true' : 'false') + '">' + esc(f[1]) + '</button>';
      }).join('') + '</div>';

    var historyHtml;
    if (!allHistory.length) {
      historyHtml = '<div class="empty">' + esc(t('No cleanup runs recorded yet. Action and automatic runs will appear here.')) + '</div>';
    } else if (!historyLines.length) {
      var modeWord = filter === 'action' ? t('manual') : t('auto');
      var emptyMsg = allHistory.length === 1
        ? tf('No {0} runs in the last {1} recorded run.', modeWord, allHistory.length)
        : tf('No {0} runs in the last {1} recorded runs.', modeWord, allHistory.length);
      historyHtml = '<div class="empty">' + esc(emptyMsg) + '</div>';
    } else {
      historyHtml = historyLines.slice().reverse().map(historyItemHtml).join('');
    }
    var histSub;
    if (filter === 'all') {
      histSub = historyLines.length === 1
        ? tf('Last {0} run · newest first', historyLines.length)
        : tf('Last {0} runs · newest first', historyLines.length);
    } else {
      var filterWord = filter === 'action' ? t('manual') : t('auto');
      histSub = allHistory.length === 1
        ? tf('{0} of {1} run · {2} only · newest first', historyLines.length, allHistory.length, filterWord)
        : tf('{0} of {1} runs · {2} only · newest first', historyLines.length, allHistory.length, filterWord);
    }
    var historyCard = '<div class="card"><div class="card-head"><div><div class="card-title">' + ic('history') + ' ' + esc(t('Cleanup history')) + '</div>' +
      '<div class="card-sub">' + esc(histSub) + '</div></div>' + filterButtons + '</div>' +
      historyHtml + '</div>';

    var logSub = t('Auto cleanup log');
    if (logData.path) logSub = logData.path + ' · ' + (logData.exists ? fmtBytes(logData.size_bytes) : t('not created yet'));
    var logBody = logLines.length
      ? '<pre class="log-view">' + esc(logLines.join('\n')) + '</pre>'
      : '<div class="empty">' + esc(logData.exists ? t('Auto log is empty.') : t('Auto log has not been created yet.')) + '</div>';
    var logExportDisabled = state.activityLoading || state.busy || state.exportingLog || !logLines.length;
    var logActions = '<button class="btn ghost small" type="button" data-action="export-log"' + (logExportDisabled ? ' disabled' : '') + '>' + ic('save') + ' ' + esc(state.exportingLog ? t('Exporting…') : t('Export log')) + '</button>';
    var logCard = '<div class="card"><div class="card-head"><div><div class="card-title">' + ic('terminal') + ' ' + esc(t('Auto cleanup log')) + '</div>' +
      '<div class="card-sub break">' + esc(logSub) + '</div></div>' + logActions + '</div>' + logBody + '</div>';

    setHtml(el, html + storageTrendCardHtml(allHistory) + statsCardHtml() + historyCard + logCard);
  }

  async function exportHistory() {
    if (state.offline || state.busy || state.exportingHistory || !state.status) return;
    state.exportingHistory = true;
    renderActivity();
    try {
      var cfg = state.status.config || {};
      var cap = Number(cfg.HISTORY_MAX_LINES);
      if (!isFinite(cap) || cap < 1) cap = 200;
      if (cap > 2000) cap = 2000;
      var res = await execJson(['--history=' + Math.floor(cap), '--json']);
      var allLines = Array.isArray(res && res.lines) ? res.lines : [];
      var filter = state.historyFilter || 'all';
      if (filter !== 'action' && filter !== 'auto') filter = 'all';
      var filtered = historyLinesForFilter(allLines, filter);
      var payload = {
        ok: true,
        app_version: APP_VERSION,
        exported_at: new Date().toISOString(),
        filter: filter,
        count: filtered.length,
        available: allLines.length,
        lines: filtered,
        entries: filtered.map(parseHistoryLine)
      };
      var json = JSON.stringify(payload, null, 2) + '\n';
      var filename = 'vivo-storage-cleaner-history-' + filter + '-' + historyExportStamp() + '.json';
      clearGlobalError();
      if (triggerJsonDownload(filename, json)) {
        showToast(filtered.length === 1 ? tf('History exported · {0} run', filtered.length) : tf('History exported · {0} runs', filtered.length));
      } else {
        showToast(t('Download unavailable; showing JSON'));
        await showModal({
          title: t('Export cleanup history'),
          bodyHtml: '<p class="muted small">' + esc(filename) + '</p><pre class="log-view">' + esc(json) + '</pre>',
          buttons: [{ label: t('Close'), cls: 'primary', act: 'close' }],
          wide: true,
          dismissible: true
        });
      }
    } catch (err) {
      var msg = err && err.message ? err.message : String(err);
      setGlobalError(tf('History export failed: {0}', shortMsg(msg, 600)));
      showToast(t('History export failed'));
    } finally {
      state.exportingHistory = false;
      if (state.tab === 'activity') renderActivity();
    }
  }

  async function loadActivity(force) {
    if (state.offline || state.activityLoading) return;
    if (!force && state.activityLoaded && !state.activityStale) return;
    state.activityLoading = true;
    state.activityError = '';
    if (state.tab === 'activity') renderActivity();
    try {
      var results = await Promise.all([
        execJson(['--history=50', '--json']),
        execJson(['--log=100', '--json']),
        execJson(['--stats=50', '--json'])
      ]);
      state.history = Array.isArray(results[0].lines) ? results[0].lines : [];
      state.log = results[1] || { lines: [] };
      state.stats = results[2] || null;
      state.activityLoaded = true;
      state.activityStale = false;
      clearGlobalError();
    } catch (err) {
      state.activityError = err && err.message ? err.message : String(err);
    } finally {
      state.activityLoading = false;
      if (state.tab === 'activity') renderActivity();
    }
  }

  function maybeLoadActivity() {
    if (state.offline || state.activityLoading) return;
    if (!state.activityLoaded || state.activityStale) loadActivity(!state.activityLoaded ? false : true);
  }

  // ---------- modal / busy / toast ----------

  function closestEl(node, selector) {
    while (node && node !== document) {
      if (node.nodeType === 1 && node.matches && node.matches(selector)) return node;
      node = node.parentNode;
    }
    return null;
  }

  function showBusy(label, sub) {
    var box = $('#busy');
    if (!box) return;
    var l = $('#busy-label');
    var s = $('#busy-sub');
    if (l) l.textContent = label || t('Working…');
    if (s) s.textContent = sub || '';
    box.classList.remove('hidden');
  }

  function hideBusy() {
    var box = $('#busy');
    if (box) box.classList.add('hidden');
  }

  function setGlobalError(msg) {
    var el = $('#global-msg');
    if (!el) return;
    el.className = 'banner banner-danger';
    el.textContent = String(msg == null ? '' : msg);
  }

  function clearGlobalError() {
    var el = $('#global-msg');
    if (!el) return;
    el.className = 'banner hidden';
    el.textContent = '';
  }

  function showToast(msg) {
    var text = String(msg == null ? '' : msg);
    try {
      if (state.ksu && typeof state.ksu.toast === 'function') {
        state.ksu.toast(text);
        return;
      }
    } catch (e) { /* fall through to the in-page toast */ }
    var el = $('#toast-fallback');
    if (!el) return;
    el.textContent = text;
    el.classList.add('show');
    clearTimeout(toastTimer);
    toastTimer = setTimeout(function () { el.classList.remove('show'); }, 2600);
  }

  function handleError(err, withToast) {
    var msg = err && err.message ? err.message : String(err);
    setGlobalError(shortMsg(msg, 800));
    if (withToast) showToast(t('Action failed'));
  }

  async function runBusy(label, sub, fn) {
    if (state.busy) return undefined;
    state.busy = true;
    showBusy(label, sub);
    await yieldForPaint();
    try {
      return await fn();
    } catch (err) {
      handleError(err, true);
      return undefined;
    } finally {
      state.busy = false;
      hideBusy();
      renderCurrentTab();
    }
  }

  function showModal(opts) {
    return new Promise(function (resolve) {
      var root = $('#modal-root');
      if (!root) { resolve('cancel'); return; }
      if (state.modal) {
        var old = state.modal;
        state.modal = null;
        old.resolve('cancel');
      }
      opts = opts || {};
      var buttons = opts.buttons && opts.buttons.length ? opts.buttons : [{ label: t('Close'), cls: 'primary', act: 'close' }];
      var buttonHtml = buttons.map(function (b) {
        return '<button class="btn ' + esc(b.cls || '') + '" type="button" data-modal-act="' + esc(b.act) + '"' + (b.keepOpen ? ' data-modal-keep="1"' : '') + '>' + esc(b.label) + '</button>';
      }).join('');
      root.innerHTML = '<div class="modal' + (opts.wide ? ' wide' : '') + '" role="document">' +
        '<div class="modal-head"><div class="modal-title">' + esc(opts.title || '') + '</div>' +
        '<button class="modal-close" type="button" data-modal-act="cancel" aria-label="' + esc(t('Close')) + '">' + ic('x') + '</button></div>' +
        '<div class="modal-body">' + (opts.bodyHtml || '') + '</div>' +
        '<div class="modal-actions">' + buttonHtml + '</div></div>';
      root.classList.remove('hidden');
      state.modal = {
        resolve: resolve,
        dismissible: opts.dismissible !== false,
        onButton: typeof opts.onButton === 'function' ? opts.onButton : null
      };
      if (typeof opts.onOpen === 'function') {
        try { opts.onOpen(root); } catch (e) { /* ignore */ }
      }
      try {
        var focusBtn = root.querySelector('[data-modal-act="' + buttons[buttons.length - 1].act + '"]');
        if (focusBtn) focusBtn.focus();
      } catch (e) { /* ignore */ }
    });
  }

  function closeModal(act) {
    var root = $('#modal-root');
    if (root) {
      root.classList.add('hidden');
      root.innerHTML = '';
    }
    var m = state.modal;
    state.modal = null;
    if (m) m.resolve(act || 'cancel');
  }

  function onModalRootClick(ev) {
    if (!state.modal) return;
    var actEl = closestEl(ev.target, '[data-modal-act]');
    if (actEl) {
      ev.preventDefault();
      var act = actEl.getAttribute('data-modal-act');
      if (actEl.getAttribute('data-modal-keep') === '1') {
        if (state.modal && typeof state.modal.onButton === 'function') state.modal.onButton(act, actEl);
        return;
      }
      closeModal(act);
      return;
    }
    var root = $('#modal-root');
    if (ev.target === root && state.modal.dismissible) closeModal('cancel');
  }

  // ---------- cleanup actions ----------

  function enabledCatKeys() {
    var cfg = state.status ? (state.status.config || {}) : {};
    return CATS.filter(function (cat) { return switchOn(cfg, cat.config); }).map(function (cat) { return cat.key; });
  }

  function estimateKbForKeys(keys) {
    if (!state.scan || !Array.isArray(state.scan.categories)) return null;
    var map = {};
    state.scan.categories.forEach(function (c) { map[c.key] = c; });
    var total = 0;
    var any = false;
    keys.forEach(function (k) {
      if (map[k]) {
        total += Number(map[k].size_kb) || 0;
        any = true;
      }
    });
    return any ? total : null;
  }

  function cleanConfirmHtml(keys) {
    var cfg = state.status ? (state.status.config || {}) : {};
    var labels = {};
    CATS.forEach(function (c) { labels[c.key] = catLabel(c, cfg); });
    var chips = keys.map(function (k) { return '<span class="chip">' + esc(labels[k] || k) + '</span>'; }).join('');
    var warnings = [];
    var trashDays = cfg.TRASH_RETENTION_DAYS != null ? cfg.TRASH_RETENTION_DAYS : 30;
    var staleHours = cfg.STALE_RETENTION_HOURS != null ? cfg.STALE_RETENTION_HOURS : 24;
    if (keys.indexOf('trash') >= 0) warnings.push({ danger: true, text: t('Vivo trash bins will be permanently emptied for all media users (including App clone). Deleted files cannot be recovered.') });
    if (keys.indexOf('dalvik') >= 0) warnings.push({ danger: true, text: t('Dalvik cache wipe is enabled. The next boot may be slower while Android rebuilds optimized code.') });
    if (keys.indexOf('trashed') >= 0) warnings.push({ danger: false, text: tf('MediaStore .trashed-* files older than {0} days will be removed.', trashDays) });
    if (keys.indexOf('bugreports') >= 0) warnings.push({ danger: false, text: tf('Stale shell bugreport archives older than {0} hours will be removed.', staleHours) });
    if (keys.indexOf('internal') >= 0) warnings.push({ danger: false, text: t('App caches are trimmed for all users; apps may reload more slowly the first time.') });
    var est = estimateKbForKeys(keys);
    var html = '<p>' + esc(t('These categories will run now:')) + '</p><div class="chips mt-8">' + chips + '</div>';
    if (est !== null) html += '<p class="mt-8"><strong>' + esc(t('Estimated reclaimable:')) + '</strong> ' + esc(fmtKb(est)) + ' <span class="muted small">' + esc(t('(from last scan; actual space freed may differ)')) + '</span></p>';
    if (warnings.length) {
      html += '<div class="warn-list">' + warnings.map(function (w) {
        return '<div class="warn-line' + (w.danger ? ' danger' : '') + '">' + ic('warn') + '<span>' + esc(w.text) + '</span></div>';
      }).join('') + '</div>';
    }
    html += '<p class="muted small mt-8">' + esc(t('Real files, app data, Android/obb, installed apps and system partitions are not touched. Open logs or active caches may free space after reboot.')) + '</p>';
    return html;
  }

  function parseCleanOutput(text) {
    var lines = String(text || '').replace(/\r/g, '').split('\n');
    var items = [];
    var summary = {};
    lines.forEach(function (line) {
      var s = line.trim();
      if (!s) return;
      var m = s.match(/^\[(OK|--|DRY|skip)\]\s*(.*)$/);
      if (m) {
        items.push({ tag: m[1], text: m[2] });
        return;
      }
      var sm = s.match(/^(Free before|Free now|Free after|Cleaned|Potential|History)\s*:\s*(.*)$/);
      if (sm) summary[sm[1]] = sm[2];
    });
    return { items: items, summary: summary };
  }

  function resultTagClass(tag) {
    if (tag === 'OK') return 'ok';
    if (tag === '--') return 'skip';
    if (tag === 'DRY') return 'dry';
    return 'warn';
  }

  function resultModalHtml(res, parsed) {
    var html = '';
    if (res.code !== 0) {
      html += '<div class="banner banner-danger">' + esc(tf('Exit code {0}: {1}', res.code, shortMsg(execErrorMessage(res), 600))) + '</div>';
    }
    if (parsed.items.length) {
      html += '<div class="result-lines">' + parsed.items.map(function (it) {
        var shownTag = it.tag === '--' ? '--' : it.tag;
        return '<div class="result-line"><span class="result-tag ' + resultTagClass(it.tag) + '">' + esc(shownTag) + '</span><span>' + esc(it.text) + '</span></div>';
      }).join('') + '</div>';
    } else if (res.code === 0) {
      html += '<p>' + esc((res.stdout || '').trim() || t('Cleanup finished.')) + '</p>';
    }
    var order = ['Free before', 'Free now', 'Free after', 'Cleaned', 'Potential', 'History'];
    var meta = '';
    order.forEach(function (k) {
      if (parsed.summary[k] !== undefined) {
        meta += '<div><span>' + esc(t(k)) + '</span><span>' + esc(parsed.summary[k]) + '</span></div>';
      }
    });
    if (meta) html += '<div class="result-meta">' + meta + '</div>';
    var raw = res.stdout || '';
    if (res.stderr) raw += (raw && !/\n$/.test(raw) ? '\n' : '') + res.stderr;
    html += '<details class="raw-details"><summary>' + esc(t('Raw output')) + '</summary><pre>' + esc(raw.trim() || '(no output)') + '</pre></details>';
    return html;
  }

  async function promptClean(mode, catKey) {
    if (state.offline || state.busy || state.scanning || !state.status) return;
    var keys;
    var cmdArgs;
    var busyLabel;
    var modalTitle;
    var confirmLabel;
    if (mode === 'cat') {
      var cat = CAT_BY_KEY[catKey];
      if (!cat) return;
      var cfgCat = state.status.config || {};
      if (!switchOn(cfgCat, cat.config)) {
        showToast(t('Enable this category in Settings first'));
        return;
      }
      var catLbl = catLabel(cat, cfgCat);
      keys = [catKey];
      cmdArgs = ['--action', '--only=' + catKey];
      busyLabel = tf('Cleaning {0}…', catLbl);
      modalTitle = tf('Clean {0}?', catLbl);
      confirmLabel = t('Clean');
    } else if (mode === 'all') {
      keys = enabledCatKeys();
      if (!keys.length) {
        showToast(t('No cleanup categories are enabled in Settings'));
        return;
      }
      cmdArgs = ['--action'];
      busyLabel = t('Cleaning enabled categories…');
      modalTitle = t('Clean now?');
      confirmLabel = t('Clean now');
    } else {
      var cfg = state.status.config || {};
      keys = CATS.filter(function (c) {
        return state.selected[c.key] === true && switchOn(cfg, c.config);
      }).map(function (c) { return c.key; });
      if (!keys.length) {
        showToast(t('Select at least one enabled category'));
        return;
      }
      cmdArgs = ['--action', '--only=' + keys.join(',')];
      busyLabel = t('Cleaning selected categories…');
      modalTitle = t('Clean selected categories?');
      confirmLabel = t('Clean selected');
    }

    var choice = await showModal({
      title: modalTitle,
      bodyHtml: cleanConfirmHtml(keys),
      buttons: [
        { label: t('Cancel'), cls: 'ghost', act: 'cancel' },
        { label: confirmLabel, cls: 'danger', act: 'confirm' }
      ],
      dismissible: true
    });
    if (choice !== 'confirm') return;

    var outcome = await runBusy(busyLabel, t('This may take a few seconds'), async function () {
      var res = await execCommand(buildCmd(cmdArgs));
      if (res.code === 0) clearGlobalError();
      clearScan();
      state.topCaches = null;
      state.topCachesError = '';
      state.activityLoaded = false;
      state.activityStale = true;
      state.history = null;
      state.log = null;
      state.stats = null;
      state.activityError = '';
      var refreshErr = '';
      try {
        await refreshStatusAfterChange({});
      } catch (err) {
        refreshErr = err && err.message ? err.message : String(err);
      }
      if (refreshErr) setGlobalError(tf('Cleanup finished, but refreshing status failed: {0}', shortMsg(refreshErr, 400)));
      renderCurrentTab();
      var combined = res.stdout || '';
      if (res.stderr) combined += (combined && !/\n$/.test(combined) ? '\n' : '') + res.stderr;
      var parsed = parseCleanOutput(combined);
      if (res.code === 0) {
        showToast(parsed.summary.Cleaned ? tf('Cleanup complete · {0}', parsed.summary.Cleaned) : t('Cleanup complete'));
      } else {
        showToast(tf('Cleanup failed (exit {0})', res.code));
        setGlobalError(shortMsg(execErrorMessage(res), 700));
      }
      return { res: res, parsed: parsed };
    });
    if (!outcome) return;

    var buttons = outcome.res.code === 0
      ? [{ label: t('View activity'), cls: 'ghost', act: 'activity' }, { label: t('Close'), cls: 'primary', act: 'close' }]
      : [{ label: t('Close'), cls: 'primary', act: 'close' }];
    var act = await showModal({
      title: outcome.res.code === 0 ? t('Cleanup complete') : t('Cleanup finished with issues'),
      bodyHtml: resultModalHtml(outcome.res, outcome.parsed),
      buttons: buttons,
      wide: true,
      dismissible: true
    });
    if (act === 'activity') switchTab('activity');
  }

  function selectAllCats() {
    var cfg = state.status ? (state.status.config || {}) : {};
    CATS.forEach(function (cat) { state.selected[cat.key] = switchOn(cfg, cat.config); });
    renderClean();
  }

  function selectNoneCats() {
    CATS.forEach(function (cat) { state.selected[cat.key] = false; });
    renderClean();
  }

  function handleAction(action, el) {
    if (action === 'retry-status') loadInitialStatus();
    else if (action === 'scan') scanStorage(true);
    else if (action === 'clean-all') promptClean('all');
    else if (action === 'clean-selected') promptClean('selected');
    else if (action === 'clean-cat') { if (el) promptClean('cat', el.getAttribute('data-cat')); }
    else if (action === 'select-all') selectAllCats();
    else if (action === 'select-none') selectNoneCats();
    else if (action === 'save-settings') saveSettings();
    else if (action === 'reset-settings') promptResetSettings();
    else if (action === 'inspect-caches') loadTopCaches();
    else if (action === 'skip-pkg') { if (el) addSkipPackage(el.getAttribute('data-pkg')); }
    else if (action === 'export-config') exportConfig();
    else if (action === 'import-config') promptImportConfig('', '');
    else if (action === 'doctor') runDoctor();
    else if (action === 'auto-check') runAutoCheck();
    else if (action === 'support-bundle') runSupportBundle();
    else if (action === 'refresh-activity') loadActivity(true);
    else if (action === 'export-history') exportHistory();
    else if (action === 'export-log') exportLog();
    else if (action === 'set-history-filter') { state.historyFilter = el ? (el.getAttribute('data-filter') || 'all') : 'all'; renderActivity(); }
    else if (action === 'clear-history') promptClearHistory();
  }

  // ---------- init / events ----------

  function applyStaticI18n() {
    try { document.documentElement.lang = langHtmlLang(state.lang); } catch (e) { /* ignore */ }
    $all('[data-i18n]').forEach(function (el) { el.textContent = t(el.getAttribute('data-i18n')); });
    $all('[data-i18n-aria]').forEach(function (el) { el.setAttribute('aria-label', t(el.getAttribute('data-i18n-aria'))); });
    $all('[data-i18n-title]').forEach(function (el) { el.setAttribute('title', t(el.getAttribute('data-i18n-title'))); });
    var langSel = $('#lang-select');
    if (langSel) langSel.value = state.lang;
  }

  function init() {
    var versionEl = $('#hdr-version');
    var footVersion = $('#foot-version');
    if (versionEl) versionEl.textContent = 'v' + APP_VERSION;
    if (footVersion) footVersion.textContent = 'v' + APP_VERSION;

    var langSel = $('#lang-select');
    if (langSel) {
      langSel.value = state.lang;
      langSel.addEventListener('change', function () {
        var next = langSel.value;
        if (!LANG_CODES[next]) next = 'en';
        state.lang = next;
        saveLang(next);
        applyStaticI18n();
        renderCurrentTab();
      });
    }
    applyStaticI18n();

    try {
      if (window.ksu && typeof window.ksu.exec === 'function') state.ksu = window.ksu;
    } catch (e) { state.ksu = null; }

    if (!state.ksu) {
      state.offline = true;
      var offlineBanner = $('#offline-banner');
      if (offlineBanner) offlineBanner.classList.remove('hidden');
    } else {
      state.modDir = resolveModuleDir(state.ksu);
      var exitBtn = $('#btn-exit');
      if (exitBtn && typeof state.ksu.exit === 'function') {
        exitBtn.classList.remove('hidden');
        exitBtn.addEventListener('click', function () {
          try { state.ksu.exit(); } catch (e) { /* ignore */ }
        });
      }
    }

    var tabs = $('#tabs');
    if (tabs) {
      tabs.addEventListener('click', function (ev) {
        var btn = closestEl(ev.target, '.tab');
        if (btn) switchTab(btn.getAttribute('data-tab'));
      });
    }

    document.addEventListener('click', function (ev) {
      var actionEl = closestEl(ev.target, '[data-action]');
      if (actionEl) {
        ev.preventDefault();
        if (!actionEl.disabled) handleAction(actionEl.getAttribute('data-action'), actionEl);
        return;
      }
      var linkEl = closestEl(ev.target, '[data-tab-link]');
      if (linkEl) {
        ev.preventDefault();
        switchTab(linkEl.getAttribute('data-tab-link'));
      }
    });

    var modalRoot = $('#modal-root');
    if (modalRoot) modalRoot.addEventListener('click', onModalRootClick);

    document.addEventListener('input', onSettingsEdit);
    document.addEventListener('change', function (ev) {
      var target = ev.target;
      if (!target || !target.getAttribute) return;
      if (target.getAttribute('data-config-key')) {
        onSettingsEdit(ev);
        return;
      }
      var catKey = target.getAttribute('data-cat-toggle');
      if (catKey && state.status) {
        var found = null;
        CATS.forEach(function (c) { if (c.key === catKey) found = c; });
        if (found && switchOn(state.status.config || {}, found.config)) {
          state.selected[catKey] = !!target.checked;
          renderClean();
        }
      }
    });

    document.addEventListener('keydown', function (ev) {
      if (ev.key === 'Escape' && state.modal && state.modal.dismissible) closeModal('cancel');
    });

    switchTab('dashboard');
    if (!state.offline) loadInitialStatus();
  }

  if (document.readyState === 'loading') document.addEventListener('DOMContentLoaded', init);
  else init();
})();
