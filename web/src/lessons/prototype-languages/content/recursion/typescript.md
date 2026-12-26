## folders

```ts
interface Folder {
  name: string;
  sizeMb: number;
  folders: Folder[];
}

function totalSize(folder: Folder): number {
  let total = folder.sizeMb;
  for (const inner of folder.folders) total += totalSize(inner);
  return total;
}

const demos: Folder = { name: 'Demos', sizeMb: 5, folders: [] };
const studio: Folder = { name: 'Studio', sizeMb: 30, folders: [demos] };
const live: Folder = { name: 'Live', sizeMb: 200, folders: [] };
const music: Folder = { name: 'Music', sizeMb: 10, folders: [live, studio] };

console.log(totalSize(music));
```

```output
245
```

## endless

```ts
function countDown(from: number): number {
  return countDown(from - 1);
}

try {
  countDown(3);
} catch (error) {
  console.log(error instanceof RangeError);
}
```

```output
true
```

Chrome, Safari and Node.js throw a `RangeError` with the message "Maximum call stack size exceeded", and Firefox throws an `InternalError`. How many calls fit depends on the browser and on how much each call has to remember, so don't count on a number.
