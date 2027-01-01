#!/system/bin/sh
# OriginOS Storage Cleaner - vivo / iQOO device detection and offline catalog lookup.
# Sourced by customize.sh and clean.sh. Requires POSIX sh + awk (toybox/busybox).

vsc_lower() {
  printf '%s' "$1" | tr 'A-Z' 'a-z'
}

vsc_region_name() {
  case "$1" in
    india) echo "India" ;;
    china) echo "China" ;;
    global) echo "Global" ;;
    *) echo "${1:-unknown}" ;;
  esac
}

vsc_extract_codename() {
  # Extract the PDxxxx prefix from a firmware version like PD2445BF_EX_A_16...
  case "$1" in
    *_A_*) printf '%s' "${1%%_A_*}" ;;
  esac
}

vsc_device_init() {
  VSC_MODELS_DB="${VSC_MODELS_DB:-${VSC_SELF_DIR:-/data/adb/modules/vivo_storage_cleaner}/models.db}"

  # Fetch every property we need in one getprop + awk pass (much faster than
  # spawning twenty getprop processes on device) and split them by \037.
  _vsc_propvals="$(getprop 2>/dev/null | tr -d '\r' | awk '
    BEGIN {
      n = split("ro.product.brand ro.product.manufacturer ro.product.model ro.product.model.bbk ro.vivo.product.model ro.product.vendor.model ro.product.odm.model ro.product.system.model ro.product.device ro.product.name ro.build.version.bbk ro.vivo.default.version ro.build.display.id ro.build.version.release ro.build.version.sdk ro.vivo.os.name ro.vivo.os.version persist.sys.vivo.product.cust persist.vendor.vivo.dyn.name ro.vivo.market.name", keys, " ")
      for (i = 1; i <= n; i++) want[keys[i]] = i
    }
    /^\[/ {
      line = $0
      sub(/^\[/, "", line)
      idx = index(line, "]: [")
      if (!idx) next
      key = substr(line, 1, idx - 1)
      if (!(key in want)) next
      val = substr(line, idx + 4)
      if (substr(val, length(val), 1) == "]") val = substr(val, 1, length(val) - 1)
      gsub(/[\r\n\t\037]/, " ", val)
      out[want[key]] = val
    }
    END {
      for (i = 1; i <= n; i++) printf "%s%s", (i > 1 ? "\037" : ""), out[i]
      printf "\n"
    }
  ' 2>/dev/null)"
  _vsc_us="$(printf '\037')"
  IFS="$_vsc_us" read -r \
    VSC_DEV_BRAND VSC_DEV_MANUFACTURER VSC_DEV_MODEL VSC_DEV_MODEL_BBK \
    VSC_DEV_VIVO_MODEL VSC_DEV_VENDOR_MODEL VSC_DEV_ODM_MODEL VSC_DEV_SYSTEM_MODEL \
    VSC_DEV_DEVICE VSC_DEV_NAME VSC_DEV_BUILD_BBK VSC_DEV_VIVO_DEFAULT \
    VSC_DEV_DISPLAY VSC_DEV_ANDROID VSC_DEV_SDK VSC_DEV_OS_NAME \
    VSC_DEV_OS_VERSION VSC_DEV_CUST VSC_DEV_DYN VSC_DEV_MARKET <<EOF
$_vsc_propvals
EOF

  # vivo / iQOO detection: brand/manufacturer or Vivo-exclusive system properties.
  VSC_IS_VIVO=0
  _vsc_lc_brand="$(vsc_lower "$VSC_DEV_BRAND")"
  _vsc_lc_mfr="$(vsc_lower "$VSC_DEV_MANUFACTURER")"
  case " $_vsc_lc_brand $_vsc_lc_mfr " in
    *vivo*|*iqoo*) VSC_IS_VIVO=1 ;;
  esac
  if [ "$VSC_IS_VIVO" != 1 ]; then
    for _vsc_marker in \
      "$VSC_DEV_MODEL_BBK" "$VSC_DEV_VIVO_MODEL" "$VSC_DEV_BUILD_BBK" \
      "$VSC_DEV_VIVO_DEFAULT" "$VSC_DEV_OS_NAME" "$VSC_DEV_OS_VERSION" \
      "$VSC_DEV_CUST" "$VSC_DEV_DYN" "$VSC_DEV_MARKET"; do
      if [ -n "$_vsc_marker" ]; then
        VSC_IS_VIVO=1
        break
      fi
    done
  fi

  # Candidate physical codenames (direct props + firmware version prefix).
  # Tab-separated so public models containing spaces (for example "vivo 1907")
  # stay intact when passed to awk.
  _vsc_tab="$(printf '\t')"
  _vsc_cod_direct=""
  _vsc_cod_derived=""
  _vsc_pubs=""
  for _vsc_t in "$VSC_DEV_MODEL_BBK" "$VSC_DEV_VIVO_MODEL"; do
    if [ -n "$_vsc_t" ]; then
      _vsc_cod_direct="${_vsc_cod_direct}${_vsc_cod_direct:+$_vsc_tab}$_vsc_t"
    fi
  done
  for _vsc_t in \
    "$(vsc_extract_codename "$VSC_DEV_BUILD_BBK")" \
    "$(vsc_extract_codename "$VSC_DEV_VIVO_DEFAULT")" \
    "$(vsc_extract_codename "$VSC_DEV_DISPLAY")"; do
    if [ -n "$_vsc_t" ]; then
      _vsc_cod_derived="${_vsc_cod_derived}${_vsc_cod_derived:+$_vsc_tab}$_vsc_t"
    fi
  done
  for _vsc_t in \
    "$VSC_DEV_MODEL" "$VSC_DEV_VENDOR_MODEL" "$VSC_DEV_ODM_MODEL" \
    "$VSC_DEV_SYSTEM_MODEL" "$VSC_DEV_DEVICE" "$VSC_DEV_NAME" "$VSC_DEV_MARKET"; do
    if [ -n "$_vsc_t" ]; then
      _vsc_pubs="${_vsc_pubs}${_vsc_pubs:+$_vsc_tab}$_vsc_t"
    fi
  done

  # Catalog lookup from bundled models.db (region|brand|label|public|codenames|launch|chip|latest|id).
  VSC_CAT_MATCHED=0
  VSC_CAT_SCORE=0
  VSC_CAT_TIES=0
  VSC_CAT_REGION=""
  VSC_CAT_BRAND=""
  VSC_CAT_LABEL=""
  VSC_CAT_PUBLIC=""
  VSC_CAT_CODENAMES=""
  VSC_CAT_LAUNCH=""
  VSC_CAT_CHIP=""
  VSC_CAT_LATEST=""
  VSC_CAT_ID=""
  VSC_DB_TOTAL=0
  VSC_DB_GENERATED=""
  VSC_DB_FETCHED=""
  VSC_DB_SOURCE=""

  if [ -f "$VSC_MODELS_DB" ]; then
    VSC_DB_GENERATED="$(sed -n 's/^# Catalog generated_at: //p' "$VSC_MODELS_DB" 2>/dev/null | head -n 1)"
    VSC_DB_FETCHED="$(sed -n 's/^# Fetched: //p' "$VSC_MODELS_DB" 2>/dev/null | head -n 1)"
    VSC_DB_SOURCE="$(sed -n 's/^# Source: //p' "$VSC_MODELS_DB" 2>/dev/null | head -n 1)"
    VSC_DB_TOTAL="$(grep -vc '^#' "$VSC_MODELS_DB" 2>/dev/null)"
    case "$VSC_DB_TOTAL" in ''|*[!0-9]*) VSC_DB_TOTAL=0 ;; esac

    if [ "$VSC_IS_VIVO" = 1 ]; then
      _vsc_raw="$(
        awk -F'|' \
          -v db_brand="$VSC_DEV_BRAND" \
          -v db_mfr="$VSC_DEV_MANUFACTURER" \
          -v pub_list="$_vsc_pubs" \
          -v cod_direct_list="$_vsc_cod_direct" \
          -v cod_derived_list="$_vsc_cod_derived" '
          function norm(s) {
            s = tolower(s)
            gsub(/^[ \t]+/, "", s)
            gsub(/[ \t]+$/, "", s)
            gsub(/[ \t]+/, " ", s)
            return s
          }
          BEGIN {
            db_brand = norm(db_brand)
            db_mfr = norm(db_mfr)
            np = 0
            nt = split(pub_list, raw, "\t")
            for (i = 1; i <= nt; i++) { t = norm(raw[i]); if (t != "") p[++np] = t }
            nd = 0
            nt = split(cod_direct_list, raw, "\t")
            for (i = 1; i <= nt; i++) { t = norm(raw[i]); if (t != "") cd[++nd] = t }
            nr = 0
            nt = split(cod_derived_list, raw, "\t")
            for (i = 1; i <= nt; i++) { t = norm(raw[i]); if (t != "") cr[++nr] = t }
            best = 0; ties = 0; line = ""
          }
          /^#/ || /^[ \t]*$/ || NF < 9 { next }
          {
            score = 0
            rbrand = norm($2)
            pub = norm($4)
            is_pub = 0
            for (i = 1; i <= np; i++) if (pub != "" && pub == p[i]) { is_pub = 1; break }
            cdir = 0; cder = 0
            nc = split($5, ca, ",")
            for (j = 1; j <= nc; j++) {
              cn = norm(ca[j])
              if (cn == "") continue
              for (i = 1; i <= nd; i++) if (cn == cd[i]) cdir = 1
              for (i = 1; i <= nr; i++) if (cn == cr[i]) cder = 1
            }
            if (!cdir && !cder && !is_pub) next
            if (cdir) score += 60
            if (cder) score += 45
            if (is_pub) score += 35
            if (db_brand != "" && db_brand == rbrand) score += 15
            else if (db_mfr != "" && db_mfr == rbrand) score += 5
            if (score <= 0) next
            if (score > best) {
              best = score
              ties = 1
              line = $1 "|" $2 "|" $3 "|" $4 "|" $5 "|" $6 "|" $7 "|" $8 "|" $9
            } else if (score == best) {
              ties++
            }
          }
          END {
            if (best > 0) print best "|" ties "|" line
          }
        ' "$VSC_MODELS_DB" 2>/dev/null
      )"
      if [ -n "$_vsc_raw" ]; then
        # Format: score|ties|region|brand|label|public|codenames|launch|chip|latest|id
        IFS='|' read -r VSC_CAT_SCORE VSC_CAT_TIES VSC_CAT_REGION VSC_CAT_BRAND VSC_CAT_LABEL VSC_CAT_PUBLIC VSC_CAT_CODENAMES VSC_CAT_LAUNCH VSC_CAT_CHIP VSC_CAT_LATEST VSC_CAT_ID <<EOF
