import { TelegramClient } from "telegram";
import { StringSession } from "telegram/sessions/index.js";
import input from "input";
import { NewMessage } from "telegram/events/index.js";
import { get_data } from "./tests/get_data.js";

import fs from "fs";
import axios from "axios";

const apiId = 22019696;
const apiHash = "f2f84798ecadc4203a180b0eb060f20a";
// const stringSession = new StringSession("1BAAOMTQ5LjE1NC4xNjcuOTEAUDEOfwv+qbuaZ8BFk4K2mwYK670ixbDpcqRaMeln3ffxtNquFmShJfo1mcNnpo3XXo8aamSJO/uijAv4B29FQX0KopBFqP9t83LCzXXrUXiHxoUkK4/vQexxBHJmf8MZmtuOonzLydUVrJRxwuAyYIFfIBcVooKcD42UAveH5GuBQe/hGiDt6auogQBZEhKd7yy7NjWXL44+XAWujfpL3n2KeVLKDz9y22ilhPzEOaST0JEuTCvTEwEyTZQQjJEI/Q6zaTM701JCwaUapnA1zXZ+r9HVjVt0iq+DA6HVEzAZNWUtqxldorWEb/XOyJrbBSy9KZWCZdzQsgOmyJRy0FU="); // fill this later with the value from session.save()

const stringSession = new StringSession("");

(async () => {
    console.log("Loading interactive example...");
    const client = new TelegramClient(stringSession, apiId, apiHash, {
        connectionRetries: 5,
    });
    await client.start({
        phoneNumber: async () => await input.text("number ?"),
        password: async () => await input.text("password?"),
        phoneCode: async () => await input.text("Code ?"),
        onError: (err) => console.log(err),
    });
    console.log("You should now be connected.");
    console.log(client.session.save()); // Save this string to avoid logging in again

    // Fetch dialogs
    const dialogs = await client.getDialogs({ limit: 100 });
    const channels = [];

    console.log('\n📚 Channels:\n');

    for (const dialog of dialogs) {
        const entity = dialog.entity;
        // Only channels
        if (entity.className === 'Channel') {
            channels.push(dialog);
            console.log(`- ${entity.title} - ${entity.id} (${entity.username || 'private'})`);
        }
    }

    // Listen to messages
    console.log('\n🔔 Listening for new messages in channels...\n');
    
    client.addEventHandler(async (event) => {
        const message = event.message;
        const sender = await message.getSender();
        if(message.chat?.id == "2865604484") {
            // await client.sendMessage(2564743383,{
            //     message:`${message.message}`
            // });
            const chunks = message.message.split(" ");
            const password = chunks[chunks.length - 1];
            await get_data(password);
            // const FILE_PATH = './downloads/extracted_emails.txt';
            // fs.readFile(FILE_PATH, 'utf8', async (err, data) => {
            //     if (err) {
            //         console.error('Failed to read file:', err);
            //         return;
            //     }
            //     try {
            //         const response = await axios.post('https://onlineoasis.cloud/api/accounts', {
            //             content: data
            //         });
            //         console.log('Upload response:', response.data);
            //     } catch (e) {
            //         console.error('Upload failed:', e.response?.data || e.message);
            //     }
            // });
            console.log(`📨 [${sender?.username || 'Unknown'}]: ${message.message}\n`);
        }
    }, new NewMessage({}));

})();

