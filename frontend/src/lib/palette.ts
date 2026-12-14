export const PALETTE_STORAGE_KEY = "jogjaloka-palette";

/** Dijalankan sebelum hydrate agar palet tersimpan tidak "berkedip". */
export const paletteInitScript = `try{var p=localStorage.getItem("${PALETTE_STORAGE_KEY}");if(p&&p!=="sogan")document.documentElement.dataset.palette=p}catch(e){}`;
