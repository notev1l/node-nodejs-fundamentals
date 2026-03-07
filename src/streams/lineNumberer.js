import { Transform, pipeline } from 'stream';

const lineNumberer = () => {

  let lineNumber = 1;
  let buffer = '';

  const prependLines = new Transform({
    transform(chunk, encoding, callback) {
      const chunkArr = (buffer + chunk.toString()).split('\n');
      buffer = chunkArr.pop();
      let res = '';
      chunkArr.forEach(e => {
        res += `${lineNumber} | ${e}\n`;
        lineNumber++;
      })
      this.push(res);
      callback()
    },
    flush (callback) {
      if (buffer) {
        this.push(`${lineNumber} | ${buffer}\n`)
      }
      callback()
    }
  })

  pipeline(process.stdin, prependLines, process.stdout, (err) => {
    if (err) console.log(err);
  })
};

lineNumberer();
