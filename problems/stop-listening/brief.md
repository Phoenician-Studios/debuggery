In the app of a train station, a banner, a sound and a log all have to know about announcements. Implement `createAnnouncer`, which returns an object with two methods.

- `listen(listener)` adds a function that receives every announcement. It returns another function, which removes the listener again. Calling that one a second time does nothing.
- `announce(message)` calls every listener with the message, in the order they were added.

The same function can be added twice. It's then called twice, and each of the two returned functions removes one of them.

A listener can add or remove listeners while an announcement is going out. The change counts from the next announcement on: everybody who was listening at the start still gets this one, and new listeners don't.

```ts
const station = createAnnouncer();
const stop = station.listen((message) => console.log(message));
station.announce('Platform 4'); // prints "Platform 4"
stop();
station.announce('Platform 5'); // prints nothing
```

**Constraints:** Listeners don't throw errors. Two announcers have nothing to do with each other.
