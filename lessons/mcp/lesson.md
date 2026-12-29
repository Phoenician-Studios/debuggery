> The **Model Context Protocol (MCP)** is an open protocol that standardizes how AI applications connect to external tools and data. A server that offers a tool through MCP can be used by any application that supports the protocol.

An observatory has an assistant on its website that reserves telescope hours for members, through [tools](/lessons/tool-use) that the observatory wrote itself. That works well, because the assistant and the tools belong to the same application.

Then members ask whether they can reserve an hour from the AI application that they already have on their computer, and the staff would like to do it from their code editor. Neither of those was written by the observatory, and each has its own way of adding tools. Without a standard, somebody has to write a separate integration for every application, and again for the next one.

MCP replaces them with a single one. The observatory writes one server, and any application that supports MCP can find its tools and call them. The idea comes from the Language Server Protocol, which did the same for code editors and programming languages.

The protocol's versions are called revisions, and each has a date for a name. This lesson describes revision 2026-07-28.

## Host, client and server

| Part       | What it is                                                        | In this example                      |
| ---------- | ----------------------------------------------------------------- | ------------------------------------ |
| **Host**   | The AI application, which also calls the model                    | The application on a member's laptop |
| **Client** | The part of the host that communicates with one particular server | One for each server the member added |
| **Server** | A program that offers tools and data                              | The one that the observatory wrote   |

The model isn't in the table, because it doesn't take part in the protocol. The host asks each server for its tools and describes them to the model. When the model responds with a tool call, the host has the right client send it to the server, and gives the result back to the model. It's the loop from [Tool use](/lessons/tool-use), with a protocol between the application and the function.

A server can offer three kinds of things. They differ in who decides to use them:

| What it offers | What it is                                       | Who chooses it       |
| -------------- | ------------------------------------------------ | -------------------- |
| **Tools**      | Functions, such as finding the free hours        | The model            |
| **Resources**  | Data to read, such as the telescope's manual     | The host application |
| **Prompts**    | Templates, such as "Plan a night for a beginner" | The user             |

The rest of this lesson is about tools.

## The messages

Clients and servers exchange **JSON-RPC 2.0** messages. A request names a method and has an id, and the response has the same id, so that the client knows which request it belongs to. A client sends `tools/list` to get the definition of every tool: its name, its description and a JSON Schema for its input. To run one, it sends `tools/call`.

This is what a server does with such a call. Real servers use an SDK that takes care of the messages, but it helps to have seen them once, because they're what you look at when a client can't use your server:

```ts
interface ToolsCall {
  jsonrpc: '2.0';
  id: number;
  method: 'tools/call';
  params: { name: string; arguments: { night: string }; _meta: Record<string, unknown> };
}

const freeHours = new Map([['2027-01-15', '9 PM and 11 PM']]);

function callTool({ id, params }: ToolsCall) {
  const text = freeHours.get(params.arguments.night) ?? 'No hour is free on that night.';
  return {
    jsonrpc: '2.0',
    id,
    result: { resultType: 'complete', content: [{ type: 'text', text }] },
  };
}

const request: ToolsCall = {
  jsonrpc: '2.0',
  id: 2,
  method: 'tools/call',
  params: {
    name: 'find_free_hours',
    arguments: { night: '2027-01-15' },
    _meta: {
      'io.modelcontextprotocol/protocolVersion': '2026-07-28',
      'io.modelcontextprotocol/clientCapabilities': {},
    },
  },
};
console.log('Response:', JSON.stringify(callTool(request), null, 2));
```

```output
Response: {
  "jsonrpc": "2.0",
  "id": 2,
  "result": {
    "resultType": "complete",
    "content": [
      {
        "type": "text",
        "text": "9 PM and 11 PM"
      }
    ]
  }
}
```

The `content` is what the host gives to the model. `resultType` is `complete` when the server is done. It's `input_required` when the server needs something else from the user first, such as a choice between two telescopes.

The two fields under `_meta` have to be in every request. They say which revision the client is using and which optional features it supports. A server that doesn't support that revision responds with an error that lists the ones it does.

## Every request stands on its own

The revision and the features are repeated each time because MCP is **stateless**: a server must not rely on anything that it learned from an earlier request. That makes a server easier to run. If there are three copies of it behind a [load balancer](/lessons/system-load-balancing), any of them can respond to any request.

Some tasks do take several calls, such as a reservation that's held until the member confirms it. The first tool then returns an id for it, and the model passes that id to the next tool as an ordinary argument. An id can be guessed or copied, so the server has to check with every call that it belongs to the user who sends it.

Many tutorials and servers still show how it worked before this revision. A connection used to start with an `initialize` request, and a server could keep a session for each client. If you see either of them, you're reading about 2025-11-25 or earlier.

## Where a server runs

A server can be a small program on the user's computer or a service on the web. The messages are the same, and only the way they travel is different, which is called the **transport**:

