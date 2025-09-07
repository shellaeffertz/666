import { Worker } from 'worker_threads';

const proxies = [
  { host: 'gw.dataimpulse.com', port: 10000, user: 'e82311d08c72c087f28e__cr.us', password: '448320e99f01d35c' },
  { host: 'gw.dataimpulse.com', port: 10001, user: 'e82311d08c72c087f28e__cr.us', password: '448320e99f01d35c' },
  { host: 'gw.dataimpulse.com', port: 10002, user: 'e82311d08c72c087f28e__cr.us', password: '448320e99f01d35c' },
  { host: 'gw.dataimpulse.com', port: 10004, user: 'e82311d08c72c087f28e__cr.us', password: '448320e99f01d35c' },
  { host: 'gw.dataimpulse.com', port: 10005, user: 'e82311d08c72c087f28e__cr.us', password: '448320e99f01d35c' },
  { host: 'gw.dataimpulse.com', port: 10006, user: 'e82311d08c72c087f28e__cr.us', password: '448320e99f01d35c' },
  { host: 'gw.dataimpulse.com', port: 10007, user: 'e82311d08c72c087f28e__cr.us', password: '448320e99f01d35c' },
  { host: 'gw.dataimpulse.com', port: 10008, user: 'e82311d08c72c087f28e__cr.us', password: '448320e99f01d35c' },
  { host: 'gw.dataimpulse.com', port: 10009, user: 'e82311d08c72c087f28e__cr.us', password: '448320e99f01d35c' },
];

function runWorker(proxy, taskId) {
  return new Promise((resolve, reject) => {
    const worker = new Worker('./worker.js', {
      workerData: { proxy, taskId }
    });

    worker.on('message', resolve);
    worker.on('error', reject);
    worker.on('exit', code => {
      if (code !== 0) reject(new Error(`Worker exited with code ${code}`));
    });
  });
}

const tasks = proxies.map((proxy, i) => runWorker(proxy, `Task-${i}`));

Promise.all(tasks).then(console.log).catch(console.error);
