const asar=require('@electron/asar'),assert=require('node:assert/strict');
const version=require('../package.json').version;
const archive='dist/win-unpacked/resources/app.asar';
const read=file=>asar.extractFile(archive,file).toString();
assert.equal(JSON.parse(read('package.json')).version,version);
assert.ok(read('desktop/main.cjs').includes("require('./window-icon.cjs').start"));
assert.ok(read('desktop/window-icon.cjs').includes('windowsHide:true'));
assert.ok(read('desktop/window-icon.ps1').includes('ThemeWindowIcon'));
assert.ok(asar.extractFile(archive,'assets/chatgpt-theme.ico').length>0);
const catalog=JSON.parse(read('catalog.json'));
assert.deepEqual(JSON.parse(read('theme-inventory.json')).ids,catalog.map(t=>t.id));
for(const t of catalog){const theme=JSON.parse(read(t.path+'/theme.json'));for(const file of [theme.css,...Object.values(theme.assets||{}),...(theme.motion?[theme.motion.file,theme.motion.poster]:[])])assert.ok(asar.extractFile(archive,t.path+'/'+file).length>0);}
console.log('Verified '+version+': window icon recovery and '+catalog.length+' complete themes.');
