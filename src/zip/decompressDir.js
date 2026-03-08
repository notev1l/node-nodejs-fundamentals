import fsPromises from 'fs/promises'
import fs from 'fs'
import path from 'path'
import { Writable } from 'stream'
import { pipeline } from 'stream/promises'
import zlib from 'zlib'
 
const decompressDir = async () => {

  const pathToWorkspace = path.join(process.cwd(), 'workspace');
  const pathToArchive = path.join(pathToWorkspace, 'compressed', 'archive.br');
  const pathTodecompressed = path.join(pathToWorkspace, 'decompressed');

  try {
    await fsPromises.access(path.join(pathToWorkspace, 'compressed'))
    await fsPromises.access(pathToArchive)
  } catch (err) {
    console.error('FS operation failed: "compressed" directory or "archive.br" not found')
    process.exit(1)
  }

  try {
    await fsPromises.access(pathTodecompressed);
  } catch (error) {
    await fsPromises.mkdir(pathTodecompressed);
  }

  let result = '';

  const writable = new Writable({
    write(chunk, encoding, callback) {
        result += chunk.toString();
        callback();
    }
  });

  await pipeline(
    fs.createReadStream(pathToArchive),
    zlib.createBrotliDecompress(),
    writable
  )

  for (const entry of JSON.parse(result)) {
    await fsPromises.mkdir(path.dirname(path.join(pathTodecompressed, entry.path)), { recursive: true })
    await fsPromises.writeFile(path.join(pathTodecompressed, entry.path), Buffer.from(entry.content, "base64"));
  }
};

await decompressDir();
