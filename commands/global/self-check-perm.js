const { SlashCommandBuilder, PermissionFlagsBits, MessageFlags } = require('discord.js')
require('dotenv').config()

const permission_bot_require = {
    ManageChannels: PermissionFlagsBits.ManageChannels,
    ManageRoles: PermissionFlagsBits.ManageRoles,
    ReadMessageHistory: PermissionFlagsBits.ReadMessageHistory,
    AttachFiles: PermissionFlagsBits.AttachFiles,
    CreatePublicThreads: PermissionFlagsBits.CreatePublicThreads,
    CreatePrivateThreads: PermissionFlagsBits.CreatePrivateThreads,
    SendMessages: PermissionFlagsBits.SendMessages,
    SendPolls: PermissionFlagsBits.SendPolls,
    ViewChannel: PermissionFlagsBits.ViewChannel
}

module.exports = {
    guilds: [process.env.guildid],
    data: new SlashCommandBuilder()
        .setName('self_check')
        .setDescription('Checking permission for bot discord itself')
        .setDefaultMemberPermissions(PermissionFlagsBits.ManageChannels),

    async execute(interaction) {
        if(!interaction.member.permissions.has(PermissionFlagsBits.ManageChannels)) {
            return interaction.reply({ content : 'You do not have this permission!', flags : MessageFlags.Ephemeral})
        } else if(interaction.guild.members.me.permissions.has(PermissionFlagsBits.Administrator)) {
            return interaction.reply({ content : 'I should not HAVE Administrator permission for this, so please remove it!', flags : MessageFlags.Ephemeral})            
        } else if(!interaction.guild.members.me.permissions.has(permission_bot_require)) {
            return interaction.reply({ content : "I don't have have any these permissions", flags : MessageFlags.Ephemeral})
        } else {
            return interaction.reply('All good, you can do /setup now')
        }

    }
}