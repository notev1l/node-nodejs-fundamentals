import fsPromises from "fs/promises";
import path from 'path';

const restore = async () => {

  // check if snapshot.json exists
  const snapshotPath = path.join(process.cwd(), 'snapshot.json')
  try {
    await fsPromises.access(snapshotPath)
  } catch (err) {
    console.error('FS operation failed: snapshot.json doesnt exist');
    process.exit(1);
  }

  // check if workspace_restored directory exists
  try {
    await fsPromises.mkdir(path.join(process.cwd(), 'workspace_restored'))
  } catch (err) {
    console.error('FS operation failed: workspace_restored already exists');
    process.exit(1);
  }

  // read snapshot.json
  const snapshot = await fsPromises.readFile(snapshotPath, 'utf-8');

  // recreate directory/file structure to workspace_restored
  for (const entry of JSON.parse(snapshot).entries) {
    const writePath = path.join(process.cwd(), 'workspace_restored', entry.path);
    if (entry.type === 'file') {
      await fsPromises.writeFile(writePath, Buffer.from(entry.content, "base64"))
    } else {
      await fsPromises.mkdir(writePath);
    }
  }
};

await restore();
