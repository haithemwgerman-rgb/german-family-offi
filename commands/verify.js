const { SlashCommandBuilder } = require('discord.js');

module.exports = {
  data: new SlashCommandBuilder().setName('verify').setDescription('تفعيل العضوية'),
  async execute(interaction) {
    const member = interaction.member;
    const guild = interaction.guild;
    const newRole = guild.roles.cache.find(r => r.name === 'New');
    const gm = guild.roles.cache.find(r => r.name === 'German Family Member 👪');
    if (!gm) return interaction.reply({ content: 'لم يتم العثور على رتبة German Family Member 👪. شغّل /setup أو /addep أولاً.', ephemeral: true });
    if (newRole && member.roles.cache.has(newRole.id)) await member.roles.remove(newRole).catch(()=>{});
    await member.roles.add(gm).catch(()=>{});
    await interaction.reply({ content: 'تم تفعيلك: صار معك رتبة German Family Member 👪', ephemeral: true });
  }
};
