import {
    getIdp,
    goAuth,
    login,
    getToken,
    sendEmail
} from "./utils/helpers.js";

import axios from 'axios';
import { v4 as uuidv4 } from 'uuid';

import { wrapper } from 'axios-cookiejar-support';
import { CookieJar } from 'tough-cookie';

const EMAIL = 'BradleyMark9862@outlook.com';
const PASS = 'dkedkn7102';

const sendEmailToUser = async (email, pass) => {

    const jar = new CookieJar();
    const client = wrapper(axios.create({ jar }));

    const coid = uuidv4();

    try {

        const idpResponse = await getIdp(client, email, coid);

        if (idpResponse.includes("MSAccount")) {

            const { url, ppft, ad } = await goAuth(client, email, coid);

            const { cookies, code, clientInfo } = await login(jar, client, email, pass, coid, url, ppft, ad);
        
            console.log(`Code : ${code}`);
            console.log(`Client Info : ${clientInfo}`);
        
            const { cid, atk } = await getToken(client, cookies, code);
        
            console.log(`ATK : ${atk}`);

            const sendingEmailResponse = sendEmail(client, email, atk, coid);

        } else if (
            idpResponse.includes("Neither") ||
            idpResponse.includes("Both") ||
            idpResponse.includes("Placeholder") ||
            idpResponse.includes("OrgId")
        ) {
            // Unsupported or enterprise account path; considered a failure
            throw new Error("Unsupported account type");
        }

    } catch (error) {
        console.log(error);
        logsWriteStream.write(error.message);
    }
}

await sendEmailToUser(EMAIL, PASS);