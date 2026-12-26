// This one for template text-channel :>
const { PermissionFlagsBits } = require('discord.js')
require('dotenv').config()

async function template_textchan(interaction) {
    const guild = interaction.guild
    if (!guild) throw new Error('Channel setup can only run in a server.')

    if (!interaction.memberPermissions?.has(PermissionFlagsBits.ManageChannels)) {
        throw new Error('You do not have Manage Channels permission to do this!')
    }
    const botSelf = guild.members.me ?? await guild.members.fetchMe()

    if (!botSelf.permissions.has(PermissionFlagsBits.ManageChannels)) {
        throw new Error('I need the Manage Channels permission to create channels.')
    }
}

module.exports = { template_textchan }