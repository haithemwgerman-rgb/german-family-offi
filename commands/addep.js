const { SlashCommandBuilder, PermissionFlagsBits, ChannelType } = require('discord.js');
const config = require('../config.json');

module.exports = {
  data: new SlashCommandBuilder()
    .setName('addep')
    .setDescription('يحذف الرومات القديمة وينشئ الجديدة مع الضبط الكامل')
    .setDefaultMemberPermissions(PermissionFlagsBits.Administrator),
  async execute(interaction, client) {
    await interaction.deferReply({ ephemeral: true });
    const guild = interaction.guild;

    try {
      // Delete channels that match names in config (conservative)
      const allNames = Object.values(config.channels).flat();
      for (const name of allNames) {
        const ch = guild.channels.cache.find(c => c.name === name);
        if (ch) await ch.delete('addep recreate').catch(()=>{});
      }

      // Delete roles from config (skip managed)
      const roleNames = Object.keys(config.roles);
      for (const rn of roleNames) {
        const role = guild.roles.cache.find(r => r.name === rn);
        if (role && !role.managed) await role.delete('addep recreate role').catch(()=>{});
      }

      // Recreate roles and keep a map
      const created = {};
      for (const [key, val] of Object.entries(config.roles)) {
        const name = val.name || key;
        const role = await guild.roles.create({ name: name, color: val.color || 0, reason: 'addep create' }).catch(()=>null);
        if (role) created[name] = role;
      }

      // Create categories and channels with permission overwrites
      // Helper to get role or everyone
      const everyone = guild.roles.everyone;
      const getRole = (name) => created[name] || guild.roles.cache.find(r=>r.name===name) || null;

      for (const [section, arr] of Object.entries(config.channels)) {
        const cat = await guild.channels.create({ name: `— ${section} —`, type: ChannelType.GuildCategory }).catch(()=>null);
        for (const chName of arr) {
          const ch = await guild.channels.create({ name: chName, type: ChannelType.GuildText, parent: cat ? cat.id : undefined }).catch(()=>null);
          if (!ch) continue;

          // set default perms: hide from everyone unless verify or public
          if (section === 'verify') {
            await ch.permissionOverwrites.edit(everyone, { ViewChannel: true }).catch(()=>{});
          } else if (section === 'family') {
            // family visible for German Family Member
            const gm = getRole('German Family Member 👪');
            if (gm) await ch.permissionOverwrites.edit(gm, { ViewChannel: true, SendMessages: true }).catch(()=>{});
            await ch.permissionOverwrites.edit(everyone, { ViewChannel: false }).catch(()=>{});
          } else if (section === 'founders') {
            const permNames = config.permissions.founders_view || [];
            for (const rn of permNames) {
              const role = getRole(rn);
              if (role) await ch.permissionOverwrites.edit(role, { ViewChannel: true, SendMessages: true }).catch(()=>{});
            }
            await ch.permissionOverwrites.edit(everyone, { ViewChannel: false }).catch(()=>{});
          } else if (section === 'moderation') {
            const permNames = config.permissions.moderator_view || [];
            for (const rn of permNames) {
              const role = getRole(rn);
              if (role) await ch.permissionOverwrites.edit(role, { ViewChannel: true, SendMessages: true }).catch(()=>{});
            }
            await ch.permissionOverwrites.edit(everyone, { ViewChannel: false }).catch(()=>{});
          } else if (section === 'fun') {
            const gm = getRole('German Family Member 👪');
            if (gm) await ch.permissionOverwrites.edit(gm, { ViewChannel: true, SendMessages: true }).catch(()=>{});
            await ch.permissionOverwrites.edit(everyone, { ViewChannel: false }).catch(()=>{});
          } else if (section === 'vip') {
            const founders = config.permissions.vip_view || [];
            for (const rn of founders) {
              const role = getRole(rn);
              if (role) await ch.permissionOverwrites.edit(role, { ViewChannel: true, SendMessages: true }).catch(()=>{});
            }
            await ch.permissionOverwrites.edit(everyone, { ViewChannel: false }).catch(()=>{});
          } else if (section === 'voice') {
            await ch.permissionOverwrites.edit(everyone, { ViewChannel: false }).catch(()=>{});
          } else {
            // default: hide from everyone
            await ch.permissionOverwrites.edit(everyone, { ViewChannel: false }).catch(()=>{});
          }
        }
      }

      // Assign 'New' to all members
      const newRole = guild.roles.cache.find(r => r.name === (config.roles.New && config.roles.New.name ? config.roles.New.name : 'New'));
      if (newRole) {
        const members = await guild.members.fetch();
        for (const [id, member] of members) {
          if (!member.user.bot) await member.roles.add(newRole).catch(()=>{});
        }
      }

      await interaction.editReply({ content: 'تم إعادة إنشاء الرتب والقنوات وتوزيع role New.', ephemeral: true });
    } catch (e) {
      console.error('addep error', e);
      await interaction.editReply({ content: 'حصل خطأ أثناء تنفيذ addep. تفقد اللوجز.', ephemeral: true });
    }
  }
};
