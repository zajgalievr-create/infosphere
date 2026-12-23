// Python-ды бөлек ағында іске қосады (Pyodide). Шексіз цикл бетті қатырмайды.
import { loadPyodide } from './pyodide/pyodide.mjs';

const PRELUDE = `
import builtins, sys
def _inp(prompt=''):
    line = sys.stdin.readline()
    if not line:
        raise EOFError('Енгізетін дерек қалмады')
    return line.rstrip('\\n')
builtins.input = _inp
`;
let py, stdinLines = [], out = '';
const dec = new TextDecoder();
const ready = (async () => {
  py = await loadPyodide({ indexURL: new URL('./pyodide/', import.meta.url).href });
  py.setStdout({ write: b => { out += dec.decode(b); return b.length; } });
  py.setStderr({ write: b => { out += dec.decode(b); return b.length; } });
  py.setStdin({ stdin: () => stdinLines.length ? stdinLines.shift() + '\n' : null });
  py.runPython(PRELUDE);
  postMessage({ type: 'ready' });
})().catch(e => postMessage({ type: 'fail', err: String(e && e.message || e) }));

onmessage = async (e) => {
  const { id, code, stdin } = e.data;
  await ready;
  stdinLines = (stdin || []).slice(); out = '';
  try {
    const g = py.globals.get('dict')();
    await py.runPythonAsync(code, { globals: g, filename: '<code>' });
    g.destroy();
    postMessage({ id, ok: true, out });
  } catch (err) {
    postMessage({ id, ok: false, out, err: String(err && err.message || err) });
  }
};
