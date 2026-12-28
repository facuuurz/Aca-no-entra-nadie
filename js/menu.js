// menú de pausa: opciones y controles
const K = (...a) => a.map(k => `<kbd>${k}</kbd>`).join(' ');
const VISTA = [[K('Arrastrar'), 'Girar la vista'], [K('Clic derecho') + ' y arrastrar', 'Mover la vista'], [K('Ruedita'), 'Acercar y alejar'], [K('V'), 'Cambiar de piso, o sacar y poner el techo']];
const PC = {
  dia: ['De día, armando la casa', [...VISTA, [K('Clic'), 'Colocar o elegir un equipo'], [K('Shift') + ' y clic', 'Colocar varios iguales'], [K('Q', 'E'), 'Apuntar o girar el equipo'], [K('R') + ' ' + K('Supr'), 'Vender el equipo elegido'], [K('Z'), 'Deshacer lo último'], [K('N'), 'Que venga la noche']]],
  noc: ['De noche', [[K('1'), 'Sirena'], [K('2'), 'Prender todas las luces'], [K('3'), 'Hablar por el altavoz'], [K('4'), 'Llamar al 911'], [K('Tab') + ' ' + K('C'), 'Ver las cámaras'], [K('V'), 'Elegir qué piso mirar'], [K('Espacio'), 'Frenar y seguir el tiempo']]]
};
const TOUCH = {
  dia: ['De día, armando la casa', [['Arrastrar con un dedo', 'Girar la vista'], ['Dos dedos', 'Acercar y mover la vista'], ['Tocar un equipo de abajo', 'Leer su ficha y colocarlo'], ['Tocar uno ya puesto', 'Mejorarlo, apuntarlo o venderlo'], ['Planta baja, Planta alta, Techo', 'Elegir qué piso ves']]],
  noc: ['De noche', [['Sirena, Luces, Voz, 911', 'Asustar y pedir ayuda'], ['Cámaras', 'Ver las cámaras'], ['Arrastrar', 'Mirar por tu cuenta']]]
};
export function controles(touch, first) { const D = touch ? TOUCH : PC, o = [first, ...['dia', 'noc'].filter(k => k !== first)]; return o.map(k => `<h3>${D[k][0]}</h3><dl>${D[k][1].map(([a, b]) => `<div><dt>${a}</dt><dd>${b}</dd></div>`).join('')}</dl>`).join('') + (touch ? '' : `<h3>En cualquier momento</h3><dl><div><dt>${K('Esc')} ${K('P')}</dt><dd>Abrir y cerrar este menú</dd></div></dl>`); }
export const OP0 = { vol: 100, mov: 1 };
