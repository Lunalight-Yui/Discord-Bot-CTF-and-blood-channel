const { MessageFlags, PermissionFlagsBits } = require('discord.js')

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

async function checking_perm_self(interaction) {
    if (!interaction.guild) {
        await interaction.reply({ content: 'This command can only be used in a server.', flags: MessageFlags.Ephemeral })
        return false
    }

    const botself = interaction.guild.members.me ?? await interaction.guild.members.fetchMe()

    // checking if the bot itself HAS admin, it should be removed first!
    if (botself.permissions.has(PermissionFlagsBits.Administrator)) {
        await interaction.reply({ content: 'You MUST remove Administrator permission from me!!! >:3', flags: MessageFlags.Ephemeral })
        return false
    }

    // Will check permissions that the bot has first, if not -> show what's missing
    const missing_perm = Object.entries(permission_bot_require)
        .filter(([, permission]) => !botself.permissions.has(permission))
        .map(([name]) => name)

    if (missing_perm.length > 0) {
        await interaction.reply({ content: `You did not set ${missing_perm.join(', ')} on me :(`, flags: MessageFlags.Ephemeral })
        return false
    }

    return true
}

module.exports = { checking_perm_self }