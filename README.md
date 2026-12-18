# Cross-Exchange Arbitrage Scanner

A fresh Vercel-ready starter project for read-only cross-exchange scanning across Binance, MEXC, WEEX and Bitget.

## Deploy
1. Create a new GitHub repository.
2. Upload the contents of this folder (not the ZIP file itself).
3. Import the repository into Vercel.
4. Use the default settings; no build command is required.
5. Deploy and open the generated Vercel URL.

## Current capabilities
- Public ticker data adapter endpoints for the four configured exchanges.
- Cross-exchange buy-ask / sell-bid comparison.
- Configurable minimum spread, minimum 24-hour quote volume and capital.
- 3-second default browser refresh.
- Gross spread and illustrative gross P/L display.
- Read-only; no trading keys and no order placement.

## Important limitations
This is a starter build, not a production execution-grade scanner. Exchange API response formats and availability can change. In particular, the WEEX endpoint in `api/markets.js` may need adjustment for the specific WEEX spot API available to your account/region. The UI deliberately does **not** claim to verify:
- coin-specific deposit/withdrawal availability or compatible networks;
- order-book depth and executable quantity;
- actual maker/taker fees, withdrawal fees or chain fees;
- slippage, transfer time, balances, minimum order sizes or precision;
- net profit after all costs.

Before using real funds, validate each exchange adapter and add order-book, network-status, fee and trade-size checks. A positive ticker spread is not guaranteed profit.
