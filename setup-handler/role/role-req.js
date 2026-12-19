const { PermissionFlagsBits } = require('discord.js')

function role_req() {
    return [
        {
            key: 'organizer',
            name: 'CTF Organizer',
            permissions: [
                PermissionFlagsBits.ManageChannels,
                PermissionFlagsBits.ManageMessages,
                PermissionFlagsBits.ManageRoles,
                PermissionFlagsBits.SendMessages,
                PermissionFlagsBits.ViewChannel,
            ],
            mentionable: true,
        },
        {
            key: 'problem_setter',
            name: 'Problem Setter',
            permissions: [PermissionFlagsBits.ViewChannel],
            mentionable: true,
        },
        {
            key: 'finalist',
            name: 'Finalist',
            permissions: [PermissionFlagsBits.ViewChannel],
            mentionable: true,
        },
        {
            key: 'member',
            name: 'Member',
            permissions: [PermissionFlagsBits.ViewChannel],
            mentionable: true,
        },
    ]
}

module.exports = { role_req }