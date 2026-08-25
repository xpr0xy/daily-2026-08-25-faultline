import {readFile} from 'node:fs/promises';
const file=process.argv[2]; if(!file) throw Error('usage: npm run validate:wav -- file.wav'); const b=await readFile(file);
const u16=o=>b.readUInt16LE(o),u32=o=>b.readUInt32LE(o);
if(b.toString('ascii',0,4)!=='RIFF'||b.toString('ascii',8,12)!=='WAVE'||b.toString('ascii',36,40)!=='data') throw Error('invalid wav structure');
if(u16(20)!==1||u16(22)!==2||u32(24)!==48000||u16(34)!==16||u32(40)<1000||u32(40)!==b.length-44) throw Error('expected stereo 48k 16-bit PCM');
console.log(`valid stereo PCM WAV · 48000 Hz · 16-bit · ${u32(40)/4} frames · ${b.length} bytes`);
