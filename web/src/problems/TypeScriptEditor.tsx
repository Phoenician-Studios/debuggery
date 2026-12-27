import { EditorWhenLoaded, type EditorWhenLoadedProps } from '../editor/EditorWhenLoaded.tsx';
import { TypeErrors } from '../typecheck/TypeErrors.tsx';
import { useTypeErrors, type StartTypeChecker } from '../typecheck/useTypeErrors.ts';

interface TypeScriptEditorProps extends Omit<EditorWhenLoadedProps, 'language' | 'marks'> {
  /** What's in the editor now. */
  code: string;
  startTypeChecker: StartTypeChecker | undefined;
}

/** The editor, with the type errors in the code underlined and listed below it. */
export function TypeScriptEditor({
  code,
  startTypeChecker,
  ...editorProps
}: TypeScriptEditorProps) {
  const types = useTypeErrors(code, startTypeChecker);
  return (
    <>
      <EditorWhenLoaded
        {...editorProps}
        marks={types.status === 'checked' && types.code === code ? types.errors : undefined}
      />
      <TypeErrors report={types} />
    </>
  );
}
