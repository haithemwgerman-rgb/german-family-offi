# German Family Bot - Ready ZIP

This archive contains a ready-to-deploy Discord bot (CommonJS) that:
- Creates roles and channels
- Adds permission overwrites per section
- Assigns `New` role to members when /addep runs
- Provides /setup and /verify commands

**Before deploy:**
1. DO NOT commit .env to GitHub. Use Render environment variables instead.
2. Fill `DISCORD_TOKEN`, `CLIENT_ID`, `GUILD_ID` in Render (or a local .env for testing).
3. Deploy on Render with Build: `npm install` and Start: `node index.js`.

**Important:** If your bot token was exposed, regenerate it in the Discord Developer Portal and update Render.
