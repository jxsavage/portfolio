# Social app prototype for an investor pitch

- Skills: Flutter, C#, Azure, PostgreSQL, SQLite
- Associated with: Technical Consultant (Freelance)

## Description

A working prototype a client used to pitch investors. People sort their contacts into circles by how close they are, and the app helps them keep up long-standing relationships.
• Role: I built the full stack and wrote the core mobile code. Others contributed to the mobile UI.
• Mobile: Flutter, with a local SQLite database behind an offline cache, plus media upload to Azure Blob Storage.
• Feed: ranks recent activity by how close each circle is, so close relationships come first.
• Reminders to reach out: scheduled on the C# back end with Quartz.NET. Notifications were spread across randomly assigned batches to smooth the load, then sent through Firebase.
• Friends: suggestions from connections of connections, and trigram search over people in PostgreSQL.
• Rest of the stack: single sign-on, and a C# API on Azure App Service backed by PostgreSQL.
