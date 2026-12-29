In TypeScript, Java and Python, strings are immutable: a string can't be changed once it exists. If you add something to one, you get a new string, and everything so far may have to be copied into it. This example puts 100 pieces of 10 letters together, and counts the letters that are copied.

If you add them one by one, the first pieces are copied again and again, which makes 50,500 letters. If you collect the pieces in a list and join them at the end, each of the 1,000 letters is copied once.

Some languages have shortcuts that make the first way faster than this. The section about your language says what you can rely on.
