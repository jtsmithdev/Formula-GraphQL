var shell = require('shelljs');

if (!shell.test('-f', 'src/config/database.json')) {
  shell.cp('src/config/defaults/database.json', 'src/config/database.json');
  console.log('setup src/config/database.json');
} else {
  console.log('src/config/database.json ready');
}
