const { Client, Collection, GatewayIntentBits, Partials } = require('discord.js')
require('dotenv').config()
const Token = process.env.something //change this one :>
const handler = require('./utils/handler')
const deploy = require('./utils/deploy')
const loadCommands = require('./utils/loadcom')

if (!Token) {
    console.error('[main] Bot token is missing! Set "something" in your .env file.')
    process.exit(1)
}

const client = new Client({
    intents: [
        GatewayIntentBits.Guilds, GatewayIntentBits.GuildMessages,
        GatewayIntentBits.GuildMembers, GatewayIntentBits.GuildMessageReactions,
        GatewayIntentBits.MessageContent, GatewayIntentBits.DirectMessages,
    ],
    partials: [
        Partials.Channel, Partials.Message, Partials.Reaction,
    ],
})
client.commands = new Collection()
loadCommands(client)
deploy(client).catch(err => console.error('[deploy] unexpected error:', err))
handler(client)
client.login(Token)
