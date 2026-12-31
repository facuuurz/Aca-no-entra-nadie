// Características físicas de lo que se puede robar. Completar por modelo.
export const BOTIN = {};
export const ficha = l => ({ peso: 4, tam: 2, t: 2.4, manos: 1, ruido: .3, vis: .5, rar: 1, ...BOTIN[l.m], ...l });
