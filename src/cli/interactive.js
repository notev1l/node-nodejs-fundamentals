import readline from 'readline';

const interactive = () => {

  const rl = readline.createInterface({ 
    input: process.stdin,
    output: process.stdout,
    prompt: '> ',
  });

  rl.prompt();
  const start = new Date();

  rl.on('line', (input) => {
    switch (input) {
      case 'uptime':
        console.log(`Uptime: ${(new Date() - start) / 1000}s`);
        rl.prompt();
        return;
      case 'cwd':
        console.log(`Current working directory: ${import.meta.dirname}`);
        rl.prompt();
        return;
      case 'date':
        console.log(`Current date: ${new Date().toISOString()}`);
        rl.prompt();
        return;
      case 'exit':
        console.log('Goodbye!');
        process.exit(0);
      default:
        console.log('Unknown command');
        rl.prompt();
        return;
    }
  });

  rl.on('close', () => {
    console.log('Goodbye!');
    process.exit(0);
  })
};

interactive();
