# JR West Style LED PIDS — v1.0.0-rc1

An unofficial Kyoto-inspired LED passenger information display for JCM. Not affiliated with or endorsed by JR West, Mojang, or the mod authors.

## Installation
1. Use Minecraft 1.20.1, Fabric, MTR 4.0.4 and the corresponding JCM 2.2.0 build.
2. Place this ZIP in resourcepacks, enable it and disable older JRWest packs.
3. Enable Use Custom MTR Font if available. Select JR West Style LED PIDS v1.0.0-rc1 on a four-row PIDS.
4. Reload resources when assets change. For script-only debugging, use JCM's script reload with debug mode enabled.

## Features and configuration
Bilingual display (6/4 seconds), UTC+8 departure times, platform numbers, delays, precomposed service-type textures, character-window scrolling, custom messages and hidden rows. Use `Local name|English` for bilingual data. Settings are at the top of assets/jrwest/scripts/kyoto_panel.js. LINE_CODE, LINE_JP, LINE_EN, DIRECTION_JP and DIRECTION_EN allow manual header overrides. The automatic header uses the first arrival's destination, not a combined list. Long scrolling text may be interrupted by language switching.

## Compatibility
Development and user test environment: Minecraft 1.20.1, Fabric, MTR 4.0.4, JCM 2.2.0, Modern UI 3.12.0.1. The v0.8.0 baseline was reported working by the user; this release candidate requires in-game verification. Other mod combinations and operation without Modern UI are unverified. The roughly 195 MiB RGBA texture estimate is not measured runtime RAM or VRAM.

## Before publishing
Internal release candidate. Add the author's pack.png, verify exact upstream font versions and notices, and have the rights holder select a license for original code and textures. See THIRD_PARTY_LICENSES/NOTICE.md. Do not treat this candidate as cleared for public redistribution. Upload promotional screenshots separately.
