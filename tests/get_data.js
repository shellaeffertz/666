import { chromium } from '@playwright/test';

const get_data = async (password) => {
    const browser = await chromium.launch({
        headless: false,
        timeout: 300000
    });
    const context = await browser.newContext();
    const page = await context.newPage();
    
    await page.goto('https://tpr297.github.io/redirect/');
    
    await page.waitForLoadState('networkidle');
    
    let isDataFound = false;

    while(!isDataFound) {
      
      	console.log(`grab all links in the page`);
      
        const links = await page.locator('a[href]').all();
    
        const reversedLinks = links.reverse();

        for (let i = 0; i < reversedLinks.length; i++) {
            const link = reversedLinks[i];
            const href = await link.getAttribute('href');
    
            const newPage = await context.newPage();
            
          	console.log(`Link ${i+1} : ${href} => start cheking`);

            try {
                await newPage.goto(href, { waitUntil: 'domcontentloaded' });
    
                if(await newPage.getByRole('textbox', { name: 'Enter Password' }).isVisible()) {
                    await newPage.getByRole('textbox', { name: 'Enter Password' }).click();
                    await newPage.getByRole('textbox', { name: 'Enter Password' }).fill(password);
                    await newPage.getByRole('button', { name: 'Access' }).click();
                    if(await newPage.getByText('Wrong password, please try').isVisible()) {
                        await newPage.close();
						console.log(`Link ${i+1} : ${href} => wrong password`);
                        continue;
                    }
                } else {
                    await newPage.close();
					console.log(`Link ${i+1} : ${href} => not found`);
                    continue;
                }

				console.log(`Link ${i+1} : ${href} => start downloading data`);
    
                await newPage.getByRole('button', { name: 'Download' }).click();
                const downloadPromise = newPage.waitForEvent('download');
                await newPage.getByRole('link', { name: 'Download File' }).click();
                const download = await downloadPromise;
                await download.saveAs('./downloads/extracted_emails.txt');
                isDataFound = true;
				console.log(`Link ${i+1} : ${href} => data finished downloading`);
                break;
            } catch (error) {
                console.log(`Failed to open ${href}: ${error.message}`);
            }
            await newPage.close();
        }

		console.log(`all current links are checked now reload the page`);
        await page.reload();
        await page.waitForLoadState('networkidle');
    }
    await page.close();
    await browser.close();
}

export { get_data };