# Trade Performance Tracker

*[Versión en español](README.md)*

A **Google Sheets + Apps Script** workbook that measures, trade by trade, how much each client of an Argentine broker-dealer (ALyC) would gain or lose by selling today. Results are shown in pesos and in MEP dollars, as a simple return and as an annualised rate, next to the client's investment objective, to decide whether it is worth taking the profit.

I use it daily on more than 5,000 trade tickets. This repository shows how it works, with screenshots of a **demo version with 100% fictitious data**. The workbook and the full code are not public; I can walk through them in an interview.

![Data flow](docs/flujo.svg)

## The problem

The back-office reports each trade separately, with its costs spread over several columns. Knowing whether a purchase from four months ago has already earned enough to sell means combining the real cost, today's price, the exchange rate on each date and any stock splits in between. Doing that by hand for hundreds of positions is not feasible. The workbook turns it into a three-step routine: run the price script, paste the new tickets and review the output sheet.

## How it works

**Inputs** (sheets in the workbook):

| Sheet | Content | Source |
| --- | --- | --- |
| BaseBoletos | Buy, sell, auction and repo tickets, with fees, expenses and taxes | Pasted from the back-office |
| BasePrecios | Latest price of every stock, bond and CEDEAR, with its sub-market | Apps Script calling a market-data API |
| TC | Daily closing MEP dollar rate | Manual |
| Splits | Ticker, effective date and factor of each split | Manual |
| BaseComitentes | Model portfolio and objective of each client | Output of the [Automated Portfolio Manager 2.0](https://github.com/marcossanti95/PortfolioManager2026_Showcase) |

**BaseBoletos: the real cost of each purchase.** Three calculated columns turn a ticket into a comparable figure:

```
Net Purchase     = gross + fees + expenses + taxes
                   (auctions: all tickets of the same operation are added up)
split_factor     = product of the ticker's split factors after the trade date
Final Price      = Net Purchase / (quantity × split_factor)
Adjusted Qty     = quantity × split_factor
```

**Splits: no fake jumps.** When YPF did a 1:10 split its price dropped to a tenth. Without the adjustment, an earlier purchase would show a 90% loss; with it, the client holds ten times the shares at a tenth of the price and the return is the true one.

![Split adjustment](docs/capturas/splits.png)

**BasePrecios: automatic prices.** An Apps Script requests the last 30 days of stocks, bonds and CEDEARs from the API, keeps the most recent price per ticker, stores tickers as text (so the spreadsheet does not turn them into dates) and deletes leftover rows and columns to keep the file light. The API token lives in the script properties, not in the code.

**Salida: return of each purchase.** A single `QUERY` formula pulls every purchase and auction from BaseBoletos. For each one:

```
net sale price  = today's price (÷100 for bonds, quoted per 100 face value) × 0.995
simple return   = net sale price / Final Price − 1
annualised rate = simple return / days since purchase × 365
in dollars      = the same, using the MEP rate on the trade date and the latest MEP rate
```

The 0.5% selling fee is deducted up front, so a positive return is a gain after costs. Assets with no quote are flagged "Sin precio" (no price) instead of breaking the calculation.

![Output sheet](docs/capturas/salida.png)

![Trade tickets](docs/capturas/baseboletos.png)

## Code excerpts

- [`fragmentos/precio_final_con_splits.txt`](fragmentos/precio_final_con_splits.txt): net cost, grouped auctions and split adjustment (Google Sheets formulas).
- [`fragmentos/rendimiento_salida.txt`](fragmentos/rendimiento_salida.txt): purchase query, net sale price and simple and annualised returns.
- [`fragmentos/importar_precios.gs`](fragmentos/importar_precios.gs): excerpt of the Apps Script that loads prices.

All calculations are also replicated in Python to cross-check the workbook's results.

## Tech

Google Sheets (QUERY, XLOOKUP, FILTER, LET, SUMIFS) · Apps Script (JavaScript) · Market-data REST API · Python (verification)

## Author

Marcos — portfolio manager and financial tools developer.
[LinkedIn](https://www.linkedin.com/in/arcemarcos95) · marcossantiagoarce@gmail.com

© 2026 Marcos. All rights reserved (see [LICENSE](LICENSE)).
