#!/usr/bin/env bash
# Builds dvdauthor.exe and spumux.exe on the Windows build machine (MSYS2),
# then copies them and the DLLs they need into ./tools.
# MSYS2 has no ready-made dvdauthor package, so it is compiled from source.
set -euo pipefail
OUT="$(pwd)/tools"
mkdir -p "$OUT"
ENVNAME="${1:-mingw64}"

if [ "$ENVNAME" = mingw64 ]; then
  P=mingw-w64-x86_64
  pacman -S --noconfirm --needed git make autoconf automake libtool flex bison \
    $P-gcc $P-pkgconf $P-libxml2 $P-libpng $P-freetype $P-fribidi $P-fontconfig $P-gettext
  PREFIX=/mingw64
else
  pacman -S --noconfirm --needed git make autoconf automake libtool gcc pkgconf \
    libxml2-devel libpng-devel libfreetype-devel fribidi-devel 2>/dev/null || \
  pacman -S --noconfirm --needed git make autoconf automake libtool gcc pkgconf libxml2-devel
  PREFIX=/usr
fi

rm -rf /tmp/dvdauthor && git clone --depth 1 https://github.com/ldo/dvdauthor /tmp/dvdauthor
cd /tmp/dvdauthor
autoreconf -fi
# Small stand-ins for Unix-only pieces dvdauthor uses, so it compiles for Windows.
mkdir -p /tmp/wincompat/netinet
cat > /tmp/win_compat.h <<'H'
#ifdef _WIN32
#include <sys/types.h>
#include <sys/stat.h>
#include <io.h>
#include <direct.h>
#include <unistd.h>
#include <string.h>
#define mkdir(path, mode) _mkdir(path)
#define fsync(fd) _commit(fd)
#define bzero(p, n) memset((p), 0, (n))
#endif
H
cat > /tmp/wincompat/langinfo.h <<'H'
#define CODESET 0
static inline char *nl_langinfo(int item) { (void)item; return (char *)"UTF-8"; }
H
cat > /tmp/wincompat/netinet/in.h <<'H'
#include <stdint.h>
#define htons(x) __builtin_bswap16((uint16_t)(x))
#define ntohs(x) __builtin_bswap16((uint16_t)(x))
#define htonl(x) __builtin_bswap32((uint32_t)(x))
#define ntohl(x) __builtin_bswap32((uint32_t)(x))
H
WCFLAGS="-O2 -I/tmp/wincompat -include /tmp/win_compat.h"
./configure --prefix=/tmp/dvda-inst --disable-dvdunauthor || { cat config.log | tail -60; exit 1; }
# Only the two programs DVD Copier uses (the manual pages need docbook tools,
# and the other programs need Unix networking/select).
make -C src -k CFLAGS="$WCFLAGS" dvdauthor.exe spumux.exe || {
  echo "=== remaining compile errors ==="
  make -C src -k CFLAGS="$WCFLAGS" dvdauthor.exe spumux.exe 2>&1 | grep -E "error|undefined"; exit 1; }
mkdir -p /tmp/dvda-inst/bin
# libtool leaves the real programs in src/.libs (src/*.exe are small launchers)
for exe in dvdauthor spumux; do
  if [ -f "src/.libs/$exe.exe" ]; then cp "src/.libs/$exe.exe" /tmp/dvda-inst/bin/; else cp "src/$exe.exe" /tmp/dvda-inst/bin/; fi
done
ls -la /tmp/dvda-inst/bin

cp /tmp/dvda-inst/bin/dvdauthor.exe /tmp/dvda-inst/bin/spumux.exe "$OUT/"
# Copy every DLL from MSYS2 that they load (not Windows' own).
for exe in /tmp/dvda-inst/bin/dvdauthor.exe /tmp/dvda-inst/bin/spumux.exe; do
  { ldd "$exe" | awk '{print $3}' | grep -iE "^/(mingw64|usr)/" || true; } | while read -r dll; do
    echo "  needs $dll"
    cp -n "$dll" "$OUT/" || true
  done
done
cp COPYING "$OUT/DVDAUTHOR-LICENSE.txt" 2>/dev/null || true
"$OUT/dvdauthor.exe" -h 2>&1 | head -3 || true
echo "built with $ENVNAME"
