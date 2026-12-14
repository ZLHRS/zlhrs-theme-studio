const asar=require('@electron/asar'),assert=require('node:assert/strict'),path=require('node:path');
const version=require('../package.json').version;
const archive='dist/win-unpacked/resources/app.asar';
const bytes=file=>asar.extractFile(archive,path.normalize(file));
const read=file=>bytes(file).toString();
assert.equal(JSON.parse(read('package.json')).version,version);
assert.ok(read('desktop/main.cjs').includes("require('./window-icon.cjs').start"));
assert.ok(read('desktop/window-icon.cjs').includes('windowsHide:true'));
assert.ok(read('desktop/window-icon.ps1').includes('ThemeWindowIcon'));
assert.ok(bytes('assets/chatgpt-theme.ico').length>0);
const catalog=JSON.parse(read('catalog.json'));
assert.deepEqual(JSON.parse(read('theme-inventory.json')).ids,catalog.map(t=>t.id));
for(const t of catalog){const theme=JSON.parse(read(t.path+'/theme.json'));for(const file of [theme.css,...Object.values(theme.assets||{}),...(theme.motion?[theme.motion.file,theme.motion.poster]:[])])assert.ok(bytes(t.path+'/'+file).length>0);}
console.log('Verified '+version+': window icon recovery and '+catalog.length+' complete themes.');