$_vsc_raw
EOF
        case "$VSC_CAT_SCORE" in ''|*[!0-9]*) VSC_CAT_SCORE=0 ;; esac
        case "$VSC_CAT_TIES" in ''|*[!0-9]*) VSC_CAT_TIES=0 ;; esac
        if [ "$VSC_CAT_SCORE" -gt 0 ] && [ -n "$VSC_CAT_LABEL" ]; then
          VSC_CAT_MATCHED=1
        fi
      fi
    fi
  fi
}

vsc_device_ids() {
  _vsc_ids="${VSC_DEV_MODEL:-}"
  if [ -n "$VSC_DEV_MODEL_BBK" ] && [ "$VSC_DEV_MODEL_BBK" != "$_vsc_ids" ]; then
    _vsc_ids="${_vsc_ids:+$_vsc_ids / }$VSC_DEV_MODEL_BBK"
  elif [ -n "$VSC_DEV_VIVO_MODEL" ] && [ "$VSC_DEV_VIVO_MODEL" != "$_vsc_ids" ] && [ "$VSC_DEV_VIVO_MODEL" != "$VSC_DEV_MODEL_BBK" ]; then
    _vsc_ids="${_vsc_ids:+$_vsc_ids / }$VSC_DEV_VIVO_MODEL"
  fi
  printf '%s' "${_vsc_ids:-unknown}"
}

