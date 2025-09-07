import { chromium } from '@playwright/test';
import { Profile } from '../utils/profile.js';
import dotenv from 'dotenv';
import axios from 'axios';
import { v4 as uuidv4 } from 'uuid';

import { wrapper } from 'axios-cookiejar-support';
import { CookieJar } from 'tough-cookie';

import {
    getIdp,
    goAuth,
    login,
    getToken,
    search
} from "../utils/helpers.js";

dotenv.config({ path: '../.env' });

const key = process.env.CAPTCHA_SOLVER_API_KEY ?? '';
const captchaSolverToken = process.env.CAPTCHA_SOLVER_API_TOKEN ?? '';

const sleep = (ms) => {
    return new Promise(resolve => setTimeout(resolve, ms))
};

const data = [
    "nutthanund@hotmail.com:Bangkokbar69$",
    "rmatta80@hotmail.com:Ingodwetrust@80",
    "emilynguyen2001@hotmail.com:Castle725!",
    // "flowerchildme@hotmail.com:Patio2060",
    // "navarroroxy@outlook.com:Karim,e1155"
];

const getVerificationCode = async (email, password) => {

    const jar = new CookieJar();
    const client = wrapper(axios.create({ jar }));

    const coid = uuidv4();

    try {

        const idpResponse = await getIdp(client, email, coid);

        if (idpResponse.includes("MSAccount")) {

            const { url, ppft, ad } = await goAuth(client, email, coid);
        
            const { cookies, code } = await login(jar, client, email, password, coid, url, ppft, ad);
        
            const { cid, atk } = await getToken(client, cookies, code);
        
            const k = "noreply@shop.app";
        
            const searchResponse = await search(client, k, atk, cid);

            console.log(`${email} - ${searchResponse[0].Total}`);
            
            return searchResponse[0].Total;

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

const start = async (email, password) => {

    try {

        const profile = new Profile();

        const creationResult = await profile.createProfile(email);

        const opening = await profile.openProfile(creationResult.data);

        const browser = await chromium.connectOverCDP(opening.data.ws);

        const defaultContext = browser.contexts()[0];

        const pageZero = defaultContext.pages()[0];
        await pageZero.locator('input[name="apiKey"]').click();
        await pageZero.locator('input[name="apiKey"]').fill(key);
        await pageZero.locator('input[id="autoSolveNormal"]').click();
        await pageZero.locator('input[id="autoSolveRecaptchaV2"]').click();
        await pageZero.locator('input[id="autoSolveInvisibleRecaptchaV2"]').click();
        await pageZero.locator('input[id="autoSolveRecaptchaV3"]').click();
        await pageZero.locator('input[id="autoSolveGeetest"]').click();
        await pageZero.locator('input[id="autoSolveGeetest_v4"]').click();
        await pageZero.locator('input[id="autoSolveKeycaptcha"]').click();
        await pageZero.locator('input[id="autoSolveArkoselabs"]').click();
        await pageZero.locator('input[id="autoSolveLemin"]').click();
        await pageZero.locator('input[id="autoSolveYandex"]').click();
        await pageZero.locator('input[id="autoSolveCapyPuzzle"]').click();
        await pageZero.locator('input[id="autoSolveTurnstile"]').click();
        await pageZero.locator('input[id="autoSolveAmazonWaf"]').click();
        await pageZero.locator('input[id="autoSolveMTCaptcha"]').click();
        await pageZero.getByRole('button', { name: 'Login' }).click();
        
        const pageTwo = await defaultContext.newPage();
        pageTwo.setDefaultTimeout(600000);
        await pageTwo.goto('https://shop.app/');

        // let cloudFlareCaptchaSolved = false;

        // if(await pageTwo.getByTestId('LoginWithShopButton').getByRole('button', { name: 'Sign in' }).isHidden()) {
        //     await sleep(20000);
        //     if(await pageTwo.getByTestId('LoginWithShopButton').getByRole('button', { name: 'Sign in' }).isHidden()) {
        //         await pageTwo.reload();
        //     } else {
        //         cloudFlareCaptchaSolved = true;
        //     }
        // }

        //await pageTwo.pause();

        await pageTwo.getByTestId('DownloadShopAppBanner').waitFor({ state: 'visible'});
        await pageTwo.getByTestId('LoginWithShopButton').getByRole('button', { name: 'Sign in' }).waitFor({ state: 'visible'});
        await pageTwo.getByTestId('LoginWithShopButton').getByRole('button', { name: 'Sign in' }).click();

        // await pageTwo.locator('[data-testid="authorize-iframe"]').contentFrame().getByRole('textbox', { name: 'Email' }).waitFor({ state: 'visible', timeout: 600000 });
        // await pageTwo.locator('[data-testid="authorize-iframe"]').contentFrame().getByRole('textbox', { name: 'Email' }).click();
        // await pageTwo.locator('[data-testid="authorize-iframe"]').contentFrame().getByRole('textbox', { name: 'Email' }).fill(email);
        // await pageTwo.locator('[data-testid="authorize-iframe"]').contentFrame().getByRole('button', { name: 'Continue' }).click();

        // await pageTwo.locator('[data-testid="authorize-iframe"]').contentFrame().getByRole('textbox', { name: 'Verification code' }).waitFor({ state: 'visible', timeout: 600000 });

        // if(await pageTwo.locator('[data-testid="authorize-iframe"]').contentFrame().getByText(/^Enter code sent to \+\d.*$/).isHidden()) {
        //     await pageZero.close();
        //     await pageTwo.close();
        //     await browser.close();
        // };

        // await pageTwo.locator('[data-testid="authorize-iframe"]').contentFrame().getByRole('button', { name: 'Send email code' }).click();

        // await sleep(1000);

        // const code = await getVerificationCode(email, password);

        // await pageTwo.locator('[data-testid="authorize-iframe"]').contentFrame().getByRole('textbox', { name: 'Verification code' }).click();

        // await pageTwo.locator('[data-testid="authorize-iframe"]').contentFrame().getByRole('textbox', { name: 'Verification code' }).fill(`${code}`);
        
        // await sleep(5000);

        await pageTwo.pause();

        await pageZero.close()
        await pageTwo.close();
        await browser.close();
    } catch (error) {
        console.log(`${email} - error`);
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