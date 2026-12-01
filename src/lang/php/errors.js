// Errores de PHP con mensaje original (estilo PHP 8) + explicación humana en español.
// El mensaje PHP se conserva para que el jugador aprenda a leer errores reales.

export class PhpError extends Error {
  constructor(kind, message, line, code, data = {}) {
    super(message);
    this.kind = kind;       // 'parse' | 'fatal' | 'warning' | 'timeout'
    this.line = line;
    this.code = code;       // identificador interno para la explicación
    this.data = data;
  }
  get phpMessage() {
    const label = { parse: 'Parse error', fatal: 'Fatal error', warning: 'Warning', timeout: 'Fatal error' }[this.kind] || 'Error';
    return `${label}: ${this.message} on line ${this.line}`;
  }
  get explanation() { return explain(this); }
}

export function explain(err) {
  const d = err.data || {};
  switch (err.code) {
    case 'missing_semicolon':
      return `Falta un punto y coma (;) al final de la línea ${err.line}. En PHP cada instrucción termina con ";" — es el punto final de la frase.`;
    case 'unterminated_string':
      return 'Hay un texto que se abre con comillas y nunca se cierra. Cada " o \' de apertura necesita su pareja.';
    case 'unterminated_comment':
      return 'Un comentario /* ... no tiene su cierre */.';
    case 'bad_dollar':
      return 'Tras el símbolo $ debe ir el nombre de la variable, empezando por una letra o "_". Ejemplo: $vida.';
    case 'bad_char':
      return `El carácter "${d.char}" no significa nada en PHP aquí. ¿Quizá una comilla tipográfica (“ ”) en lugar de comillas rectas (")?`;
    case 'unexpected':
      if (d.found === 'eof') return 'El código termina antes de tiempo. Suele faltar un ";", un paréntesis ")" o una llave "}" de cierre.';
      if (d.expected === ')') return `Se esperaba cerrar un paréntesis ")" cerca de la línea ${err.line}. Cuenta los "(" y los ")": deben estar emparejados.`;
      if (d.expected === '}') return 'Falta una llave de cierre "}". Cada bloque abierto con "{" debe cerrarse.';
      if (d.found === ',' && d.afterNumber) return `Hay una coma justo después de un número en la línea ${err.line}. Si querías un decimal, en PHP se escribe con punto: 25.4, no 25,4.`;
      if (d.found === '=' ) return 'Hay un "=" donde no corresponde. ¿Olvidaste el $ del nombre de la variable?';
      return `PHP no esperaba encontrar ${describeTok(d.found)} en la línea ${err.line}. Revisa lo que hay justo antes.`;
    case 'undefined_var':
      return `La variable $${d.name} no existe todavía. Hay que darle un valor antes de usarla: $${d.name} = ...;`;
    case 'undefined_function':
      return d.suggest
        ? `La función ${d.name}() no existe. ¿Querías decir ${d.suggest}()?`
        : `La función ${d.name}() no existe. Comprueba el nombre o declárala con "function ${d.name}() { ... }".`;
    case 'arg_count':
      return `${d.name}() necesita ${d.expected} argumento(s), pero le has pasado ${d.got}.`;
    case 'div_zero':
      return 'Dividir entre cero no tiene sentido matemático: PHP se detiene. Comprueba el divisor antes de dividir.';
    case 'timeout':
      return 'El código ha tardado demasiado: casi seguro hay un bucle infinito. Comprueba que la condición del bucle llega a ser falsa en algún momento.';
    case 'string_offset':
      return 'Estás usando un texto como si fuera un array.';
    case 'undefined_key':
      return `La clave ${d.key} no existe en ese array.`;
    case 'not_array':
      return 'Intentas acceder con [ ] a algo que no es un array.';
    case 'undefined_class':
      return `La clase ${d.name} no existe. Declárala con "class ${d.name} { ... }" antes de usar new.`;
    case 'undefined_method':
      return `El objeto no tiene un método llamado ${d.name}().`;
    case 'undefined_prop':
      return `El objeto no tiene la propiedad ${d.name}.`;
    case 'private_access':
      return `${d.name} es ${d.vis}: solo puede usarse desde dentro de la clase. Esa es la idea de la encapsulación.`;
    case 'not_object':
      return 'Usas "->" sobre algo que no es un objeto. ¿Olvidaste crear el objeto con new?';
    case 'this_outside':
      return '$this solo existe dentro de los métodos de una clase.';
    case 'unsupported_operand':
      return 'Esa operación no puede hacerse con esos tipos de datos (por ejemplo, sumar un array y un número).';
    case 'non_numeric':
      return `Estás operando matemáticamente con el texto "${d.value}", que no es un número.`;
    case 'cannot_redeclare':
      return `La función ${d.name}() ya estaba declarada. Cada función debe tener un nombre único.`;
    case 'break_outside':
      return '"break" y "continue" solo pueden usarse dentro de un bucle o un switch.';
    case 'uncaught':
      if (/Too few arguments/.test(err.message)) return 'Llamas a una función o a un constructor con menos argumentos de los que pide. Si has añadido un parámetro (por ejemplo, al ampliar un constructor), actualiza también cada new ...(...) que ya tenías.';
      if (/Too many arguments|must be of type/.test(err.message)) return 'Un argumento no encaja con lo que pide la función: revisa cuántos pasas y de qué tipo (una clase tipada solo acepta objetos de esa clase).';
      return 'Se lanzó una excepción que nadie capturó con try/catch.';
    case 'match_unhandled':
      return 'Ningún brazo de match coincide con el valor y no hay "default".';
    case 'abstract_instance':
      return 'No se puede crear un objeto de una clase abstracta o interfaz: hay que heredar de ella.';
    case 'interface_missing':
      return `La clase promete implementar ${d.iface} pero le falta el método ${d.method}().`;
    case 'type_error':
      if (/could not be converted to string/.test(err.message)) return 'Intentas mostrar un objeto entero con echo o unirlo a un texto. Un objeto no es texto: muestra una de sus propiedades, por ejemplo $objeto->nombre.';
      return d.hint || 'Un valor no tiene el tipo que se esperaba.';
    default:
      return '';
  }
}

function describeTok(t) {
  if (!t) return 'algo';
  if (t === 'eof') return 'el final del código';
  return `"${t}"`;
}
