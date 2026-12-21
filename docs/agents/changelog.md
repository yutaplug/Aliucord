# The Changelog section

`# Changelog` lists Aliucord's own releases, not the plugins'. When the user asks to update it:

- Take the changes from the commits on Aliucord's `main` (https://github.com/Aliucord/Aliucord/commits/main) since the last version listed, read with `git` from a clone in the scratchpad. Read each commit's diff, not just its title, to know what it changes for users.
- Add only what regular users notice (fixes, features, backports). Leave out internal work: refactors, build and CI, smali patches, dependency, injector and patches bumps, and plugin API additions. Write each line short and in plain words, as what changes for the user, not as the commit title.
- The version is the `version` in `Aliucord/build.gradle.kts`, and a change belongs to the first bump after it. If there are user-facing commits after the last bump, ask the user where to put them instead of making up a version.
- Headings are `### <version> - <Month D, YYYY>`, newest at the top, and the newest one is `### <version> (CURRENT VERSION) - <Month D, YYYY>`; take "(CURRENT VERSION)" off the previous one. The date is the UTC day of the commit that bumped the version (e.g. `### 2.12.0 (CURRENT VERSION) - December 15, 2026`). Keep this exact format: Fixes' updater reads the section (`updater/CoreBuilds.kt` in `yutaplugins`) and shows every version with its date.
