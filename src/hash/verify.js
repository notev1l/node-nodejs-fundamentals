import crypto from 'crypto';
import fs from 'fs';
import fsPromises from 'fs/promises';

const verify = async () => {

  let checksums = null;

  try {
    checksums = JSON.parse(await fsPromises.readFile('checksums.json', 'utf-8'))
  } catch (err) {
    console.error('FS operation failed: checksums.json not found');
    process.exit(1);
  }

  for (const files in checksums) {
    const hash = crypto.createHash('sha256');
    const readable = fs.createReadStream(files);

    readable.on('data', (chunk) => {
      hash.update(chunk);
    })  
    readable.on('end', () => {
      const isMatch = hash.digest('hex') === checksums[files] ? 'OK' : 'FAIL';
      console.log(`${files} — ${isMatch}`);
    })
  }
};

await verify();
