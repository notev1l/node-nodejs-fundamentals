import { Transform, pipeline } from 'stream';

const filter = () => {

  let pattern = process.argv[process.argv.indexOf('--pattern')+1];

  let buffer = '';

  const filterLines = new Transform({
    transform(chunk, encoding, callback) {
      const lines = (buffer + chunk.toString()).split('\n');
      buffer = lines.pop();
      const line = lines.filter(e => e.includes(pattern)).join('\n');
      this.push(line + '\n');
      callback();
    },
    flush(callback) {
      if (buffer && buffer.includes(pattern)) {
        this.push(buffer + '\n')
      }
      callback()
    }
  })

  pipeline(process.stdin, filterLines, process.stdout, (err) => {
    if (err) console.error(err);
  })
};

filter();
