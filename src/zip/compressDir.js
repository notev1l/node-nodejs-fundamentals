import fsPromises from 'fs/promises'
import fs from 'fs'
import path from 'path'
import { pipeline, Readable } from 'stream'
import zlib from 'zlib'
 
const compressDir = async () => {

  const pathToWorkspace = path.join(process.cwd(), 'workspace');
  const pathToCompress = path.join(pathToWorkspace, 'toCompress');
  const pathToCompressed = path.join(pathToWorkspace, 'compressed');
  const entries = [];

  try {
    await fsPromises.access(pathToCompress)
  } catch (err) {
    console.error('FS operation failed: "toCompress" directory not found');
    process.exit(1)
  }

  try {
    await fsPromises.access(pathToCompressed)
  } catch (err) {
    await fsPromises.mkdir(pathToCompressed) 
  }

  async function getFiles(dirPath) {
    const dirList = await fsPromises.readdir(dirPath);

    for (const item of dirList) {
      const absolutePath = path.join(dirPath, item);
      const stats = await fsPromises.stat(path.join(dirPath, item));
      const dirFile = path.relative(pathToCompress, path.join(dirPath, item));

      if (stats.isFile()) {
        const value = await fsPromises.readFile(absolutePath, 'base64');
        entries.push({path: dirFile, content: value})
      }
      
      if (stats.isDirectory()) {
        await getFiles(absolutePath);
      }
    }
  }
  await getFiles(pathToCompress)

  pipeline(
    Readable.from(JSON.stringify(entries)),
    zlib.createBrotliCompress(),
    fs.createWriteStream(path.join(pathToCompressed, 'archive.br')),
    (err) => {
      if (err) {
        console.error(err);
      }
    }
  )
};

await compressDir();
