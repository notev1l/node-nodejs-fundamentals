const dynamic = async () => {
  const requestedPlugins = process.argv.slice(2).filter(e => {
    const res = ['repeat', 'reverse', 'uppercase'].includes(e);
    if (!res) {
      console.error('Plugin not found');
      process.exit(1); 
    }
    return res;
  });

  for (const plugin of requestedPlugins) {
    const pathToPlugin = `./plugins/${plugin}.js`;
    const { run } = await import(pathToPlugin);
    console.log(run());
  }
};

await dynamic();
