# Trade Performance Tracker

**Seguimiento de rendimiento por operación**

*[English version](README.en.md)*

Planilla de **Google Sheets + Apps Script** que mide, compra por compra, cuánto gana o pierde cada cliente de un agente de liquidación y compensación (ALyC) si vendiera hoy. El resultado aparece en pesos y en dólares MEP, como variación directa y como tasa anualizada. Al lado figura el objetivo de inversión del cliente, para decidir si conviene realizar la ganancia.

La uso a diario sobre más de 5.000 boletos. Este repositorio muestra cómo funciona, con capturas de una **versión de demostración con datos 100% ficticios**. La planilla y el código completo no son públicos; puedo mostrarlos en una entrevista.

![Flujo de datos](docs/flujo.svg)

## Qué problema resuelve

El back-office informa cada operación por separado y con sus costos dispersos en varias columnas. Saber si una compra de hace cuatro meses ya rindió lo suficiente para venderla exige juntar el costo real, el precio de hoy, el tipo de cambio de cada fecha y los splits que hubo en el medio. Hacerlo a mano para cientos de posiciones no es viable. La planilla lo resuelve con una rutina de tres pasos: correr el script de precios, pegar los boletos nuevos y revisar la Salida.

## Cómo funciona

**Entradas** (hojas de la planilla):

| Hoja | Contenido | Cómo se carga |
| --- | --- | --- |
| BaseBoletos | Boletos de compra, venta, licitación y caución, con aranceles, gastos e impuestos | Se pegan desde el back-office |
| BasePrecios | Último precio de cada acción, bono y CEDEAR, con su submercado | Apps Script que consulta una API de mercado |
| TC | Dólar MEP de cierre de cada día | Carga manual |
| Splits | Ticker, fecha efectiva y factor de cada split | Carga manual |
| BaseComitentes | Modelo y objetivo de cada cliente | Salida del [Automated Portfolio Manager 2.0](https://github.com/marcossanti95/PortfolioManager2026_Showcase) |

**BaseBoletos: costo real de cada compra.** Tres columnas calculadas convierten el boleto en un dato comparable:

```
Neto Compra       = bruto + aranceles + gastos + impuestos
                    (en licitaciones se suman todos los boletos de la misma operación)
factor_split      = producto de los factores de split del ticker posteriores a la compra
Precio Final      = Neto Compra / (cantidad × factor_split)
Cantidad Ajustada = cantidad × factor_split
```

**Splits: sin saltos falsos.** Cuando YPF hizo un split 1:10, su precio pasó a ser la décima parte. Sin el ajuste, una compra anterior mostraría una pérdida del 90%; con él, el cliente tiene diez veces más acciones a un décimo del precio y el rendimiento es el real.

![Ajuste por split](docs/capturas/splits.png)

**BasePrecios: precios automáticos.** Un Apps Script pide a la API los últimos 30 días de acciones, bonos y CEDEARs, se queda con el precio más reciente de cada ticker, guarda los tickers como texto (para que la planilla no los convierta en fechas) y borra las filas y columnas sobrantes para que el archivo siga liviano. El token de la API está en las propiedades del script, no en el código.

**Salida: rendimiento de cada compra.** Una sola fórmula `QUERY` trae todas las compras y licitaciones de BaseBoletos. Para cada una:

```
precio neto de venta = precio de hoy (÷100 en bonos y ONs, que cotizan cada 100 nominales) × 0,995
Δ% directo           = precio neto de venta / Precio Final − 1
Δ% TNA               = Δ% directo / días desde la compra × 365
en dólares           = lo mismo, con el MEP del día de compra y el MEP más reciente
```

La comisión de venta (0,5%) se descuenta de antemano, así que un rendimiento positivo es ganancia después de costos. Los activos sin cotización quedan marcados como "Sin precio" en vez de romper el cálculo.

![Salida](docs/capturas/salida.png)

![BaseBoletos](docs/capturas/baseboletos.png)

## Fragmentos de código

- [`fragmentos/precio_final_con_splits.txt`](fragmentos/precio_final_con_splits.txt): neto con costos, licitaciones agrupadas y ajuste por splits (fórmulas de Google Sheets).
- [`fragmentos/rendimiento_salida.txt`](fragmentos/rendimiento_salida.txt): consulta de compras, precio neto de venta y rendimiento directo y anualizado.
- [`fragmentos/importar_precios.gs`](fragmentos/importar_precios.gs): extracto del Apps Script que carga los precios.

Los cálculos también están replicados en Python para verificar los resultados de la planilla.

## Tecnologías

Google Sheets (QUERY, XLOOKUP, FILTER, LET, SUMIFS) · Apps Script (JavaScript) · API REST de datos de mercado · Python (verificación)

## Autor

Marcos — portfolio manager y desarrollador de herramientas financieras.
[LinkedIn](https://www.linkedin.com/in/arcemarcos95) · marcossantiagoarce@gmail.com

© 2026 Marcos. Todos los derechos reservados (ver [LICENSE](LICENSE)).
