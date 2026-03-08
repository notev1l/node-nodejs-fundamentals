const progress = () => {

  const args = process.argv;
  const DURATION = args.indexOf('--duration') !== -1 ? args[args.indexOf('--duration')+1] : 5000;
  const INTERVAL = args.indexOf('--interval') !== -1 ? args[args.indexOf('--interval')+1] : 100;
  const LENGTH = args.indexOf('--length') !== -1 ? args[args.indexOf('--length')+1] : 30;
  const COLOR = args.indexOf('--color') !== -1 ? args[args.indexOf('--color')+1] : null;

  let progress = '';
  let currTime = 0;
  let rgb = '';

  if (COLOR) {
    const R = parseInt( COLOR.slice(1, 3), 16);
    const G = parseInt(COLOR.slice(3, 5), 16);
    const B = parseInt(COLOR.slice(5, 7), 16);
    rgb = `\x1b[38;2;${R};${G};${B}m`;
  }

  const intervalID = setInterval(() => {
    currTime += INTERVAL;
    let currPercentage = parseInt(currTime / DURATION * 100);
    const filled = Math.floor(currPercentage/100*LENGTH);

    progress = '█'.repeat(filled)+' '.repeat(LENGTH - filled);
    process.stdout.write(`\r[${progress}${rgb}] ${currPercentage}% \x1b[?25l`)

    if (DURATION <= currTime) {
      clearInterval(intervalID);
      console.log('\nDone! \x1b[?25h');
    }
  }, INTERVAL)
};

progress();
