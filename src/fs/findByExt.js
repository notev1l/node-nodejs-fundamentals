import path from 'path';
import fsPromises from 'fs/promises';

const findByExt = async () => {
  const paths = [];
  let ext = 'txt';

  // check if the extension argument is provided
  if (process.argv[2] === '--ext') {
    ext = process.argv[3];
  }

  const pathToWorkspace = path.join(process.cwd(), 'workspace')

  // check if workspace directory exists
  try {
    await fsPromises.access(pathToWorkspace)
  } catch (err) {
    console.error('FS operation failed:', err);
    process.exit(1);
  }

  // finds all files in the workspace directory
  async function getFiles(dirPath) {
    const dirList = await fsPromises.readdir(dirPath)

    for (const el of dirList) {
      const pathToFile = path.join(dirPath, el);
      const stats = await fsPromises.stat(pathToFile);
      const name = path.relative(pathToWorkspace, pathToFile);

      if (stats.isFile() && path.extname(pathToFile) === `.${ext}`) {
        paths.push(name)
      }
      if (stats.isDirectory()) {
        await getFiles(pathToFile)
      }
    }
  }
  await getFiles(pathToWorkspace);

  // print relative paths of all files with the provided extension
  paths.sort().forEach(file => {
    console.log(file);
  })
};

await findByExt();