import axios from 'axios';
import FormData from 'form-data';

// const form = new FormData();

// form.append('key', '64c980aa074159f5c8bce391c6462cb6');
// form.append('method', 'hcaptcha');
// form.append('sitekey', 'e729087e-b0e0-4114-91b1-1041d3630195');
// form.append('pageurl', 'https://accounts.shopify.com/lookup?rid=92525097-daab-46ee-8288-89efff87d49e&verify=1753976755-KXJ9Cyq4QaBtChH56vN2XB51Ar6iRS9Vtr7M2V7P%2FoM%3D');
// form.append('json', '1');

// axios.post('https://api.solvecaptcha.com/in.php', form, {
//   headers: form.getHeaders()
// }).then(response => {
//   console.log(response.data);
// }).catch(error => {
//   console.error('Request failed:', error.message);
// });

const key = "64c980aa074159f5c8bce391c6462cb6";
const id = "46953001";

axios.get(`https://api.solvecaptcha.com/res.php?key=${key}&action=get&id=${id}&json=1`)
.then(response => {
  console.log(response.data);
}).catch(error => {
  console.error('Request failed:', error.message);
});
