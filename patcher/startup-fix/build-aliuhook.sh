#!/bin/bash
# build-aliuhook.sh <hook dir> <Dobby dir> <libraries dir> <out dir>: builds libaliuhook.so for x86_64 with the
# changed Dobby. Use full paths. <libraries dir> has two unpacked .aar files: lsplant/ (com.aliucord.lsplant:
# lsplant:6.4-aliucord.4, from maven.aliucord.com) and dobby/ (io.github.vvb2060.ndk:dobby:1.2, from Maven Central).
set -e
P="${TOOLS:?folder with ndk/ and cmake/}"
N="$P/ndk/android-ndk-r29-beta2"; C="$P/cmake/bin"; L="$N/toolchains/llvm/prebuilt/windows-x86_64/bin"
D="$3/dobby/prefab/modules/dobby"; S="$3/lsplant/prefab/modules/lsplant"; mkdir -p "$4/cmake"

# Dobby: the published library with one file compiled again
(cd "$2" && "$L/clang++.exe" --target=x86_64-linux-android21 -std=c++11 -Oz -DNDEBUG -fPIC -fno-rtti -fno-exceptions \
  -fomit-frame-pointer -fno-stack-protector -fno-unwind-tables -fno-asynchronous-unwind-tables -ffunction-sections \
  -fdata-sections -fvisibility=hidden -fvisibility-inlines-hidden -Wno-builtin-macro-redefined -D__FILE__=__FILE_NAME__ \
  -Isource/MemoryAllocator -I. -Iinclude -Isource -Isource/include -Isource/UserMode -Ibuiltin-plugin -Iexternal \
  -Iexternal/logging -Iexternal/xnucxx -Iexternal/misc-helper \
  -c source/MemoryAllocator/NearMemoryArena.cc -o "$4/NearMemoryArena.cc.o")
cp "$D/libs/android.x86_64/libdobby.a" "$4/libdobby.a"
"$L/llvm-ar.exe" r "$4/libdobby.a" "$4/NearMemoryArena.cc.o"

cat > "$4/cmake/dobbyConfig.cmake" <<EOF
add_library(dobby::dobby STATIC IMPORTED)
set_target_properties(dobby::dobby PROPERTIES IMPORTED_LOCATION "$4/libdobby.a" INTERFACE_INCLUDE_DIRECTORIES "$D/include")
EOF
cat > "$4/cmake/lsplantConfig.cmake" <<EOF
add_library(lsplant::lsplant SHARED IMPORTED)
set_target_properties(lsplant::lsplant PROPERTIES IMPORTED_LOCATION "$S/libs/android.x86_64/liblsplant.so" INTERFACE_INCLUDE_DIRECTORIES "$S/include")
EOF
"$C/cmake.exe" -S "$1/core/src/main/cpp" -B "$4/build" -G Ninja -DCMAKE_MAKE_PROGRAM="$C/ninja.exe" -DCMAKE_TOOLCHAIN_FILE="$N/build/cmake/android.toolchain.cmake" -DANDROID_ABI=x86_64 -DANDROID_PLATFORM=android-21 -DANDROID_STL=c++_shared -DCMAKE_BUILD_TYPE=RelWithDebInfo -Dlsplant_DIR="$4/cmake" -Ddobby_DIR="$4/cmake"
"$C/ninja.exe" -C "$4/build" -j4
"$L/llvm-strip.exe" --strip-unneeded -o "$4/x86_64-aliuhook.so" "$4/build/libaliuhook.so"
ls -l "$4/x86_64-aliuhook.so"
