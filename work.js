import fs from "fs";
import axios from 'axios';

const FILE_PATH = './downloads/extracted_emails.txt';

fs.readFile(FILE_PATH, 'utf8', async (err, data) => {
    if (err) {
        console.error('Failed to read file:', err);
        return;
    }
    try {
        const response = await axios.post('http://127.0.0.1:8000/api/accounts', {
            content: data
        });
        console.log('Upload response:', response.data);
    } catch (e) {
        console.error('Upload failed:', e);
    }
});
