const fs = require('fs');
const content = fs.readFileSync('lint.json', 'utf16le');
if (!content.trim()) process.exit(0);
const jsonMatch = content.match(/\[.*\]/s);
if (jsonMatch) {
  const data = JSON.parse(jsonMatch[0]);
  data.forEach(file => {
    if (file.messages.length > 0) {
      console.log(`\n=== ${file.filePath} ===`);
      file.messages.forEach(msg => {
        console.log(`${msg.line}:${msg.column} - ${msg.message} (${msg.ruleId})`);
      });
    }
  });
}
