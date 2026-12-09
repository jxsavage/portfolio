# Rustvale: a multiplayer voxel game engine in Rust

- Skills: Rust, Bevy, WGSL, Distributed Systems
- Associated with: none
- Link: https://jxsavage.github.io/portfolio/rustvale/

## Description

A co-op farming and automation game with its own engine work, built on Bevy. About 350k lines of Rust.
• Deterministic lockstep multiplayer with cross-play: every peer runs the same simulation from the same inputs. To keep peers identical, no floating-point math enters game state: it's all fixed point, and a scan of the compiled machine code proves the simulation crates contain no float instructions.
• Desync detection by trace: pinned hashes of the simulation and of world generation catch any unintended rule change in CI.
• Half-meter voxel terrain: diggable ground that holds its look all the way down, with procedural world generation for biomes, cliffs, water and ore. Meshing is pushed onto the GPU, with cached meshes.
• Architecture: every decision lives in engine-free crates as pure data in and data out. The Bevy client is a thin shell, and a fence test keeps the rendering engine out of the core.
• Testing: property and invariant tests, mutation testing at module boundaries, long random-play runs, and a timed performance ledger on a dedicated machine.
