A train station's app has several parts that want to know about announcements: a banner, a sound, a log. Write `createAnnouncer`, which lets them listen, and stop listening.

- `announce(message)` calls every listener with the message, in the order they were added.
- `listen(listener)` returns a function that removes that listener. Calling it a second time does nothing.
- The same function can be added twice. It's then called twice, and each returned function removes one of them.
- A listener may add or remove listeners while an announcement is going out. Everyone who was listening when it started still hears it, and newcomers wait for the next one.

```ts
const station = createAnnouncer();
const stop = station.listen((message) => console.log(message));
station.announce('Platform 4'); // prints "Platform 4"
stop();
station.announce('Platform 5'); // prints nothing
```
