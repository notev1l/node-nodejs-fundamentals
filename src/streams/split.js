import fs from 'fs';
import readline from 'readline';
import path from 'path';

const split = async () => {

  const lines = process.argv.indexOf('--lines') !== -1 ? parseInt(process.argv[process.argv.indexOf('--lines')+1]) : 10;

  let writeChunk = fs.createWriteStream(`./chunk_${1}.txt`)

  const rl = new readline.createInterface({
    input: fs.createReadStream('./source.txt'),
  })

  let lineCounter = 0;
  let chunkNumber = 1;

  rl.on('line', (line) => {
    if (lineCounter >= lines) {
      chunkNumber++;
      lineCounter = 0;
      writeChunk = fs.createWriteStream(path.join(process.cwd(), `chunk_${chunkNumber}.txt`))
    }
    writeChunk.write(line + '\n');
    lineCounter++;
  })
};

await split();