vsc_device_summary() {
  if [ "$VSC_CAT_MATCHED" = 1 ]; then
    _vsc_sum="$VSC_CAT_LABEL ($VSC_CAT_BRAND, $(vsc_region_name "$VSC_CAT_REGION"))"
    if [ "${VSC_CAT_TIES:-1}" -gt 1 ]; then
      _vsc_sum="$_vsc_sum [+$((VSC_CAT_TIES - 1)) matching entries]"
    fi
  elif [ "$VSC_IS_VIVO" = 1 ]; then
    _vsc_sum="${VSC_DEV_BRAND:-vivo} ${VSC_DEV_MODEL:-unknown} (not in catalog snapshot)"
  else
    _vsc_sum="${VSC_DEV_BRAND:-unknown} ${VSC_DEV_MODEL:-unknown} (NOT a vivo/iQOO device)"
  fi
  printf '%s' "$_vsc_sum"
}

vsc_firmware_summary() {
  _vsc_fw="Android ${VSC_DEV_ANDROID:-unknown}"
  [ -n "$VSC_DEV_SDK" ] && _vsc_fw="${_vsc_fw} (SDK ${VSC_DEV_SDK})"
  if [ -n "$VSC_DEV_OS_VERSION" ]; then
    _vsc_fw="${_vsc_fw}, vivo OS ${VSC_DEV_OS_VERSION}"
  elif [ -n "$VSC_DEV_OS_NAME" ]; then
    _vsc_fw="${_vsc_fw}, ${VSC_DEV_OS_NAME}"
  fi
  if [ "$VSC_CAT_MATCHED" = 1 ] && [ -n "$VSC_CAT_LATEST" ]; then
    _vsc_fw="${_vsc_fw}; newest catalog OTA ${VSC_CAT_LATEST}"
  fi
  printf '%s' "$_vsc_fw"
}

