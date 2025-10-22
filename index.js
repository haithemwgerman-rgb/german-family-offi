require('dotenv').config();
const { Client, GatewayIntentBits, Partials } = require('discord.js');
const fs = require('fs');
const path = require('path');

const client = new Client({
  intents: [
    GatewayIntentBits.Guilds,
    GatewayIntentBits.GuildMembers,
    GatewayIntentBits.GuildMessages,
    GatewayIntentBits.MessageContent
  ],
  partials: [Partials.Channel]
});

client.commands = new Map();
const commandsPath = path.join(__dirname, 'commands');
if (fs.existsSync(commandsPath)) {
  const commandFiles = fs.readdirSync(commandsPath).filter(f => f.endsWith('.js'));
  for (const file of commandFiles) {
    const cmd = require(`./commands/${file}`);
    client.commands.set(cmd.data.name, cmd);
  }
}

client.once('ready', () => {
  console.log(`Logged in as ${client.user.tag}!`);
});

client.on('interactionCreate', async interaction => {
  if (!interaction.isChatInputCommand()) return;
  const cmd = client.commands.get(interaction.commandName);
  if (!cmd) return;
  try {
    await cmd.execute(interaction, client);
  } catch (err) {
    console.error('Command error', err);
    if (!interaction.replied) await interaction.reply({ content: 'حدث خطأ داخل الأمر', ephemeral: true });
  }
});

client.on('guildMemberAdd', async member => {
  try {
    const newRole = member.guild.roles.cache.find(r => r.name === 'New') || await member.guild.roles.create({ name: 'New', reason: 'auto create New role' });
    await member.roles.add(newRole).catch(()=>{});
    const ch = member.guild.channels.cache.find(c => c.name === 'تفعيل-العضوية' && c.type === 0);
    if (ch) ch.send(`أهلاً ${member.user}, رجاءً فعل نفسك عبر /verify`);
  } catch(e) {
    console.error('guildMemberAdd error', e);
  }
});

client.login(process.env.DISCORD_TOKEN);
