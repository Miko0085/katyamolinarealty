import fs from 'node:fs';
for (const file of fs.readdirSync('.').filter((name) => name.endsWith('.html'))) {
  const html = fs.readFileSync(file, 'utf8');
  if (html.includes('hero-message') || html.includes('class="campaign')) console.log(file);
}
