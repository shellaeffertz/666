import { chromium } from '@playwright/test';
import { Profile } from '../utils/profile.js';

import axios from 'axios';
import { v4 as uuidv4 } from 'uuid';

import { wrapper } from 'axios-cookiejar-support';
import { CookieJar } from 'tough-cookie';

import FormData from 'form-data';

import {
    getIdp,
    goAuth,
    login,
    getToken,
    getCountry,
    getStats,
    search
} from "../utils/helpers.js";


const sleep = (ms) => {
    return new Promise(resolve => setTimeout(resolve, ms))
};

const data = [
    "krob214@live.com:Twins@041307!",
    "llarmond@hotmail.com:Snowbirds3!",
    "raymondchatfield91@hotmail.com:Panasonic1991"
];

const getShopCode = async (user, pass) => {

    const jar = new CookieJar();
    const client = wrapper(axios.create({ jar }));

    const coid = uuidv4();

    try {

        const idpResponse = await getIdp(client, user, coid);

        if (idpResponse.includes("MSAccount")) {

            const { url, ppft, ad } = await goAuth(client, user, coid);
        
            const { cookies, code } = await login(jar, client, user, pass, coid, url, ppft, ad);
        
            const { cid, atk } = await getToken(client, cookies, code);
        
            const country = await getCountry(client, atk, cid);
        
            const { totalInbox, totalUnread, inboxSubject } = await getStats (client, user, coid, atk);
        
            const k = "noreply@shop.app";
        
            const searchResponse = await search(client, k, atk, cid);

            return searchResponse[0].Results[0].Source.Preview.split(" ")[0];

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
        return null;
    }
}

const sendCaptcha = async (key, siteKey, url) => {
    try {
        const form = new FormData();
        form.append('key', key);
        form.append('method', 'hcaptcha');
        form.append('sitekey', siteKey);
        form.append('pageurl', url);
        form.append('json', '1');
        const response = await axios.post('https://api.solvecaptcha.com/in.php', form, {
          headers: form.getHeaders()
        });
        const data = response.data;
        return data;
    } catch(error) {
        console.log(error);
    }
}

const getSolvedCaptchaToken = async (key, id) => {
    try {
        const response = await axios.get(`https://api.solvecaptcha.com/res.php?key=${key}&action=get&id=${id}&json=1`);
        const data = response.data;
        return data;
    } catch(error) {
        console.log(error);
    }
}

const start = async (email, password) => {

    try {

        const profile = new Profile();

        const creationResult = await profile.createProfile(email, null);

        const opening = await profile.openProfile(creationResult.data);
        
        const browser = await chromium.connectOverCDP(opening.data.ws);
        
        const defaultContext = browser.contexts()[0];
        const page = defaultContext.pages()[0];

        page.setDefaultTimeout(600000);

        await page.goto('https://shop.app/');
        await page.getByTestId('LoginWithShopButton').getByRole('button', { name: 'Sign in' }).click();

        await sleep(10000);

        let isEmailFieldHidden = await page.locator('[data-testid="authorize-iframe"]').contentFrame().getByRole('textbox', { name: 'Email' }).isHidden();

        while(isEmailFieldHidden) {
            await page.reload();
            await page.getByTestId('LoginWithShopButton').getByRole('button', { name: 'Sign in' }).click();
            await sleep(10000);
            isEmailFieldHidden = await page.locator('[data-testid="authorize-iframe"]').contentFrame().getByRole('textbox', { name: 'Email' }).isHidden();
        }

        await page.locator('[data-testid="authorize-iframe"]').contentFrame().getByRole('textbox', { name: 'Email' }).click();
        await page.locator('[data-testid="authorize-iframe"]').contentFrame().getByRole('textbox', { name: 'Email' }).fill(email);
        await page.locator('[data-testid="authorize-iframe"]').contentFrame().getByRole('button', { name: 'Continue' }).click();

        await sleep(10000);

        await page.pause();

        if(await page.locator('[data-testid="authorize-iframe"]').contentFrame().getByText(/^Enter code sent to \+\d.*$/).isHidden()) {
            await page.close();
            await browser.close();
            return;
        };

        await sleep(20000);

        const code = await getShopCode(email, password);

        await page.locator('[data-testid="authorize-iframe"]').contentFrame().getByRole('button', { name: 'Send email code' }).click();

        await page.locator('[data-testid="authorize-iframe"]').contentFrame().getByRole('textbox', { name: 'Verification code' }).click();
    
        await page.locator('[data-testid="authorize-iframe"]').contentFrame().getByRole('textbox', { name: 'Verification code' }).fill(code);

        await sleep(3000);
        
        await page.close();
        await browser.close();
    } catch (error) {
        console.log(`${title} - error`);
        console.log(error);
    }

}

async function runTestsSequentially(data) {
    for(let i = 0; i<data.length; i++) {
        const email = data[i].split(":")[0];
        const password = data[i].split(":")[1];

        start(email, password);

        if (i < data.length - 1) {
            console.log('Waiting 5 seconds before next test...');
            await sleep(5000);
        }
    }
}

runTestsSequentially(data);