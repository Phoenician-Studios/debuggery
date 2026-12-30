> **Concurrency** is the ability of a program to have several tasks in progress during the same period. Python has three common ways to do it: **threads** share the memory of one process, **processes** each have their own, and **asyncio** runs many tasks on a single thread.

Choosing the wrong one costs you the whole benefit. Threads don't make a calculation faster in standard Python, and a single blocking call can stop an asyncio server for everyone.

So start with what the task spends its time on. An **I/O-bound** task mostly waits for a network, a disk or a database. A **CPU-bound** task mostly calculates.

## The GIL

The **global interpreter lock** (GIL) is a lock inside CPython, the standard implementation of Python. It lets only one thread run Python code at a time. It protects Python's own data, such as an object's reference count, which says how many references to it exist.

- **Threads don't make a calculation faster.** Two threads that calculate take turns, even on a machine with eight cores.
- **Threads do help with waiting.** A thread releases the GIL while it waits for a network or a disk, so the others can go on. Some libraries written in C, such as NumPy, also release it during long calculations.

There are two newer ways around it:

- **Free-threaded Python** is a second build without the GIL, officially supported since Python 3.14. Its threads can calculate on several cores at the same time. It isn't the default, and code that uses one thread is a little slower in it.
- **Several interpreters in one process,** each with a GIL of its own, are available through `InterpreterPoolExecutor` since Python 3.14.

## Threads still need locks

The GIL protects Python's data, not yours. `visits += 1` looks like one step, but it's three: read, add and store. If two threads both read 5 before either of them stores its result, both store 6, and one visit is lost.

Python doesn't promise when it switches between threads. The mistake may never show up in your tests and still happen in production. This example forces the bad order with a `Barrier`, which makes each thread wait until the other has read the number too:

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


for count in [count_visit, count_visit_safely]:
    visits = 5
    threads = [Thread(target=count) for _ in range(2)]
    for thread in threads:
        thread.start()
    for thread in threads:
        thread.join()
    print(f"{count.__name__}: 5 visits became {visits}")
```

```output
count_visit: 5 visits became 6
count_visit_safely: 5 visits became 7
```

This is a **race condition**: the result depends on the order in which the threads' steps happen to run, which the code doesn't control. A `Lock` lets only one thread at a time into the `with` block, so nobody can read the number while someone else is changing it. To pass work from one thread to another, use a `queue.Queue`, which does its own locking.

## Processes for calculations

Every process has its own interpreter with its own GIL, so several can calculate at the same instant on different cores, which is called **parallelism**. `concurrent.futures` gives you a pool of threads or a pool of processes, and you use both in the same way. Here each pool gets two sums to calculate, and each task also reports which process it ran in:

```python
from concurrent.futures import ProcessPoolExecutor, ThreadPoolExecutor
from os import getpid


def add_squares(limit):
    return sum(n * n for n in range(limit)), getpid()


if __name__ == "__main__":
    for pool_type in [ThreadPoolExecutor, ProcessPoolExecutor]:
        with pool_type(max_workers=2) as pool:
            results = list(pool.map(add_squares, [1_000, 2_000]))
        print(pool_type.__name__)
        print("  Sums:", [total for total, _ in results])
        print("  In this process:", all(pid == getpid() for _, pid in results))
```

```output
ThreadPoolExecutor
  Sums: [332833500, 2664667000]
  In this process: True
ProcessPoolExecutor
  Sums: [332833500, 2664667000]
  In this process: False
```

Processes cost more than threads. Each one takes time to start and needs memory of its own. They don't share variables, so Python copies the arguments and the results from one to the other with `pickle`. For a small calculation, the copying can take longer than the work itself.

Don't leave out `if __name__ == "__main__":`. A new process may import your file to find the function, and without that line it would try to start processes as well.

## asyncio for a lot of waiting

A function that you write with `async def` is a **coroutine function**. Calling it runs none of its code, and returns a **coroutine**. An **event loop** runs coroutines on a single thread. When one of them has to wait at an `await`, the loop goes on with another.

This program asks a weather service about two cities. `asyncio.sleep` takes the place of the request:

```python
import asyncio


async def fetch_weather(city, seconds):
    print("Ask for", city)
    await asyncio.sleep(seconds)
    print("Got", city)
    return f"{city}: sunny"


async def main():
    async with asyncio.TaskGroup() as group:
        oslo = group.create_task(fetch_weather("Oslo", 0.2))
        rome = group.create_task(fetch_weather("Rome", 0.1))
    print([oslo.result(), rome.result()])


asyncio.run(main())
```

```output
Ask for Oslo
Ask for Rome
Got Rome
Got Oslo
['Oslo: sunny', 'Rome: sunny']
```

Both requests are on their way at the same time, so this takes as long as the slower one. If you wrote `await fetch_weather(...)` twice, the second request would start only after the first had finished.

The `TaskGroup` waits for all its tasks. If one fails, it cancels the others and raises an `ExceptionGroup`. You'll also see `asyncio.gather`, which is older and lets the others keep running.

A waiting task needs much less memory than a thread, so one process can keep thousands of connections open.

## One blocking call stops everything

The event loop can only go on with another task when the current one waits at an `await`. A call that blocks the thread, such as `time.sleep` or a database library without async support, holds up every other task. This program copies two folders at the same time, each in two parts, once with each kind of pause:

```python
import asyncio
import time


async def copy(folder, pause):
    for part in [1, 2]:
        print(f"  {folder}, part {part}")
        await pause()


async def blocking_pause():
    time.sleep(0.05)


async def async_pause():
    await asyncio.sleep(0.05)


async def main():
    for pause in [blocking_pause, async_pause]:
        print(pause.__name__)
        await asyncio.gather(copy("photos", pause), copy("videos", pause))


asyncio.run(main())
```

```output
blocking_pause
  photos, part 1
  photos, part 2
  videos, part 1
  videos, part 2
async_pause
  photos, part 1
  videos, part 1
  photos, part 2
  videos, part 2
```

With the blocking pause, the videos have to wait until all the photos are done. In a web server, one slow request would delay all the others. Use a library made for asyncio, or run the call in a thread with `await asyncio.to_thread(function)`. For a long calculation, use a pool of processes, because a thread would compete with the event loop for the GIL.

Two more things can go wrong when tasks are this cheap:

- **Too many at once.** A thousand tasks that all need the database wait for the same few connections, or overload the service that they call. An `asyncio.Semaphore` limits how many run at the same time.
- **Race conditions.** Nobody interrupts your code between two `await`s, but whatever you read before an `await` may have changed after it.

## How to choose

| The work                  | Use               | Why                                     |
| ------------------------- | ----------------- | --------------------------------------- |
| Long calculations         | Processes         | Each has its own GIL                    |
| Waiting, for a few things | A pool of threads | Works with ordinary, blocking libraries |
| Waiting, for thousands    | asyncio           | A waiting task is cheap                 |

Web servers often combine them: several processes to use all the cores, and threads or an event loop in each. The processes don't share memory, so each has its own copy of every variable. That's fine for a [cache](/lessons/system-caching) whose copies may disagree for a while. A count, or anything else that has to agree, belongs in a database or in Redis.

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
