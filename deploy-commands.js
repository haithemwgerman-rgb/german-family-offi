require('dotenv').config();
const { REST } = require('@discordjs/rest');
const { Routes } = require('discord-api-types/v10');
const fs = require('fs');
const path = require('path');

const commands = [];
const commandsPath = path.join(__dirname, 'commands');
if (fs.existsSync(commandsPath)) {
  const files = fs.readdirSync(commandsPath).filter(f=>f.endsWith('.js'));
  for (const f of files) {
    const c = require(`./commands/${f}`);
    commands.push(c.data.toJSON());
  }
}

const rest = new REST({ version: '10' }).setToken(process.env.DISCORD_TOKEN);

(async ()=>{
  try {
    if (!process.env.CLIENT_ID || !process.env.GUILD_ID) {
      console.log('CLIENT_ID or GUILD_ID not set in env, skipping guild register.');
      return;
    }
    await rest.put(Routes.applicationGuildCommands(process.env.CLIENT_ID, process.env.GUILD_ID), { body: commands });
    console.log('Commands registered.');
  } catch(e) { console.error(e); }
})();