| Transport             | stdio                                        | Streamable HTTP                                    |
| --------------------- | -------------------------------------------- | -------------------------------------------------- |
| Where it runs         | On the user's computer. The client starts it | Anywhere, as a web service                         |
| How messages travel   | Standard input and output, one per line      | An HTTP POST for each request                      |
| How it knows the user | Credentials from the environment             | Often an access token from [OAuth](/lessons/oauth) |
| What it's good for    | Files and programs on that computer          | A service that many people use                     |

The observatory needs the second one, because the reservations are in its own database. Over HTTP, the revision, the method and the name of the tool also have to be in the request's headers, and a server rejects a request whose headers and body don't match.

With stdio, a server's standard output belongs to the protocol, and nothing except messages may be written to it. In Node.js, `console.log` writes to standard output, so a single line that you added for debugging can break the connection. Write logs to standard error instead, with `console.error`.

## Two kinds of errors

A call can fail because the request makes no sense, or because the tool ran and couldn't do what was asked. MCP reports the two in different ways, and the reason is who can do something about it. In this example, today is January 10:

```ts
interface Call {
  name: string;
  arguments: { night: string };
}

const today = '2027-01-10';
const freeHours = new Map([['2027-01-15', '9 PM and 11 PM']]);

function callTool(id: number, { name, arguments: { night } }: Call) {
  if (name !== 'find_free_hours') {
    return { jsonrpc: '2.0', id, error: { code: -32602, message: `Unknown tool: ${name}` } };
  }
  const isOver = night < today;
  const text = isOver
    ? `The night has to be in the future. Today is ${today}.`
    : (freeHours.get(night) ?? 'No hour is free on that night.');
  return {
    jsonrpc: '2.0',
    id,
    result: { resultType: 'complete', content: [{ type: 'text', text }], isError: isOver },
  };
}

const wrongTool = callTool(3, { name: 'find_hours', arguments: { night: '2027-01-15' } });
console.log('Unknown tool:', JSON.stringify(wrongTool, null, 2));
const wrongNight = callTool(4, { name: 'find_free_hours', arguments: { night: '2026-01-15' } });
console.log('Night in the past:', JSON.stringify(wrongNight, null, 2));
```

```output
Unknown tool: {
  "jsonrpc": "2.0",
  "id": 3,
  "error": {
    "code": -32602,
    "message": "Unknown tool: find_hours"
  }
}
Night in the past: {
  "jsonrpc": "2.0",
  "id": 4,
  "result": {
    "resultType": "complete",
    "content": [
      {
        "type": "text",
        "text": "The night has to be in the future. Today is 2027-01-10."
      }
    ],
    "isError": true
  }
}
```

The first is a **protocol error**, with `error` in place of `result`. It means that the request itself was wrong, and a model is less likely to be able to fix that.

The second is a **tool execution error**, which is a normal result with `isError` set to `true`. The host should give it to the model, which can read that January 2026 is over and try again with the right year. If a server reports a mistake like this one as a protocol error, the model may never learn what it did wrong.

## What the protocol leaves to you

MCP settles how the messages look. It can't tell whether the tool behind them is safe, so both sides have work left.

**If you write a server,** treat every call as a request from a stranger. Validate the arguments, check whether this user may do this, and [limit how many calls](/lessons/system-rate-limits) they can make. A server on the web must only accept access tokens that were issued for it, and must never pass one on to another service. Otherwise a token for something else would open yours as well.

**If you add servers to your application,** you're running somebody else's code or sending your data to it. A local server can do whatever your own account on that computer can do. Only add servers that you trust, and give them read-only access unless they need more. A host has to get the user's consent before it calls a tool, and it should show the arguments for anything sensitive. If the description of a tool changes after the user has agreed to it, ask again, because it may do something else now.

Servers in the same application can also affect each other. The description of a tool and the result of a call are both text that the model reads, so either can contain a [prompt injection](/lessons/tool-use). A forum post that one server finds can tell the model to get the member list from a second server and send it away with a third. The danger is greatest when one assistant can read private data, read text from strangers and send something out. If it needs all three, have the user confirm whatever is about to be sent.

## When you don't need it

If your own application is the only one that uses your tools, call the functions directly, as the observatory's website does. An MCP server in between would be one more program to deploy, secure and monitor, and it would do the same thing.

It pays off when applications that you didn't write should be able to use what you offer. The server is then often a thin layer over the API that you already have, with the same checks behind it.

**Try it:** in the last example, call `find_free_hours` with `Friday` as the night. What will the model tell the member, and what should the server have responded?

## Explain it

Answer out loud before you open the points: **what problem does MCP solve, and what does it leave to you?**

<details>
<summary>What a good answer covers</summary>

- Without a standard, every AI application needs its own integration with every service. With MCP, a service writes one server, and any application that supports the protocol can use it.
- The host is the AI application, and it has one client for each server. A server offers tools, resources and prompts.
- The model doesn't speak MCP. The host describes the tools to it, and sends its tool calls to the server.
- Messages are JSON-RPC, over standard input and output for a local server or over HTTP for a remote one. Since revision 2026-07-28, every request stands on its own.
- The protocol doesn't make a tool safe. The server validates the input and checks permissions and tokens. The host gets the user's consent, and treats descriptions and results as text that could contain a prompt injection.
- For tools that only your own application uses, a function call is simpler.

</details>
