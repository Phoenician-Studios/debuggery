const pieces = Array.from({ length: 100 }, () => 'ten letter');

let copied = 0;
let text = '';
for (const piece of pieces) {
  text += piece;
  copied += text.length;
}
console.log(`Bit by bit: ${copied} letters copied`);

const joined = pieces.join('');
console.log(`Joined once: ${joined.length} letters copied`);
console.log(`Same text: ${text === joined}`);
