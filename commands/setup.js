const { SlashCommandBuilder, PermissionFlagsBits } = require('discord.js');
const config = require('../config.json');

module.exports = {
  data: new SlashCommandBuilder().setName('setup').setDescription('انشاء الرتب الاساسية').setDefaultMemberPermissions(PermissionFlagsBits.Administrator),
  async execute(interaction) {
    await interaction.deferReply({ ephemeral: true });
    const guild = interaction.guild;
    try {
      for (const [k, v] of Object.entries(config.roles)) {
        const name = v.name || k;
        if (!guild.roles.cache.find(r=>r.name===name)) {
          await guild.roles.create({ name: name, color: v.color || 0, reason: 'setup create role' }).catch(()=>{});
        }
      }
      await interaction.editReply({ content: 'تم إنشاء الرتب الأساسية.', ephemeral: true });
    } catch(e) {
      console.error('setup error', e);
      await interaction.editReply({ content: 'فشل إنشاء الرتب. شوف اللوجس.', ephemeral: true });
    }
  }
};
