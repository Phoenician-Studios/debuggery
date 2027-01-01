# Glossary

The words we use in code, copy, tickets and pull requests. Each entry lists words to avoid. When a change needs a new word, or finds two words for one thing, it settles that here in the same pull request.

## The site

**Arcade**: the Debuggery site as a whole. It started as a set of short games, and now has Incidents, Labs, Problems and Lessons too. In copy, say Debuggery or the site. _Avoid:_ platform, app.

**Practice menu**: the part of the menu with everything there is to solve: Bug Hunt, Incidents, Code review, Problems and Labs. On screen it says _Practice_. In text about the site, say the Practice menu, because Practice alone is a way to play a Level. _Avoid:_ games, activities.

**Labs**: the section of the site where the Blueprints are. The player sees the word lab, and the code says Blueprint.

**Learn**: the section of the site for reading. It lists every Track, and leads to the Problems, which have a section of their own. _Avoid:_ Resources, academy.

**Feedback**: what a visitor sends us about the site from the feedback form. If there's something to do about it, it becomes a ticket. An Admin marks a message as handled once it's been dealt with. _Avoid:_ Bug report (that's part of a Level), review, contact form.

**Inbox notice**: the email that tells the owner how many new messages are waiting in admin and how many accounts need a look, at most once an hour. It never says what's in a message ([0057](docs/adr/0057-an-email-says-that-messages-arrived.md)) or whose account it is ([0081](docs/adr/0081-an-email-says-an-account-needs-a-look.md)). _Avoid:_ alert (an Incident opens with one), notification, digest.

**Admin**: an account that can open the site's own pages at `#/admin`, because it's on the list in the site's settings ([0053](docs/adr/0053-only-listed-accounts-open-admin.md)). The pages are called admin too. _Avoid:_ owner, superuser, moderator.

**Play**: one start or one solve of a Level, Incident, Code review, Problem or lab, counted once per browser. It takes an account ([0080](docs/adr/0080-playing-takes-an-account.md)). We keep daily totals, and when each account first did it ([0078](docs/adr/0078-admin-shows-what-an-account-does.md)). _Avoid:_ event, session, conversion.

**Refused request**: a request from an account that the API turned down because it was one too many, too large, or not something our pages send. Admin shows how many there were each day. _Avoid:_ attack, violation (most need a look before they're called that), error.

**Standing**: what an admin lets an account do: active, read-only or blocked ([0079](docs/adr/0079-an-admin-can-limit-or-block-an-account.md)). To limit an account is to make it read-only. _Avoid:_ status (that's whether progress is saved), ban, suspend, role.

**Next step**: the one thing a finished page suggests doing next, on its cream button. It's the next item in the same list, or something elsewhere on the site after the last one. On screen the heading says _What's next_. _Avoid:_ recommendation, up next.

**Player progress**: what the player has started and finished, for every kind of item on the site. Each feature saves its own part and decides what done means there. In code, one module of the same name says it for all of them. An account keeps only the scores, the opened Galaxies and the solved Problems. A reset deletes all of it ([0044](docs/adr/0044-a-reset-lists-what-it-keeps.md)). _Avoid:_ history, stats, Play (that's a count).

**Chosen name**: what a player wants to be called on the site, up to 30 characters. Without one, the site shows their GitHub username or their first name from Google. Only the player sees it ([0054](docs/adr/0054-players-choose-a-name-and-an-avatar.md)). On screen the label is _Name_. _Avoid:_ display name, nickname, username (that's the one from GitHub or Google).

**Setting**: a choice about how the site works for a player, such as the map or the list, that counts beyond the page it's made on. It stays in the browser, and a reset leaves it alone ([0059](docs/adr/0059-settings-have-one-page.md)). _Avoid:_ preference, option (that's a Fix option).

**Continue**: the page that leads somebody back to what they were doing, at `#/continue`. It has one card: an interview plan if there is one, or else what was open last or what comes next. A signed-in player is greeted by name there, and nobody else is ([0082](docs/adr/0082-the-home-page-is-the-same-for-everyone.md)). _Avoid:_ home, account home (the home page is the landing page, for everyone), dashboard.

**Profile**: the signed-in player's own page: their name and avatar, and how much of everything they've finished. Only they can open it ([0063](docs/adr/0063-a-profile-shows-what-a-player-has-done.md)). In code, a `Profile` is only the name and avatar that get saved. _Avoid:_ account page, dashboard.

**Avatar**: the small picture beside a player's name, picked from our own set. _Avoid:_ photo, profile picture, icon.

**Crash**: our own code breaking in a visitor's browser. An error in code the player wrote isn't one. _Avoid:_ bug (that's in a Level), incident, exception.

**Runner**: the part of the site that runs the player's code and its tests in their own browser. A query runs on PostgreSQL there ([0070](docs/adr/0070-problems-in-sql-run-on-postgresql.md)).

**Concept**: an idea that Lessons, Problems, Levels and Incidents are tagged with, the main one first, such as Closures. _Avoid:_ topic (a Level's topics decide where its Star goes), tag.

**Skill**: one of the areas an engineer gets better at, such as Databases. Every Concept belongs to one, and an item trains the Skill of its first Concept. _Avoid:_ category, competency.

**Pattern**: what people call the idea behind a Problem, or the bug in a Level or the idea behind it, such as Debouncing, Off-by-one error or LRU cache, with a one-sentence definition. Only names from official docs, a textbook or a catalog such as CWE. The player sees it after solving or giving up. After a Problem, the label is _Pattern_. After a Level, it's _Term to know_, because a name such as LRU cache isn't a kind of bug. _Avoid:_ Concept (that's what an item is tagged with), topic.

## Bug Hunt

**Game**: one way of playing inside the Arcade, such as Bug Hunt. _Avoid:_ mode (that word is for Quick mode and Workbench).

**Bug Hunt**: the game where you track down a real bug in a short program.

**Level**: one puzzle in a game: a small runnable project with one bug, its Bug report, Probes, Fix options and an explanation. On screen, call it a bug. _Avoid:_ challenge, kata, exercise.

**Public name**: what a Level is called in its address, such as `every-other-coupon`. It says what somebody noticed, because people share addresses and most ids name the bug. _Avoid:_ slug, title.

**Bug report**: what a user or teammate saw go wrong, written the way they would file it. It describes symptoms, never the cause. The list of Levels shows its first sentence alone, so that sentence says what goes wrong.

**Probe**: a point in a Level's code where the player can look at what really happened, such as a variable's value or how many queries had run. Using one costs points in a scored round. On screen the button says _Inspect_, the word debuggers use, and the list of them beside the code is called _Values from the run_. _Avoid:_ hint (a probe shows facts, not advice).

**Hit**: one time the program passed a Probe while it was recorded. A Probe can have zero, one or many Hits, each with a step number so their order is visible.

**Recording**: the file CI writes for each Level after running its real code: the code to show, every Probe's Hits and the Fix options, plus the project and its tests on Levels that run in the browser. The game only ever plays back Recordings. _Avoid:_ snapshot, fixture.

**Fault**: the line where the bug is. The player names it before choosing a fix. Other lines that are part of the same mistake can count too: its _accepted lines_.

**Lead**: a wrong line in a Level or an Incident that a good engineer might well suspect. It gets a reply of its own and costs less than other wrong lines.

**Fix option**: one of the fixes offered in Quick mode. Exactly one is correct. The others are near-misses that CI has proven still fail.

**Written fix**: the faulty file as the player rewrote it in Quick mode, on JavaScript and TypeScript Levels. It solves the Level when it passes the Visible and Hidden tests in the browser. _Avoid:_ custom fix, own fix, submission.

**Reference fix**: the correct Fix option, shown with the best-practice notes after a Level is solved.

**Visible test**: the test a Level ships with. It reproduces the Bug report and fails until the bug is fixed. On screen, write it in lower case.

**Hidden test**: a test whose code the player doesn't see, used to check that a fix or a solution is right and not only that it makes the Visible test pass. In a Problem and an Incident its name is shown, so a failure says what to think about. On screen, write it in lower case.

**Quick mode**: playing a Level in the browser with Probes, then a Fix option or a Written fix. Trains diagnosis.

**Practice**: playing a Level in Quick mode with nothing scored. Probes and wrong guesses are free, and solving it still lights the Star. _Avoid:_ easy mode, training.

**Scored round**: playing a Level in Quick mode for a best score out of 100. _Avoid:_ challenge, ranked.

**Workbench**: playing a Level in your own editor: you write the fix and a regression test, then check it against the Hidden tests. Trains the live-coding loop.

**Round**: a small app played in the Workbench like a technical interview on a real codebase: a brief with several Bug reports and a feature to build, an hour on the clock, and Hidden tests for each task. Not a Level, and not on the map. _Avoid:_ challenge, take-home, kata.

**Reference solution**: a Round's own answer, shown as a diff with a note on each task once every task passes or the player gives up.

## The map

**Galaxy**: all the Levels for one language, or two that belong together. _Avoid:_ world, track, course.

**Constellation**: the Levels in a Galaxy that are about the same kind of problem, such as Async. _Avoid:_ category, chapter.

**Star**: a Level's place on the map. It's _lit_ once the Level is solved, and the page says "solved". Its color, size and rays show the Level's difficulty: blue-white for easy, gold for medium, red for hard.

**Signal**: an Incident's place on the map, outside every Galaxy. It sends out rings until the Incident is resolved. The map has ten spots, so the eleventh Incident shares one with the first and shows up once that one is resolved, and so on. _Avoid:_ star, alert (that's the message an Incident opens with).

**Star index**: the list beside the map, with every link the map has. _Avoid:_ sidebar, menu.

**Level list**: every Level in one list, to search and filter. The other way to see Bug Hunt besides the map. _Avoid:_ catalog, table, Star index (that's the list beside the map).

## Incidents

**Incident**: something going wrong on a live service, played from its alert. The player reads the Evidence, finds the Fault, picks a fix and picks a Prevention. Not a Level, and it opens no Galaxy. _Avoid:_ outage, scenario (that's the script that records one).

**Evidence**: what an Incident gives the player to look through: logs, database tables, sometimes query plans, recent deploys and code. Reading it is free. CI records the logs, tables and plans by running the code.

**Pin**: a log line, row or deploy the player keeps beside the steps. Pins are never scored.

**Trail**: everything in an Incident's Evidence that mentions the name the player follows and has a time, in order. It never says what matters. _Avoid:_ timeline (that's the debrief's account of what happened).

**Prevention**: a change that would stop an Incident happening again, or catch it sooner. Several can be worth doing, so each one explains its trade-off.

## Code reviews

**Code review**: a colleague's pull request to read, comment on, and approve or request changes to. The player then compares it with what a senior reviewer would write. Not a Level, and not on the map. In code it's a `Review`. _Avoid:_ PR game, audit, and Feedback (that's what visitors send us).

**Planted problem**: something in a Code review's pull request that a good reviewer would mention. CI proves each one is real, unless it's a nit. In code it's a `point`. _Avoid:_ Fault (a Level or an Incident has one), mistake, trap.

**Decoy**: a line in a Code review that looks wrong and is right, with a Hidden test that shows it. _Avoid:_ Lead (that one is wrong and only not the cause), trick.

**Comment kind**: what a comment in a Code review is about: correctness, security, performance, a missing test or taste. The player picks one for every comment.

**Severity**: whether a merge should wait for a comment, in the words reviewers use: _blocking_, _non-blocking_ or _nit_. A nit is something small that the author can ignore. _Avoid:_ priority, difficulty.

## Problems and Lessons

**Problem**: a function to write yourself in TypeScript, or a query in SQL, with a short brief, starter code and tests. The solution of a function can also be there in Java and Python, to read. Bug Hunt has Levels; the Problems page has Problems. _Avoid:_ challenge, kata, exercise.

**Near-miss**: a believable wrong solution to a Problem, kept in the repo to prove that the tests catch it.

**Lesson**: a short read about one idea, with examples that show what they print. The player can change and run the examples about JavaScript and TypeScript, debugging, math, system design, software architecture and AI engineering. A Lesson never uses or names a Level, though it can lead to one that it explains ([0033](docs/adr/0033-solved-bugs-lead-to-lessons.md)). Most Lessons are in one language. When two share a text, the same Lesson in another language is a switch away, and in some only the examples change with the language ([0069](docs/adr/0069-a-lesson-can-change-only-its-code.md)). _Avoid:_ tutorial, course, post.

**Shared text**: what a Lesson says that's true in TypeScript, Java and Python alike. It's written once, and each language adds its own parts ([0066](docs/adr/0066-languages-can-share-a-lesson.md)). _Avoid:_ template, common text.

**Explain it**: the interview question at the end of a Lesson or a data structure page, with the points of a good answer folded away. The reader answers out loud first. _Avoid:_ quiz, exercise, flashcard.

**Track**: the Lessons or other pages about one subject, such as Java or data structures, in the order to read them. On the Learn page, call it a subject. _Avoid:_ category, course, module.

**Path**: pages from any Track, and things to solve, in the order that teaches one thing people do at work, such as being on call. It ends in an incident, a code review or a lab. A Track stays in one subject, and an Interview plan follows a date ([0075](docs/adr/0075-a-path-goes-across-tracks-to-one-skill.md)). Somebody is "on" the Path they last followed a page from, and its pages lead to each other ([0076](docs/adr/0076-pages-follow-the-path-somebody-is-on.md)). _Avoid:_ course, roadmap, career path (it promises no job).

**Category**: a group of Tracks on the Learn page, such as Languages or Frameworks. _Avoid:_ section, topic.

**Stage**: a step in a Track, with a line on what the reader can do after it. Every Lesson belongs to one. Nothing is locked. _Avoid:_ level, chapter, unit.

**Depth**: how far a Stage or a data structure page goes into its subject: _basics_ is where the subject starts, _everyday_ is what most work with it needs, and _deep_ is for when the usual way isn't enough. On screen they're Basics, Intermediate and Advanced. It rates the material and never the reader. _Avoid:_ level (that's a puzzle), difficulty (a Level or a Problem has one), beginner, expert.

**Walkthrough**: a drawing that changes one step at a time, with a sentence for each step and Back and Next buttons. Any page can show one. _Avoid:_ animation, slideshow.

**Experiment**: a small model inside a Lesson. The reader changes a few settings and the result follows at once. _Avoid:_ simulation, demo, widget. A Blueprint is bigger: it has targets, and it can be solved.

**Data structure page**: a page that explains one data structure or algorithm once and shows its code in TypeScript, Java or Python. In code it's a `Topic`. _Avoid:_ lesson (that's about one idea, and has no costs or Builds).

**Big O page**: a page about working out and comparing what code costs. It's a `Topic` of the kind `cost`, with examples where a data structure page has ways to build it. _Avoid:_ complexity page.

**Build**: one way to make a data structure or write an algorithm yourself, such as a queue made of two stacks. Every data structure page has at least two.

**Language switch**: the bar on a lesson, a data structure page or a Problem's solution that changes the language of its code. It also changes the reader's language. _Avoid:_ tabs, slider.

**Your language**: the setting for the language a reader wants to see, TypeScript, Java or Python, wherever there's a choice. In text about the site, it's the reader's language. A Problem is still written in TypeScript or SQL, and Bug Hunt doesn't follow it ([0068](docs/adr/0068-one-language-for-the-whole-site.md)). _Avoid:_ preferred language, default language.

## System design and interviews

**Blueprint**: a system design problem you can run. The player repairs a weak design, a simulation plays a Rush against it, and the results show what broke. Not a Level, not scored, and it opens no Galaxy. _Avoid:_ diagram, simulation (that's the part that plays the Rush), Problem (those are code).

**Design step**: one of the five steps for working through any system design: requirements, rough numbers, API and data, overall design, bottlenecks and trade-offs. A Lesson teaches them, and a Blueprint is worked through in them. _Avoid:_ phase, stage (a Track has those), framework (in copy).

**Rush**: the busy time a Blueprint plays against a design, such as an opening night. Every Blueprint has two, and the second is busier, with something breaking in the middle. The player sees its own name, such as the evening or the second night. _Avoid:_ round (that's a Workbench interview), load test.

**Own crowd**: a Rush the player makes up, to find where a design stops working. In the ticket sale they set how many people come, how fast, and whether a server stops. It never solves the Blueprint ([0067](docs/adr/0067-an-own-crowd-never-counts.md)). _Avoid:_ custom Rush, sandbox, workload (in copy).

**Run**: one Rush played against one design. The player can compare the latest Run with an earlier one of the same Rush, or start again from its design.

**Target**: something a Blueprint's design has to manage, such as responding to 99 of 100 requests within 2 seconds. A Blueprint is solved when one design meets every Target in both of its own Rushes. _Avoid:_ goal.

**System design interview**: an open system design question that the player answers in their own words, a Design step at a time, and then compares with a good answer. Nothing is scored or solved. _Avoid:_ practice interview (too close to the page's name), mock interview, quiz, interview round (that's in the Workbench).

**Interview practice**: the page with every "Explain it" question, asked one at a time, the System design interviews, and links to the Problems and Code reviews. The menu calls it _Interviews_, which fits on a phone. _Avoid:_ flashcards, quiz.

**Interview plan**: what to do each day until an interview, made from the kind of job, the language or framework, the days left and the time a day. _Avoid:_ course, schedule (it has no dates), path (that's for a skill, whenever somebody has time).

## Words we teach

Ordinary software terms where the site once used two words for one thing, or where the exact word matters. We use the one in the official documentation, so that a reader can repeat a sentence from the site in an interview or at work. American spelling throughout: canceled, color, behavior, acknowledgment, afterward, gotten, and anymore as one word.

**Response**: what a server sends back for a request. It _responds with_ or _returns_ a status. This is the word in the HTTP standard. People, interviewers and database queries have answers. _Avoid:_ answer, reply.

**Result**: what a function or a method returns, what a promise is fulfilled with, and what a cache keeps of it. A request gets a response, and a call gets a result. _Avoid:_ answer.

**Throw and reject**: a function throws an error, and a promise rejects with one. An `async` function that throws returns a promise that rejects. _Avoid:_ refuse, for either of them.

**Attempt and retry**: an attempt is one call, the first one included. A retry is an attempt that follows a failed one, so three attempts are at most two retries.

**String**: a value that holds text, in every language the site teaches. A setting, a cell of a CSV file and a JSON key are strings. _Avoid:_ a text, a piece of text.

**Index**: the number that selects an item in an array, a list or a string, counted from 0. It's the word in the documentation of all three languages, and in their errors (`IndexError`, `IndexOutOfBoundsException`). A cell of a grid or a place in a line of people still has a position. _Avoid:_ position, for an index.

**Integer**: a number without a fractional part, such as -2, 0 or 7. A text for beginners may say once that it's a whole number. _Avoid:_ whole number, as the word a text keeps using.

**Subtree**: a node of a tree together with everything below it. A node of a binary tree has a left subtree and a right subtree. _Avoid:_ branch, side.

**Edge**: what joins two nodes of a graph. Two nodes that share an edge are neighbors. Two nodes are connected when there's a path between them, however long, so code that asks about a single edge is called `hasEdge`. _Avoid:_ connection, for an edge; connected, for neighbors.

**Level**: the nodes that are the same number of steps away from the start of a breadth-first search, and the nodes at the same depth of a tree. _Avoid:_ ring.

**Optimistic locking**: saving only if the record still has the version that was read, and refusing the save otherwise. Also called optimistic concurrency control. Say both the first time.

**URL**: where something is on the web. _Avoid:_ address. That's fine for the browser's address bar, email and IP addresses.

**Re-render**: React rendering a component again, because its state, its parent or a context changed. React's documentation uses it as a noun and a verb. _Avoid:_ render again, redraw.

**Job, task and microtask**: a job is any callback that waits for the event loop. The browser keeps two kinds. Timers, clicks and network events are tasks, and what follows an `await` or a `.then` is a microtask. _Avoid:_ macrotask, except to say that others use it.

**Producer and consumer**: the program that puts messages in a queue, and the one that processes them. A worker is a consumer that does the work in the background.

**Message broker**: the program that runs message queues and delivers the messages, to one consumer or a copy to each of several. _Avoid:_ queue for the program itself.

**Dead-letter queue**: where a message goes after it has failed too many times. With the hyphen, as AWS and Azure write it.

**Cursor-based pagination**: loading a list in pages, where the server returns a marker with each page, the cursor, and the client sends it back to get the next one. With keyset pagination, the cursor holds the sort values of the last item. With offset pagination, the client says how many items to skip. _Avoid:_ cursor pagination, infinite scroll (that's what the screen does).

**Stub, fake, mock and spy**: the kinds of test double. A stub returns fixed values, a fake works in a simple way, and a mock is checked for how it was called. A spy records its calls while the real function still runs. Mockito says mock for a stub as well, so make clear which one is meant.

**Module**: a part of a program with a boundary around it, such as a class, a package or a whole service. What it lets the others use is its _interface_, or _public interface_ where the rest is enforced to be private. _Avoid:_ component (React and Angular have those).

**Coupling and cohesion**: how much modules depend on each other, and how much the parts inside one belong together. Coupling is _loose_ or _tight_, and cohesion is _high_ or _low_. Between services there are two kinds. With _runtime coupling_ one needs the other to be running, and with _design-time coupling_ they have to change together. _Avoid:_ temporal coupling, because it has several meanings.

**Monolith**: an application that's built and deployed as a single unit, however good or old its code is. A _modular monolith_ is one whose modules only use each other through their public interfaces. _Avoid:_ monolith for code that's hard to change.

**Microservices**: an architectural style in which small services own their data and can be deployed independently. Services that can only be released together are a _distributed monolith_.

**Back-of-the-envelope estimation**: working out rough numbers for load and storage before choosing a design. The Design step is called rough numbers. _Avoid:_ capacity estimation, except as another name to search for.

**Container**: one or more processes that the operating system isolates from the rest of the machine, with their own file system and often a limit on memory and processor time. It shares the machine's kernel, and a _virtual machine_ has a kernel of its own. _Avoid:_ lightweight virtual machine, box, Docker (that's one tool for running containers).

**Image**: the read-only package that containers are started from. It never changes. A _tag_ is a name for it that can be moved to another image. _Avoid:_ container, for the image.

**Request and limit**: in Kubernetes, the request is the memory or processor time that a container needs, and the limit is the most it may use. Say _the container's request_ where a reader could think of an HTTP request.

**CPU throttling**: pausing a container that has used up its processor time until the next period starts. A container over its memory limit is _killed_. _Avoid:_ throttling alone, when it's about processor time. It's also the name of a technique that limits how often a function runs.

**Rolling deployment**: replacing the running copies of an application with a new version, a few at a time. _Blue-green deployment_ switches all requests to a second set of servers, and a _canary release_ sends a few percent to the new version first. Kubernetes also says rolling update. A _release_ is the new version going out, whichever way that happens.

**Graceful shutdown**: accepting no new requests, and finishing the open ones before the process ends. The _grace period_ is the time it gets for that, the wait before it included.

**Startup, readiness and liveness probe**: the health checks of Kubernetes. The other two wait for the startup probe. A server that isn't ready gets no new requests, and one that fails its liveness probe is restarted. Outside Kubernetes, say health check. _Avoid:_ ping, heartbeat.

**Hash map**: the data structure that finds a value by its key. A lesson on a language or a database may use that one's own name, such as `HashMap`, `dict` or hash join. Say once that it's also called a hash table.

**Evict and invalidate**: a cache evicts an entry to make room for another. It invalidates one because the original has changed. _Avoid:_ drop, push out.

**Brute force**: solving a problem by trying every possibility. It's what an optimal solution gets compared with. _Avoid:_ direct solution, naive solution.

**Cycle**: a path through a graph that ends where it began. A brief can say that tasks wait for each other in a circle, and what comes after solving says cycle. _Avoid:_ loop, which is a statement in code.

**Sliding window**: a technique that keeps a contiguous range of a sequence and moves it along, adding elements at the end and removing them from the start. The window is the range. _Avoid:_ sliding window algorithm, since many algorithms use the technique.

**Language model**: a machine learning model that generates text by estimating which token is likely to come next. The first time, write _large language model (LLM)_. A model _responds_, like any other service. _Avoid:_ AI for the model itself, bot, brain, and words that give it a mind, such as think or know better.

**Token**: the piece of text a language model works with: a word, a part of one or a single character. An access token is something else, so write _access token_ in full wherever both could be meant.

**Context window**: the largest number of tokens a language model can work with in one request, with the response included. _Avoid:_ memory, because the model keeps nothing between requests.

**Hallucination**: a false or made-up statement that a language model presents as a fact. _Avoid:_ lie, bug.

**Tool use**: a language model responds with a request to call a function, and the application decides whether to run it. The request is a _tool call_. _Function calling_ is the other common name, so mention it once.

**Agent**: an application in which a language model chooses the next step in a loop. It says nothing about how much the agent may do.

**Prompt injection**: input that makes a language model behave in a way its developer didn't intend, whether a user writes it or the model reads it somewhere. _Avoid:_ jailbreak, which is only one kind.

**Model Context Protocol (MCP)**: the open protocol that connects AI applications to external tools and data. The _host_ is the AI application, a _client_ is the part of it that communicates with one server, and a _server_ offers tools, resources and prompts. Its versions are _revisions_, named by date. Say which one a text describes.
