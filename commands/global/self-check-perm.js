const { SlashCommandBuilder, PermissionFlagsBits, MessageFlags } = require('discord.js')
require('dotenv').config()

const permission_bot_require = {
    ManageChannels: PermissionFlagsBits.ManageChannels,
    ManageRoles: PermissionFlagsBits.ManageRoles,
    ReadMessageHistory: PermissionFlagsBits.ReadMessageHistory,
    AttachFiles: PermissionFlagsBits.AttachFiles,
    EmbedLinks: PermissionFlagsBits.EmbedLinks,
    CreatePublicThreads: PermissionFlagsBits.CreatePublicThreads,
    CreatePrivateThreads: PermissionFlagsBits.CreatePrivateThreads,
    SendMessages: PermissionFlagsBits.SendMessages,
    SendPolls: PermissionFlagsBits.SendPolls,
    ViewChannel: PermissionFlagsBits.ViewChannel,
}

module.exports = {
    guilds: process.env.guildid ? [process.env.guildid] : [],
    data: new SlashCommandBuilder()
        .setName('self_check')
        .setDescription('Checking permission for bot discord itself')
        .setDefaultMemberPermissions(PermissionFlagsBits.ManageChannels)
        .setContexts(0),

    async execute(interaction) {
        if (!interaction.guild) {
            return interaction.reply({ content: 'This command can only be used in a server.', flags: MessageFlags.Ephemeral })
        }
        if (!interaction.member.permissions.has(PermissionFlagsBits.ManageChannels)) {
            return interaction.reply({ content: 'You do not have this permission!', flags: MessageFlags.Ephemeral })
        }

        const botSelf = interaction.guild.members.me ?? await interaction.guild.members.fetchMe()
        if (botSelf.permissions.has(PermissionFlagsBits.Administrator)) {
            return interaction.reply({ content: 'I should not HAVE Administrator permission for this, so please remove it!', flags: MessageFlags.Ephemeral })
        }

        const missingPerms = Object.entries(permission_bot_require)
            .filter(([, perm]) => !botSelf.permissions.has(perm))
            .map(([name]) => name)

        if (missingPerms.length > 0) {
            return interaction.reply({
                content: `I am missing these permissions: ${missingPerms.join(', ')}`,
                flags: MessageFlags.Ephemeral,
            })
        }

        return interaction.reply({ content: 'All good, you can do /setup now', flags: MessageFlags.Ephemeral })
    },
}