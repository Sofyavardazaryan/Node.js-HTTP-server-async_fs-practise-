const fs = require("fs").promises;
const path = require("path");

async function makeFiles(folder) {
  await fs.mkdir(folder);

  for (let i = 1; i <= 10; i++) {
    await fs.writeFile(
      path.join(folder, `file${i}.js`),
      `console.log("file ${i}")`,
    );
  }
}

async function findJsFiles(startFolder) {
  const folders = [startFolder];
  const jsList = [];

  for (let i = 0; i < folders.length; i++) {
    const currentFolder = folders[i];
    const items = await fs.readdir(currentFolder);

    for (let item of items) {
      const full = path.join(currentFolder, item);
      const info = await fs.stat(full);

      if (info.isDirectory()) {
        folders.push(full);
      } else if (path.extname(item) === ".js") {
        jsList.push(full);
      }
    }
  }

  return jsList;
}

async function folderSize(startFolder) {
  let total = 0;
  const folders = [startFolder];

  for (let i = 0; i < folders.length; i++) {
    const currentFolder = folders[i];
    const items = await fs.readdir(currentFolder);

    for (let item of items) {
      const full = path.join(currentFolder, item);
      const info = await fs.stat(full);

      if (info.isDirectory()) {
        folders.push(full);
      } else {
        total += info.size;
      }
    }
  }

  return total;
}

async function countFileTypes(folder) {
  let result = {
    js: 0,
    txt: 0,
    json: 0,
    png: 0,
    other: 0,
  };

  const items = await fs.readdir(folder);

  for (let item of items) {
    const full = path.join(folder, item);
    const stat = await fs.stat(full);

    if (stat.isDirectory()) {
      const sub = await countFileTypes(full);

      result.js += sub.js;
      result.txt += sub.txt;
      result.json += sub.json;
      result.png += sub.png;
      result.other += sub.other;
    } else {
      const ext = path.extname(item).slice(1);

      if (result[ext] !== undefined) {
        result[ext]++;
      } else {
        result.other++;
      }
    }
  }

  return result;
}

async function main() {
  const testFolder = path.join(__dirname, "test-folder");

  await makeFiles(testFolder);

  const jsFiles = await findJsFiles(testFolder);
  console.log("JS:", jsFiles);

  const size = await folderSize(testFolder);
  console.log("Size:", size);

  const types = await countFileTypes(testFolder);
  console.log("Types:", types);
}

main().catch(console.error);
