import { runPHP } from '../src/lang/php/interpreter.js';
const cases = [
  ['$vida = 50\necho $vida;', '$vida = 50;\necho $vida;', '50'],
  ['vida = 30;\necho $vida;', '$vida = 30;\necho $vida;', '30'],
  ['echo "Hola;', 'echo "Hola";', 'Hola'],
  ['$a = 5;\n$b = 3;\necho $a + $b', '$a = 5;\n$b = 3;\necho $a + $b;', '8'],
  ["$nombre = 'Vey';\necho 'Soy $nombre';", '$nombre = \'Vey\';\necho "Soy $nombre";', 'Soy Vey'],
  ['$x = 10;\nif ($x = 5) {\n    echo "cinco";\n} else {\n    echo "otro";\n}', '$x = 10;\nif ($x == 5) {\n    echo "cinco";\n} else {\n    echo "otro";\n}', 'otro'],
  ['$total = "3" . "4";\necho $total * 2;', '$total = "3" + "4";\necho $total * 2;', '14'],
  ['$runa = "AL"\n$runa .= "BA";\necho $runa;', '$runa = "AL";\n$runa .= "BA";\necho $runa;', 'ALBA'],
];
let bad = 0;
for (const [broken, fixed, out] of cases) {
  const b = runPHP(broken), f = runPHP(fixed);
  const bOk = !b.error && b.output.trim() === out;
  const fOk = !f.error && f.output.trim() === out;
  if (bOk || !fOk) { bad++; console.log('✗', JSON.stringify(broken), 'roto→', b.error ? b.error.phpMessage : b.output, '| arreglado→', f.error ? f.error.phpMessage : f.output); }
}
console.log(bad ? bad + ' fallos' : 'todas las copias rotas fallan y sus arreglos funcionan');
