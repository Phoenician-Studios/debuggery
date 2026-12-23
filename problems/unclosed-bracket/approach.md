Brackets close in the reverse of the order they opened, which is what a stack gives you: `push` each opener and `pop` when a closer arrives.

Keeping the pairs in one lookup means the loop doesn't care which bracket it's looking at, and supporting `<>` would be one more line of data. Storing the position beside each opener is what turns "is this valid?" into "where is it wrong?".

One pass over the text, and at worst the stack holds every character.
