# Climate-aware seed planner for Shopify

- Skills: React, C#, Shopify
- Associated with: Technical Consultant (Freelance)

## Description

A planting guide inside the store: enter a ZIP code, get your growing zone, and see seeds that suit your climate.
• Delivery: we chose an embedded widget over a public Shopify app. A React widget served from our own web server was embedded in two Shopify stores. A public app meant Shopify's review process and arguing the business case to Shopify, which didn't fit a tool shared by two stores.
• ZIP code to zone: the ZIP code becomes a latitude and longitude. The nearest weather station is looked up from NOAA station data with zone ratings attached, and that station's zone becomes the user's growing zone.
• No database: the station and zone data changes only every few years, so it was computed ahead of time, shipped with the C# back end and loaded into memory at startup.
• Seed matching: each seed product carries custom Shopify metadata listing the zones it grows in, and the widget suggests the seeds that match.
