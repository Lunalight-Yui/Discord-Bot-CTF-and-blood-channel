# Discord Bot CTF
> Create by lylera_ / luna_yui. Date: 24 november 2026

This repository for Discord Bot CTF setup to make easier for your day to make discord channel. So it still developing but will try to finish as soon as possible. So this project only contains:

- Ticketing maker channel
- Transcript channel -> support if there is image with text on it
- Blood channel announcing
- Tracker of ctfd platform for blood channel announcing based ctfd platform
- react role for giving role of what you want to setup :>
- Testing -> checking if discord bot on or off.

Nextlist:

- Administrator
  - Create channel automatic: require admin role
  - This one will combine of number 3 -> based category and public too
  - Create role automatic: require admin role
  - create category automatic: require admin role
  - Automatic making ticket
  - Maybe some moderation...

- Public
  - Maybe just some game if bored
  - ...

Still consider but if there is advice, please contact me. I will take that advice

## How to use

Here if you want to use:

- `mv .env.example .env`
- Open https://discord.com/developers/applications -> new application
- input your name application
- Click checklist box on `By clicking Create, you agree to the Discord`. You can read https://support-dev.discord.com/hc/en-us/articles/8562894815383-Discord-Developer-Terms-of-Service and https://support-dev.discord.com/hc/en-us/articles/8563934450327-Discord-Developer-Policy before you make furthermore to understand
- After you create the app -> copy `application id` to .env section `client_id` -> this will regist your bot to api discord for an account. This will be use too if you make permissions calculator!
- Go to `https://discord.com/developers/applications/<your_app_id_bot>/bot` -> section token -> `reset token` -> will generate your new token. Copy it and put on `.env` section `something`. This will regist your bot account to login on discord. 
- change `something` to another else tho (because this is your discord bot heart for login. If you not change it, welp... it is okay tho as long not make payload that leak to your token discord)