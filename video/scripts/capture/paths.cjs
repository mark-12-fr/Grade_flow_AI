// Where things live. VIDEO: this project, OUT: what the film uses, WORK: everything in between (not in Git).
const fs = require('fs'); const path = require('path');
const VIDEO = path.resolve(__dirname, '../..'); const OUT = process.env.CAPTURE_OUT ?? path.join(VIDEO, 'src/captured'); const WORK = path.join(VIDEO, 'out/capture');
fs.mkdirSync(path.join(WORK, 'look'), { recursive: true }); fs.mkdirSync(OUT, { recursive: true });
module.exports = { VIDEO, OUT, WORK, PUB: path.join(VIDEO, 'public'), DATA: path.join(VIDEO, 'data'), APP: process.env.APP ?? 'http://localhost:3210' };
