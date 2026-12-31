> A **container** is one or more processes that the operating system isolates from the rest of the machine. It has a file system of its own, and there can be a limit on the memory and the processor time that it uses.

A program needs more than its own code. It needs the right version of Node.js or Java, a few system libraries, and some files in the right places. When one of them is different on a server, code that works on your laptop can fail there. A container brings all of them along, so what you tested is also what runs in production.

Two things are still different there. A container in production can be stopped and replaced at any time, and it often has less memory and processor time than the same program gets on your laptop. Both affect how you write the program.

## An image and its containers

An **image** is a read-only package with a program and everything it needs to run: the runtime, the libraries and the files. You describe how to build it in a `Dockerfile` and upload the result to a **registry**. Servers download it from there, and each of them can start any number of containers from it.

An image never changes, so the one that passed your tests can be the one you release. Its name can be moved to another image, though. So give each version a **tag** of its own, such as `shop:1.42`, and don't use a tag twice. Also keep everything out of the image that differs between testing and production, such as the URL of the database. Give the container those settings when it starts, for example as environment variables. Passwords and keys don't belong in the image either, because everybody who can download it can read them.

A **virtual machine** isolates programs too, but it acts as a whole computer and runs an operating system of its own. That includes the **kernel**, the core of an operating system, which controls the hardware and starts processes. All containers on a machine share that machine's kernel. A container has nothing to boot, so it starts about as fast as the program in it and adds little memory of its own. The isolation is weaker, though, because a security hole in the kernel can let a program in one container reach all the others.

## What's lost when a container is replaced

Each container gets a layer of its own on top of the image, and whatever the program writes to its file system goes there. When the container is removed, so is that layer. The next one starts from the image again, without the pictures that people uploaded and without the log file.

Every release replaces all of the containers. A platform such as Kubernetes, which runs containers on many machines, also replaces one when its program crashes or its machine fails. So put whatever has to last somewhere else: in a database, in object storage, or in a **persistent volume**, which is storage that's still there when the container is gone. Write logs to standard output, where the platform can collect them. The same rule lets an application run on several servers behind a [load balancer](/lessons/system-load-balancing): keep the servers stateless.

## Over the memory limit, the program is killed

When a container needs more memory than its limit and there's nothing to free, the kernel kills a process in it. If your program is the only one, that's your program. The code can't catch this, and it can't write a last line to the log. What's left is the exit code 137, which is 128 plus 9, the number of the signal that ended the process, `SIGKILL`. Kubernetes gives the reason as `OOMKilled`, for "out of memory". So when a log ends in the middle of normal work, look at how the container stopped.

A program can also reach a limit of its own first. Java and Node.js both limit their heap, which is the memory for a program's objects. Java's default is a quarter of the container's memory. With a limit of 512 MB, your objects get 128 MB, and you can get an `OutOfMemoryError` while much of the container's memory is unused. Set the size of the heap yourself, and leave room for what isn't in it, such as the stacks of the threads. If the objects then need too much, you get an error message that says so.

## Over the processor limit, the program has to wait

A program that uses too much processor time doesn't have to be killed, because it can be paused. The kernel counts the time in periods, which are 100 ms long by default. A container with a limit of half a processor may use 50 ms in each period. After that it has to wait for the next one, which is called **CPU throttling**.

The website of a print shop draws a preview of each poster that a customer designs. A preview takes 120 ms of processor time and has a thread of its own. The example calculates how long the customers wait if the work starts together with a new period:

```ts
const period = 100; // ms

function timeToFinish(previews: number, limit: number): number {
  const quota = period * limit; // for all threads together
  let left = previews * 120;
  let quotaLeft = 0;
  let now = 0;
  while (left > 0) {
    if (now % period === 0) quotaLeft = quota;
    const used = Math.min(previews, quotaLeft, left); // at most 1 ms per thread
    quotaLeft -= used;
    left -= used;
    now += 1;
  }
  return now;
}

for (const limit of [1, 0.5, 0.25]) {
  console.log(`1 preview, limit of ${limit}: ${timeToFinish(1, limit)} ms`);
}
console.log(`4 previews at once, limit of 1: ${timeToFinish(4, 1)} ms`);
```

```output
1 preview, limit of 1: 120 ms
1 preview, limit of 0.5: 220 ms
1 preview, limit of 0.25: 420 ms
4 previews at once, limit of 1: 420 ms
```

With half a processor, the preview takes 220 ms: 50 ms of work, 50 ms of waiting, the same again, and the last 20 ms. If the work starts in the middle of a period, the next quota comes sooner, and it takes between 170 and 220 ms. A chart of the average hides this. With one preview a second, the container uses 120 of the 500 ms that it's allowed, which is 24%, and still every customer waits longer. The kernel also counts how often a container was throttled, so put that number on the chart.

The threads of a container share its quota. Four previews at once use up the 100 ms of a whole processor in the first 25 ms, and then all four wait for the other 75. Drawn one after the other, they'd be done after 120, 240, 360 and 480 ms, so three of the four customers would get theirs sooner.

So check how your program decides how many threads to start. In Node.js, `os.cpus().length` counts all processors of the machine, even if the container may use only one of them. `os.availableParallelism()` takes the limit into account in Node.js 24, but not in version 20. Print its result inside your container before you rely on it, or set the number of threads yourself. Java takes the limit into account by itself.

## Trade-offs

- **How much to ask for.** In Kubernetes, you give each container two numbers. The **request** is what it needs, and Kubernetes chooses a machine that has that much left. The **limit** is the most it may use. If the requests are too high, you pay for machines that do little. If they're too low, too many containers end up on one machine.
- **Whether to limit the processor at all.** Without a limit, a container can also use the time that the others leave. With one, its speed depends less on what else is running, so your tests tell you more about production. Always limit the memory, because a program that leaks can otherwise take down the others on its machine.
- **How large the image is.** A small one downloads faster and has fewer libraries that need security updates. It may also lack the tools that you'd like to have when you look for a problem in a running container.
- **How much isolation you need.** For your own programs, a container is enough. If you run code that strangers send you, put a virtual machine around it.
- **Whether you need containers yet.** One application on one server works without them. They're worth it once several people, servers or applications need the same setup.

**Try it:** give the four previews a limit of 2, then 3 and then 4. Why do the customers still wait a little longer at 3?

## Explain it

Answer out loud before you open the points: **how does a container differ from a virtual machine, and what happens to a program that reaches the limits of its container?**

<details>
<summary>What a good answer covers</summary>

- A virtual machine runs an operating system of its own, with its own kernel. Containers share the kernel of their machine.
- That's why containers start faster and need less memory, and why their isolation is weaker.
- Over the memory limit, the kernel kills the program. The exit code is 137, and the log just ends. If the program reaches the limit of its own heap first, there's an error message.
- Over the processor limit, the program is paused until the next period. It gets slower, and no error names the cause.
- All threads share that quota. With more busy threads than processors, each one waits longer.
- What the program wrote to its own file system is lost when the container is replaced.

</details>
