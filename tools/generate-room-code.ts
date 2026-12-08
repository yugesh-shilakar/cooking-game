import { randomInt } from "crypto";
const chars = "ABCDEFGHJKLMNPQRSTUVWXYZ23456789";
let out = "";
for (let i = 0; i < 6; i++) out += chars[randomInt(chars.length)];
console.log(out);
