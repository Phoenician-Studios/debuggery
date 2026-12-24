> **Concurrency** is having several tasks in progress during the same time. Python has three usual ways to do it. **Threads** share the memory of one process, **processes** each have their own, and **asyncio** runs many tasks on a single thread.

Which one fits depends on what the task spends its time on. An **I/O-bound** task mostly waits, for a network, a disk or a database. A **CPU-bound** task mostly calculates.

## The GIL

The **global interpreter lock** (GIL) is a lock inside CPython, the usual Python. It lets only one thread run Python code at a time.

- **Threads don't make a calculation faster.** Two threads that calculate take turns, even on a machine with eight cores.
- **Threads do help with waiting.** Python releases the GIL while a thread waits for a network or a disk, so the others go on. Some libraries written in C, such as NumPy, also release it during long calculations.

There are two newer ways around it:

- A second build of Python has no GIL. It's called **free-threaded**, and it's officially supported since Python 3.14. Its threads can calculate at the same time on several cores. It isn't the default, and code that runs on one thread is a little slower in it.
- Since Python 3.14, one process can also run several interpreters, each with a GIL of its own, through an `InterpreterPoolExecutor`.

## Threads still need locks

The GIL protects Python's own data, not yours. `visits += 1` is several steps: read, add and store. If two threads both read 5, both store 6.

Python doesn't promise where it switches between threads. In the usual build, this may work every time you try it, and it still isn't safe. The example forces the bad order, so that you can see it.

```python
from threading import Barrier, Lock, Thread

both_have_read = Barrier(2)
lock = Lock()
visits = 5


def count_visit():
    global visits
    seen = visits
    both_have_read.wait()
    visits = seen + 1


def count_visit_safely():
    global visits
    with lock:
        visits += 1


for target in [count_visit, count_visit_safely]:
    visits = 5
    threads = [Thread(target=target) for _ in range(2)]
    for thread in threads:
        thread.start()
    for thread in threads:
        thread.join()
    print(target.__name__, visits)
```

```output
count_visit 6
count_visit_safely 7
```

That's a **race condition**: the result depends on who gets there first. A `Lock` lets one thread at a time into the `with` block. To hand work from one thread to another, use a `queue.Queue`, which does its own locking.

## Processes for calculations

Every process has its own interpreter with its own GIL, so several can calculate at the same time. `concurrent.futures` starts a pool of threads or of processes, and both are used the same way.

```python
from concurrent.futures import ProcessPoolExecutor, ThreadPoolExecutor
from os import getpid


def add_squares(limit):
    return sum(n * n for n in range(limit)), getpid()


if __name__ == "__main__":
    for pool_type in [ThreadPoolExecutor, ProcessPoolExecutor]:
        with pool_type(max_workers=2) as pool:
            results = list(pool.map(add_squares, [1_000, 2_000]))
        print([total for total, _ in results])
        print("all in this process:", all(pid == getpid() for _, pid in results))
```

```output
[332833500, 2664667000]
all in this process: True
[332833500, 2664667000]
all in this process: False
```

Processes cost more. Each takes time to start and memory of its own. They share no variables, so arguments and results are copied from one to the other with `pickle`, and a lambda can't be sent at all. For a small calculation, that takes longer than the calculation itself.

The line `if __name__ == "__main__":` is needed. A new process may import your file to find the function, and without that line it would try to start processes too.

## asyncio for a lot of waiting

A function made with `async def` is a **coroutine function**. Calling it runs none of its code, and returns a **coroutine**. An **event loop** runs coroutines on one thread. When one waits at an `await`, the loop goes on with another.

```python
import asyncio


async def fetch(city, seconds):
    print("ask for", city)
    await asyncio.sleep(seconds)
    print("got", city)
    return city.upper()


async def main():
    async with asyncio.TaskGroup() as group:
        oslo = group.create_task(fetch("Oslo", 0.2))
        rome = group.create_task(fetch("Rome", 0.1))
    print(oslo.result(), rome.result())


asyncio.run(main())
```

```output
ask for Oslo
ask for Rome
got Rome
got Oslo
OSLO ROME
```

`asyncio.sleep` stands in for a slow service. Both requests are on their way at the same time, so this takes as long as the slower one. Two lines with `await fetch(...)` would run one after the other.

The `TaskGroup` waits for all its tasks. If one of them fails, it cancels the rest and raises an `ExceptionGroup`. `asyncio.gather` is older, and lets the others keep running.

A waiting task needs much less memory than a thread, so one process can keep thousands of connections open. The price is that everything the task calls has to cooperate.

## One blocking call stops everything

The event loop can only switch at an `await`, and only if what you wait for isn't ready yet. A call that blocks, such as `time.sleep` or a database library without async support, holds up every other task.

```python
import asyncio
import time


async def report(name, pause):
    for part in [1, 2]:
        print(name, part)
        await pause()


async def blocking_pause():
    time.sleep(0.05)


async def async_pause():
    await asyncio.sleep(0.05)


async def main():
    for pause in [blocking_pause, async_pause]:
        print(pause.__name__)
        await asyncio.gather(report("  a", pause), report("  b", pause))


asyncio.run(main())
```

```output
blocking_pause
  a 1
  a 2
  b 1
  b 2
async_pause
  a 1
  b 1
  a 2
  b 2
```

With the blocking pause, `b` doesn't get a turn until `a` is done. In a web server, that means one slow request delays all the others. Use a library made for asyncio, or run the call in a thread with `await asyncio.to_thread(function)`. For a long calculation, use a process pool, because a thread would compete with the event loop for the GIL.

Cheap tasks can also be too many. A thousand of them that all need the database wait for the same few connections, or overload the service they call. An `asyncio.Semaphore` limits how many run at once.

A race condition can still happen. Between two `await`s nobody interrupts you, but whatever you read before an `await` may have changed after it.

## How to choose

| The work                  | Use               | Why                                     |
| ------------------------- | ----------------- | --------------------------------------- |
| Long calculations         | Processes         | Each has its own GIL                    |
| Waiting, for a few things | A pool of threads | Works with ordinary, blocking libraries |
| Waiting, for thousands    | asyncio           | A waiting task is cheap                 |

Web servers often combine them: several processes, to use all cores, and threads or an event loop in each. The processes share no memory, so a variable has a different value in each one. That's fine for a [cache](/#/lessons/system-caching) whose copies may disagree for a while. A count, or anything else that has to agree, belongs in a database or in Redis.

## Explain it

Answer out loud before you open the points: **what is the GIL, and when do threads help in spite of it?**

<details>
<summary>What a good answer covers</summary>

- It's a lock in CPython that lets only one thread run Python code at a time.
- So threads don't speed up calculations. Use processes, because each has a GIL of its own.
- It's released while a thread waits for a network or a disk. That's why threads help with I/O-bound work.
- It doesn't make your code thread-safe. `count += 1` is several steps, so it still needs a lock.
- There's also a free-threaded build without the GIL. It isn't the default.

</details>
