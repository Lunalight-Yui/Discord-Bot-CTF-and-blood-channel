// This one for template text-channel :>
const {PermissionFlagsBits} = require('discord.js')
require('dotenv').config()

async function template_textchan(interaction) {
    // getting guild first
    const guild = interaction.guildId || process.env.guildid

    if(!interaction.member.permissions.has(PermissionFlagsBits.ManageChannels)) { throw new Error("You do not have Manage Roles permission to do this!")}
    const botSelf = interaction.guild.members.members

    if (!botSelf.permissions.has(PermissionFlagsBits.ManageChannels)) { throw new Error('i needs the Manage Roles permission to create channels.')}
}