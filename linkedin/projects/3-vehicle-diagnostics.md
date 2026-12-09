# Car diagnostics app: an Android tablet that reads a car live

- Skills: Kotlin, Jetpack Compose, Rust, SQLite, OBD-II, embedded Rust, KiCad
- Associated with: none
- Link: https://jxsavage.github.io/portfolio/vehicle/

## Description

An Android tablet app that lives in the car and reads its engine computer live through an OBD-II adapter, so I can diagnose my own cars and watch a fault develop drive by drive.
• What it reads: live values (engine speed, coolant, fuel trims, airflow), stored, pending and permanent trouble codes with their freeze frames every minute, readiness, and the engine computer's own self-test results, every five minutes on the newer car. Both of my cars' protocols: CAN on a 2018, K-line on a 2004.
• What it shows: a glanceable drive screen, codes and self-tests explained in plain words, a self-test's value drive by drive against its limit, each drive and shop visit with what changed in it, and an alert when a new code appears.
• In use: on a 2004 SUV whose emissions fault four shops had not fixed, its fuel-trim readings showed one side of the engine running lean at idle, pointing to a vacuum or exhaust leak, and gave the next shop a specific list to test.
• Under it: a Rust service on the tablet owns the adapter, stores every exchange in SQLite and serves the Kotlin app over a socket with a written spec. It can only read from the car, held in its request list, so no script or agent can change anything in the car by mistake.
• Hardware in development: a custom CAN board (embedded Rust on an ESP32-C6, a two-layer board generated from code in KiCad, a 3D-printed case generated in build123d) to log the car's raw bus traffic. Designed; fabrication is the next step.
