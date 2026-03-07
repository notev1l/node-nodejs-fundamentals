import fsPromises from 'fs/promises';
import path from 'path';

const merge = async () => {

  const indexFiles = process.argv.indexOf('--file');
  const optionalFiles = indexFiles !== -1 ? process.argv[indexFiles+1].split(',') : null;
  const pathToParts = path.join(process.cwd(), 'workspace', 'parts');
  const dirList = await fsPromises.readdir(pathToParts);
  const text = [];

  // check if workspace/parts directory exists and is not empty
  try {
    await fsPromises.access(pathToParts);
    if (dirList.length === 0) {
        throw new Error();
    }
  } catch (err) {
    console.error(`FS operation failed: workspace/parts directory not found or is empty`);
    process.exit(1);
  }

  // reads file content
  async function readFile(file) {
    text.push(await fsPromises.readFile(path.join(pathToParts, file), 'utf-8'));
  }

  // handles --files argument if provided
  async function handleOptionalFiles() {
    for (const file of optionalFiles) {
      const requestedFile = dirList.find(e => e === file);
      if (requestedFile === undefined) {
        console.error(`FS operation failed: file ${file} not found`);
        process.exit(1);
      } else {
        await readFile(requestedFile)
      }
    }
  }

  // check if --files argument is provided
  if (optionalFiles === null) {
    for (const file of dirList.sort()) {
      if (path.extname(file) === '.txt') {
        await readFile(file);
      }
    }
  } else {
    await handleOptionalFiles()
  }
  

  // write mergred content to workspace/merged.txt
  await fsPromises.writeFile(path.join(pathToParts, '..', 'merged.txt'), text.join(''));
};

await merge();