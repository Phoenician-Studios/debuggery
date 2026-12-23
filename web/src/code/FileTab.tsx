/** The bar above some code, with the file's name on a tab like the one in a code editor. */
export function FileTab({ name }: { name: string }) {
  return (
    <span className="file-bar">
      <span className="file-bar__tab">{name}</span>
    </span>
  );
}
