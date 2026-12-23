Two passes. The first copies every post and gives it an empty `replies` list. The second hands each copy to its parent, or to the top level if there's no parent to be found. By the second pass every post is in the Map, so it doesn't matter which one was listed first.

It works because the Map and the `replies` lists hold _references_ to the same objects. When a reply gets a reply of its own later in the loop, it shows up inside its parent without anyone updating the parent.

Another answer is a function that finds all replies to a post and calls itself on each. It's short and easy to follow, but it goes through the whole list once per post, and it forgets replies whose parent is gone.
