LSPlant with its startup crash fixed, for the Aliucord patcher

The .so files are liblsplant.so for each processor, made for Aliuhook 1.1.4.
They replace the ones in it unless "Startup crash fix" is turned off.

Source:  https://github.com/Aliucord/LSPlant (with its submodules), commit
         5a5d9302652f24fd1b4f00550fe85df1fe791d73 (6.4-aliucord.4), with the two
         .patch files here applied in order. Changed on December 29, 2026.
Changes: ports of e63893a and b5156e4 from https://github.com/LSPosed/LSPlant.
         Threads wait until LSPlant's hooks are ready, and are stopped while the
         hooks go in.
Build:   build.sh, with Android's NDK r29 beta 2, CMake and Ninja.

LSPlant is made by the LSPosed developers, and is under the GNU Lesser General
Public License 3.0 (LGPL-3.0.txt), which adds to the GNU General Public License
3.0 (GPL-3.0.txt). The changes here are under the same license.
