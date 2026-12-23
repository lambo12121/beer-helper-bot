import 'dotenv/config';
import fs from 'fs';
import 'csv-parse/sync';
import 'csv-stringify/sync';
import { createRequire } from 'module';
import { EOL } from "node:os";

export async function DiscordRequest(endpoint, options) {
  // append endpoint to root API URL
  const url = 'https://discord.com/api/v10/' + endpoint;
  // Stringify payloads
  if (options.body) options.body = JSON.stringify(options.body);
  // Use fetch to make requests
  const res = await fetch(url, {
    headers: {
      Authorization: `Bot ${process.env.DISCORD_TOKEN}`,
      'Content-Type': 'application/json; charset=UTF-8',
      'User-Agent': 'DiscordBot (https://github.com/discord/discord-example-app, 1.0.0)',
    },
    ...options
  });
  // throw API errors
  if (!res.ok) {
    const data = await res.json();
    console.log(res.status);
    throw new Error(JSON.stringify(data));
  }
  // return original response
  return res;
}

export async function InstallGlobalCommands(appId, commands) {
  // API endpoint to overwrite global commands
  const endpoint = `applications/${appId}/commands`;

  try {
    // This is calling the bulk overwrite endpoint: https://discord.com/developers/docs/interactions/application-commands#bulk-overwrite-global-application-commands
    await DiscordRequest(endpoint, { method: 'PUT', body: commands });
  } catch (err) {
    console.error(err);
  }
}

// Simple method that returns a random emoji from list
export function getRandomEmoji() {
  const emojiList = ['😭','😄','😌','🤓','😎','😤','🤖','😶‍🌫️','🌏','📸','💿','👋','🌊','✨'];
  return emojiList[Math.floor(Math.random() * emojiList.length)];
}

export function capitalize(str) {
  return str.charAt(0).toUpperCase() + str.slice(1);
}

export function updateCounter(user, int) {
    const require = createRequire(import.meta.url);

    const { parse } = require('csv-parse/sync');
    const { stringify } = require('csv-stringify/sync');

    const filePath = 'counter.csv';
    const content = fs.readFileSync(filePath, 'utf8');
//    console.log(content);
    // 1. Parse CSV into an array of objects
    const records = parse(content, { columns: true, skip_empty_lines: true });

    // 2. Increment a specific column (e.g., 'count')
    let i = 0;
    let totalBeers = 0
    for (const row of records) {
      if (row.Drinker === user) { // Optional condition to target a specific row
        i++;
        row.Beers = Number(row.Beers) + Number(int);
        totalBeers = row.Beers;
      }
    }

    // 3. Convert back to CSV string and write to file
    const output = stringify(records, { header: true });
    fs.writeFileSync(filePath, output, 'utf8');

    if (i === 0) {
    const updateStr = `${user},${int}${EOL}`;
    totalBeers = `${int}`;
        fs.appendFile(filePath, updateStr, (err) => {
        if (err){
            console.log(err);
        }else{
        console.log("New user successfully added");}
        });
    }

    return totalBeers;
}

export function printTable(){
    const webhookUrl= "https://discord.com/api/webhooks/1578643414021570762/Vtd2nM8u_iK457TKQ4y2YKBdOdHa2G2aacq_bWQ2-yUPtRAWhsalkGf42v4ZzOk06TtU"; //live server
//    const webhookUrl= "https://discord.com/api/webhooks/1577908006736109578/K_U1Eo1Wfh4sUeic6BOJY8x5qa0ZSmYMGLzSAzX4usLH-9zO9KZCSvGSd5Pk-LaDEMGd"; //test server
    const content = fs.readFileSync('counter.csv', 'utf8');
    const require = createRequire(import.meta.url);
    const { parse } = require('csv-parse/sync');
    const records = parse(content, { columns: true, skip_empty_lines: true });

    let table = "Drinker".padEnd(20)+"\t| Beers\n_____________________\n";

    for (const row of records) {
        table += row.Drinker.padEnd(15)+'\t| '+row.Beers+'\n';
        }
    table += "\nTotal Beers Drank: "+sumBeers();
    fetch(webhookUrl, {
      method: "POST",
      headers: {
        "Content-Type": "application/json",
      },
      body: JSON.stringify({
        content: `${table}`,
      }),
    })
      .then((res) => {
        if (res.ok) console.log("Message sent!");
      })
      .catch((err) => console.error(err));
    return content;
}

export function sumBeers(){
    const content = fs.readFileSync('counter.csv', 'utf8');
    const require = createRequire(import.meta.url);
    const { parse } = require('csv-parse/sync');
    const { stringify } = require('csv-stringify/sync');
//    const webhookUrl= "https://discord.com/api/webhooks/1578643414021570762/Vtd2nM8u_iK457TKQ4y2YKBdOdHa2G2aacq_bWQ2-yUPtRAWhsalkGf42v4ZzOk06TtU"; //live server
//    const webhookUrl= "https://discord.com/api/webhooks/1577908006736109578/K_U1Eo1Wfh4sUeic6BOJY8x5qa0ZSmYMGLzSAzX4usLH-9zO9KZCSvGSd5Pk-LaDEMGd"; //test server
    const records = parse(content, { columns: true, skip_empty_lines: true });

    let sumBeers = 0
    for (const row of records) {
      sumBeers += Number(row.Beers)
    }

//    fetch(webhookUrl, {
//      method: "POST",
//      headers: {
//        "Content-Type": "application/json",
//      },
//      body: JSON.stringify({
//        content: `Total Beers Drank: ${sumBeers}`,
//      }),
//    })
//      .then((res) => {
//        if (res.ok) console.log("Message sent!");
//      })
//      .catch((err) => console.error(err));

    return sumBeers
}

function sleep(ms) {
         return new Promise((resolve) => setTimeout(resolve, ms));
       }

export async function wait(){
    await sleep(5000);
}