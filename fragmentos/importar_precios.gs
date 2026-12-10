// Apps Script — fragmento de importarDocta(): carga BasePrecios desde una API de mercado.
// Publicado solo para mostrar el trabajo del autor. Todos los derechos reservados.
// El token vive en las Script Properties, nunca en el código.

  const csv = Utilities.parseCsv(UrlFetchApp.fetch(url).getContentText());
  const encabezado = csv[0];
  const iFecha  = encabezado.indexOf('date');
  const iTicker = encabezado.indexOf('ticker');

  // De 30 días de historia se queda solo con la fila más reciente de cada ticker
  const ultimo = {};
  for (let f = 1; f < csv.length; f++) {
    const fila = csv[f];
    const t = fila[iTicker];
    if (!ultimo[t] || fila[iFecha] > ultimo[t][iFecha]) ultimo[t] = fila;
  }

  // ...conversión de precios a número y escritura en la hoja...

  // Borra filas y columnas vacías sobrantes para que el archivo no pese
  const sobranFilas = hoja.getMaxRows() - (filas.length + 1);
  if (sobranFilas > 0) hoja.deleteRows(filas.length + 2, sobranFilas);
