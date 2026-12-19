const { MessageFlags, PermissionFlagsBits } = require('discord.js')

function checking_perm_self(interaction ) {

    //Permission require...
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

    const botself = interaction.guild.members.me

    //checking if the bot itself HAS admin, it should be remove first!
    if(botself.permissions.has(PermissionFlagsBits.Administrator)) {
        return interaction.reply('You MUST remove this role from me!!! >:3')
    } else {
        //Will check permission that they have first, if is not -> set the perm first what's left
        const missing_perm = Object.entries(permission_bot_require)
            .filter(([, permission]) => !botself.permissions.has(permission))
            .map(([name]) => name)

        if(missing_perm.length > 0) {
            return interaction.reply({ content: `You did not set set ${missing_perm.join(', ')} on me :(`, flags : MessageFlags.Ephemeral})
        }
    }
}

module.exports = { checking_perm_self }