vsc_print_info() {
  echo "=== vivo / iQOO device profile ==="
  echo "Brand       : ${VSC_DEV_BRAND:-unknown} (manufacturer: ${VSC_DEV_MANUFACTURER:-unknown})"
  echo "Model       : ${VSC_DEV_MODEL:-unknown}"
  echo "Codename    : ${VSC_DEV_MODEL_BBK:-${VSC_DEV_VIVO_MODEL:-unknown}}"
  echo "Android     : ${VSC_DEV_ANDROID:-unknown} (SDK ${VSC_DEV_SDK:-unknown})"
  if [ -n "$VSC_DEV_OS_VERSION" ] || [ -n "$VSC_DEV_OS_NAME" ]; then
    echo "vivo OS     : ${VSC_DEV_OS_VERSION:-unknown}${VSC_DEV_OS_NAME:+ ($VSC_DEV_OS_NAME)}"
  fi
  echo "Build       : ${VSC_DEV_DISPLAY:-unknown}"
  if [ "$VSC_IS_VIVO" = 1 ]; then
    echo "Support     : YES - vivo / iQOO device"
  else
    echo "Support     : NO - not a vivo / iQOO device"
  fi
  echo "Catalog DB  : ${VSC_DB_TOTAL:-0} devices (snapshot fetched ${VSC_DB_FETCHED:-unknown}, catalog generated ${VSC_DB_GENERATED:-unknown})"
  if [ -n "$VSC_DB_SOURCE" ]; then
    echo "DB source   : $VSC_DB_SOURCE"
  fi
  if [ "$VSC_CAT_MATCHED" = 1 ]; then
    echo "Match       : $VSC_CAT_LABEL"
    echo "Catalog ID  : $VSC_CAT_ID ($VSC_CAT_BRAND, $(vsc_region_name "$VSC_CAT_REGION"))"
    echo "Catalog IDs : public=${VSC_CAT_PUBLIC:-?} codename=${VSC_CAT_CODENAMES:-?}"
    echo "Details     : launch=${VSC_CAT_LAUNCH:-n/a}, chip=${VSC_CAT_CHIP:-n/a}"
    echo "Latest OTA  : ${VSC_CAT_LATEST:-unknown} (newest entry in the offline snapshot)"
    if [ "${VSC_CAT_TIES:-1}" -gt 1 ]; then
      echo "Matches     : $((VSC_CAT_TIES - 1)) other catalog entries scored equally (rebrands/variants)"
    fi
  elif [ "$VSC_IS_VIVO" = 1 ]; then
    echo "Match       : not present in the catalog snapshot; using vivo props for identification"
  fi
}
