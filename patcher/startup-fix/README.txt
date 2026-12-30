Aliucord's hook libraries with two startup crashes fixed, for the Aliucord patcher

The .so files are made for Aliuhook 1.1.4. They replace the ones in it unless
"Startup crash fix" is turned off.


arm64-v8a.so, armeabi-v7a.so, x86.so and x86_64.so: liblsplant.so (LSPlant)

Source:  https://github.com/Aliucord/LSPlant (with its submodules), commit
         5a5d9302652f24fd1b4f00550fe85df1fe791d73 (6.4-aliucord.4), with patches
         0001 and 0002 here applied in order. Changed on December 29, 2026.
Changes: ports of e63893a and b5156e4 from https://github.com/LSPosed/LSPlant.
         Threads wait until LSPlant's hooks are ready, and are stopped while the
         hooks go in.
Build:   build.sh, with Android's NDK r29 beta 2, CMake and Ninja.

LSPlant is made by the LSPosed developers, and is under the GNU Lesser General
Public License 3.0 (LGPL-3.0.txt), which adds to the GNU General Public License
3.0 (GPL-3.0.txt). The changes here are under the same license.


x86_64-aliuhook.so: libaliuhook.so (Aliuhook, with Dobby in it)

Source:  https://github.com/Aliucord/hook (with its submodule), commit
         1f9855353a322dd6c3df8aac07be46469f2f81dd (1.1.4), unchanged, and
         https://github.com/LSPosed/Dobby, commit
         edb2af1216313cf6c0d6771be2b279c1db573faf (the one in
         io.github.vvb2060.ndk:dobby:1.2), with patch 0003 here applied.
         Changed on December 30, 2026.
Changes: on 64-bit x86, Dobby needs a page of memory near each function it hooks.
         It put one at a fixed place, also when that was in use, and replaced
         part of Discord or of something else there. Now it only takes a free one.
         Other processors don't use this part of Dobby.
Build:   build-aliuhook.sh, with the same tools. Only the changed file of Dobby is
         compiled, the rest is the published library. Without the patch, this
         gives the same code as the libaliuhook.so in Aliuhook 1.1.4.

Aliuhook is made by Juby210 and Vendicated, and is under the Open Software License
3.0 (OSL-3.0.txt). Its elf_img.cpp is by Swift Gan and canyie, changed by Aliucord,
under the Anti 996 License 1.0 (https://github.com/996icu/996.ICU/blob/master/LICENSE),
and it has XZ Embedded in it (https://github.com/tukaani-project/xz-embedded).
Dobby is made by jmpews, with changes by the LSPosed developers,
and is under the Apache License 2.0 (Apache-2.0.txt), and so is patch 0003.
