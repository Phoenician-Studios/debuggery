CREATE TABLE loans (
  id TEXT PRIMARY KEY,
  tool_id TEXT NOT NULL,
  member_id TEXT NOT NULL,
  due_on TEXT NOT NULL,
  returned_on TEXT
);

CREATE TABLE waiting_list (
  tool_id TEXT NOT NULL,
  name TEXT NOT NULL,
  phone TEXT NOT NULL,
  joined_on TEXT NOT NULL
);
