import 'dotenv/config';
import express from 'express';
import {
  ButtonStyleTypes,
  InteractionResponseFlags,
  InteractionResponseType,
  InteractionType,
  MessageComponentTypes,
  verifyKeyMiddleware,
} from 'discord-interactions';
import { getRandomEmoji, DiscordRequest , updateCounter, printTable, sumBeers, wait} from './utils.js';
import { getShuffledOptions, getResult } from './game.js';
import client from 'discord.js';

// Create an express app
const app = express();
// Get port, or default to 3000
const PORT = process.env.PORT || 3000;
// To keep track of our active games
const activeGames = {};

/**
 * Interactions endpoint URL where Discord will send HTTP requests
 * Parse request body and verifies incoming requests using discord-interactions package
 */
app.post('/interactions', verifyKeyMiddleware(process.env.PUBLIC_KEY), async function (req, res) {
  // Interaction id, type and data
  const { id, type, data } = req.body;

  /**
   * Handle verification requests
   */
  if (type === InteractionType.PING) {
    return res.send({ type: InteractionResponseType.PONG });
  }

  /**
   * Handle slash command requests
   * See https://discord.com/developers/docs/interactions/application-commands#slash-commands
   */
  if (type === InteractionType.APPLICATION_COMMAND) {
    const { name } = data;

    // "test" command
    if (name === 'test') {
      // Send a message into the channel where command was triggered from
      return res.send({
        type: InteractionResponseType.CHANNEL_MESSAGE_WITH_SOURCE,
        data: {
          flags: InteractionResponseFlags.IS_COMPONENTS_V2,
          components: [
            {
              type: MessageComponentTypes.TEXT_DISPLAY,
              // Fetches a random emoji to send from a helper function
              content: `hello world ${getRandomEmoji()}`
            }
          ]
        },
      });
    }

    //"beer" command
    if (name === 'beer'){
        const userId = req.body.member.user.global_name;
        console.log(`${userId}`);
        const counter = req.body.data.options[0].value;
        console.log(`counter: ${counter}`);
//        console.log(res);

        const totalBeers = updateCounter(`${userId}`,`${counter}`);

//        const userMessage = options.getString('message');

//        console.log('${userMessage}');
//        const counterMessage = printCounter;
         printTable();
         wait();
         sumBeers();
//        const csvChannel = getChannel('1577890121947283507');

//        req.guild.channels.cache.fetch('1577890121947283507').send(counterMessage);
//        await channel.send(`${counterMessage}`);
        return res.send({
            type: InteractionResponseType.CHANNEL_MESSAGE_WITH_SOURCE,
            data: {
                flags: InteractionResponseFlags.IS_COMPONENTS_V2,
                components: [
                {
                  type: MessageComponentTypes.TEXT_DISPLAY,
                  // Fetches a random emoji to send from a helper function
                  content: `added ${counter} beers for ${userId} for a total of ${totalBeers} beers!`
                }
              ]
            },
        });
    }


    console.error(`unknown command: ${name}`);
    return res.status(400).json({ error: 'unknown command' });
  }

  console.error('unknown interaction type', type);
  return res.status(400).json({ error: 'unknown interaction type' });
});

app.listen(PORT, () => {
  console.log('Listening on port', PORT);
});
