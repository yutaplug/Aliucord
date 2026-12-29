#!/bin/bash
# build.sh <source dir> <out dir> <abi>: builds liblsplant.so like the "release" variant of LSPlant's Gradle build
P="${TOOLS:?folder with ndk/ and cmake/}"
N="$P/ndk/android-ndk-r29-beta2"; C="$P/cmake/bin"
F="-Werror -Wno-gnu-string-literal-operator-template -Wall -Qunused-arguments -fno-rtti -fvisibility=hidden -fvisibility-inlines-hidden -fno-exceptions -fno-stack-protector -fomit-frame-pointer -Wno-builtin-macro-redefined -Wno-unused-value -D__FILE__=__FILE_NAME__ -flto -ffunction-sections -fdata-sections -Wl,--gc-sections -fno-unwind-tables -fno-asynchronous-unwind-tables -Wl,--exclude-libs,ALL"
B="$2/$3"; mkdir -p "$B"
"$C/cmake.exe" -S "$1/lsplant/src/main/jni" -B "$B" -G Ninja -DCMAKE_MAKE_PROGRAM="$C/ninja.exe" -DCMAKE_TOOLCHAIN_FILE="$N/build/cmake/android.toolchain.cmake" -DANDROID_ABI=$3 -DANDROID_PLATFORM=android-21 -DANDROID_STL=c++_shared -DANDROID_SUPPORT_FLEXIBLE_PAGE_SIZES=ON -DCMAKE_BUILD_TYPE=Release "-DCMAKE_CXX_FLAGS=-std=c++2b $F" "-DCMAKE_C_FLAGS=-std=c2x $F" "-DCMAKE_CXX_FLAGS_RELEASE=-Oz -DNDEBUG" "-DCMAKE_C_FLAGS_RELEASE=-Oz -DNDEBUG" -DDEBUG_SYMBOLS_PATH="$B/symbols" > "$B/log.txt" 2>&1 && "$C/ninja.exe" -C "$B" -j3 lsplant >> "$B/log.txt" 2>&1
echo "$3 exit $?"; find "$B" -maxdepth 1 -name "liblsplant.so" | xargs -r ls -l
