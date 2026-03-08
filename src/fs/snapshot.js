import path from 'path';
import fsPromises from 'fs/promises';

const snapshot = async () => {
  const fullPath = path.join(process.cwd(), 'workspace')
  const result = {
    rootPath: fullPath,
    entries: []
  }

  // check if workspace directory exists
  try {
    await fsPromises.access(fullPath)
  } catch (err) {
    console.error('FS operation failed');
    process.exit(1);
  }

  // gets recursively info about all files and dirs in the workspace directory and returns it to the result object
  async function getFiles(dirPath) {
    const dirList = await fsPromises.readdir(dirPath)

    for (const el of dirList) {
      const absolutePath = path.join(dirPath, el);
      const stats = await fsPromises.stat(absolutePath);
      const name = path.relative(path.join(process.cwd(), 'workspace'), absolutePath);

      if (stats.isFile()) {
        const text = (await fsPromises.readFile(absolutePath)).toString('base64');
        result.entries.push({path: name, type: "file", size: stats.size, content: text})
      }
      if (stats.isDirectory()) {
        result.entries.push({path: name, type: "directory"})
        await getFiles(absolutePath)
      }
    }

  } 
  await getFiles(fullPath);
 
  // write result object into the snapshot.json
  await fsPromises.writeFile(path.join(process.cwd(), 'snapshot.json'), JSON.stringify(result, null, 2))
};

await snapshot();