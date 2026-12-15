import fs from 'node:fs';
if (!fs.existsSync('.env')) {
  fs.copyFileSync('.env.example', '.env', fs.constants.COPYFILE_EXCL);
}
fs.closeSync(fs.openSync('prisma/dev.db', 'a'));
