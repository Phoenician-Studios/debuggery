Taking the biggest that fits works for the coins in your pocket, because those values were chosen so that it does. With 1, 30 and 40 it pays 60 as 40 and twenty ones. Two of 30 is better.

So look at every choice for the last voucher. If it's worth 30, the rest costs whatever the best answer for `amount - 30` is. Take the best of those and add one. Written as a function that calls itself, this works out the same small amounts over and over, and gets hopelessly slow. Working up from 0 and keeping each answer in a list takes one step per amount and voucher.

This is called dynamic programming: solve the small ones, remember them, and build the big one from them. It's worth a try whenever a question contains smaller copies of itself and the copies overlap.

`Infinity` is a handy way to say "can't be done". It loses every comparison, and `Infinity + 1` is still `Infinity`. Just don't let it out of the function.
