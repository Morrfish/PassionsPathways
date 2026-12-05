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
  pacman -S --noconfirm --needed git make autoconf automake libtool \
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
./configure --prefix=/tmp/dvda-inst --disable-dvdunauthor || { cat config.log | tail -60; exit 1; }
# Only the programs (src); the manual pages need docbook tools we don't have.
make -C src -j4 || make -C src
make -C src install
ls -la /tmp/dvda-inst/bin

cp /tmp/dvda-inst/bin/dvdauthor.exe /tmp/dvda-inst/bin/spumux.exe "$OUT/"
# Copy every DLL from MSYS2 that they load (not Windows' own).
for exe in /tmp/dvda-inst/bin/dvdauthor.exe /tmp/dvda-inst/bin/spumux.exe; do
  ldd "$exe" | awk '{print $3}' | grep -iE "^/(mingw64|usr)/" | while read -r dll; do
    cp -n "$dll" "$OUT/" || true
  done
done
cp COPYING "$OUT/DVDAUTHOR-LICENSE.txt" 2>/dev/null || true
"$OUT/dvdauthor.exe" -h 2>&1 | head -3 || true
echo "built with $ENVNAME"
