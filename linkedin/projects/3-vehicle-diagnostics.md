# Read-only car diagnostics: OBD-II tablet app, firmware and custom board

- Skills: Kotlin, Embedded Rust, KiCad, CAN bus, PostgreSQL
- Associated with: none
- Link: (portfolio page, after the rebuild goes live)

## Description

A diagnostics rig for my own vehicles that may only read: it must never write to the car.
• Tablet app and daemon: they log live data, trouble codes and monitor results over OBD-II. The daemon's request list is a closed type limited to the read-only SAE J1979 services.
• Firmware: embedded Rust on an ESP32-C6 that logs both CAN buses and streams timestamped frames to the tablet. It is listen-only by construction, enforced four separate ways, including no hardware path from the transmit line to the bus.
• Board: a two-layer board generated from code (KiCad), with a switching 5 V supply protected for automotive transients and CAN transceivers with ESD protection. 3D-printed cases are also generated from code (build123d). Board designed; fabrication is the next step.
• Analysis: history-based analysis in PostgreSQL, for example fuel-trim bank differences and readiness monitors over time.
