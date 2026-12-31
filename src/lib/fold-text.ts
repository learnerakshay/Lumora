/** Lower case, trimmed, accents dropped, so "resume" finds "résumé". */
export const foldText = (value: string) => value.trim().toLocaleLowerCase().normalize('NFD').replace(/\p{Diacritic}/gu, '');
