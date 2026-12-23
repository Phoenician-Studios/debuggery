Each group has two parts: the ids collected so far, and a promise for the answer that everyone in the group shares.

The promise is what delays the request. Its `.then` runs as soon as the current code has finished, so every `load` called in the same go gets its id in first. Closing the group _before_ fetching matters: anything that calls `load` from then on needs a new request, because this one has already left.

Libraries such as DataLoader do this for GraphQL servers, where it's the usual cure for one query per row. They also remember answers. This version doesn't, which keeps it simple and never shows old data. If you're asked to add it, talk about when a remembered answer should be thrown away.
