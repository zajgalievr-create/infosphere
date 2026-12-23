// Python-ды бөлек ағында іске қосады (Pyodide). Шексіз цикл бетті қатырмайды.
import { loadPyodide } from './pyodide/pyodide.mjs';

const PRELUDE = `
import builtins, io, os, shutil, sys
def _inp(prompt=''):
    line = sys.stdin.readline()
    if not line:
        raise EOFError('Енгізетін дерек қалмады')
    return line.rstrip('\\n')
builtins.input = _inp
_home = '/tmp/oqu'
def _begin(text):
    sys.stdin = io.StringIO(text)
    # алдыңғы кодтың файлдары қалмасын: әр іске қосу бос бумадан басталады
    shutil.rmtree(_home, ignore_errors=True)
    os.makedirs(_home, exist_ok=True)
    os.chdir(_home)
def _flush():
    sys.stdout.flush(); sys.stderr.flush()
`;
let py, begin, flush, out = '';
const dec = new TextDecoder();
const ready = (async () => {
  py = await loadPyodide({ indexURL: new URL('./pyodide/', import.meta.url).href });
  py.setStdout({ write: b => { out += dec.decode(b, { stream: true }); return b.length; } });
  py.setStderr({ write: b => { out += dec.decode(b, { stream: true }); return b.length; } });
  py.runPython(PRELUDE);
  begin = py.globals.get('_begin'); flush = py.globals.get('_flush');
  postMessage({ type: 'ready' });
})().catch(e => postMessage({ type: 'fail', err: String(e && e.message || e) }));

onmessage = async (e) => {
  const { id, code, stdin } = e.data;
  await ready;
  /* әр іске қосу таза басталсын: алдыңғы кодтың дерегі де, шығысы да қалмауы керек */
  begin((stdin || []).map(l => l + '\n').join('')); flush(); dec.decode(); out = '';
  try {
    const g = py.globals.get('dict')();
    await py.runPythonAsync(code, { globals: g, filename: '<code>' });
    g.destroy(); flush(); // end=" " арқылы біткен шығыс буферде қалып қоймасын
    postMessage({ id, ok: true, out });
  } catch (err) {
    flush();
    postMessage({ id, ok: false, out, err: String(err && err.message || err) });
  }
};
