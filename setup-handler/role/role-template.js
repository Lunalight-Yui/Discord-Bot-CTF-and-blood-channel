const { PermissionFlagsBits } = require('discord.js')
const { role_req } = require('./role-req')
require('dotenv').config()

async function template_role(interaction) {
    const guild = interaction.guild
    if (!guild) throw new Error('Role setup can only run in a server.')
    if (!interaction.memberPermissions?.has(PermissionFlagsBits.ManageRoles)) {
        throw new Error('You need the Manage Roles permission to create roles.')
    }

    const botMember = guild.members.me ?? await guild.members.fetchMe()
    if (!botMember.permissions.has(PermissionFlagsBits.ManageRoles)) {
        throw new Error('The bot needs the Manage Roles permission to create roles.')
    }

    const createdRoles = {}

    for (const template of role_req()) {
        const existing = guild.roles.cache.find(r => r.name === template.name)
        const role = existing ?? await guild.roles.create({
            name: template.name,
            permissions: template.permissions,
            mentionable: template.mentionable ?? false,
            reason: `CTF setup requested by ${interaction.user.tag}`,
        })
        createdRoles[template.key] = role
    }

    return createdRoles
}

module.exports = { template_role }