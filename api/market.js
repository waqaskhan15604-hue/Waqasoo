
const EXCHANGES = {
  Binance: "https://api.binance.com/api/v3/ticker/24hr",
  MEXC: "https://api.mexc.com/api/v3/ticker/24hr",
  Bitget: "https://api.bitget.com/api/v2/spot/market/tickers",
  WEEX: "https://api-contract.weex.com/capi/v2/market/tickers"
};

const num = (v) => {
  const n = Number(v);
  return Number.isFinite(n) ? n : 0;
};

async function fetchJson(url) {
  const response = await fetch(url, {
    headers: { accept: "application/json" }
  });
  if (!response.ok) throw new Error(`HTTP ${response.status}`);
  return response.json();
}

function normalizeBinance(rows) {
  return rows.map(x => ({
    symbol: x.symbol,
    baseVolume: num(x.quoteVolume),
    last: num(x.lastPrice),
    bid: num(x.bidPrice),
    ask: num(x.askPrice)
  }));
}

function normalizeMexc(rows) {
  return rows.map(x => ({
    symbol: x.symbol,
    baseVolume: num(x.quoteVolume),
    last: num(x.lastPrice),
    bid: num(x.bidPrice),
    ask: num(x.askPrice)
  }));
}

function normalizeBitget(payload) {
  const rows = Array.isArray(payload?.data)
    ? payload.data
    : [];

  return rows.map(x => ({
    symbol: x.symbol,
    baseVolume: num(x.usdtVolume || x.quoteVolume || x.quoteVol),
    last: num(x.lastPr || x.last),
    bid: num(x.bidPr || x.bid),
    ask: num(x.askPr || x.ask)
  }));
}

function normalizeWeex(payload) {
  const rows = Array.isArray(payload?.data)
    ? payload.data
    : Array.isArray(payload) ? payload : [];

  return rows.map(x => ({
    symbol: x.symbol || x.contractCode,
    baseVolume: num(x.quoteVolume || x.volume || x.amount),
    last: num(x.last || x.lastPrice || x.close),
    bid: num(x.bid || x.bidPrice),
    ask: num(x.ask || x.askPrice)
  }));
}

export default async function handler(req, res) {
  res.setHeader("Cache-Control", "s-maxage=2, stale-while-revalidate=3");
  res.setHeader("Access-Control-Allow-Origin", "*");

  if (req.method !== "GET") {
    return res.status(405).json({
      error: "Method not allowed"
    });
  }

  const results = await Promise.allSettled([
    fetchJson(EXCHANGES.Binance).then(normalizeBinance),
    fetchJson(EXCHANGES.MEXC).then(normalizeMexc),
    fetchJson(EXCHANGES.Bitget).then(normalizeBitget),
    fetchJson(EXCHANGES.WEEX).then(normalizeWeex)
  ]);

  const exchanges = {};
  const errors = {};

  results.forEach((result, i) => {
    const name = Object.keys(EXCHANGES)[i];

    if (result.status === "fulfilled") {
      exchanges[name] = result.value;
    } else {
      exchanges[name] = [];
      errors[name] = String(
        result.reason?.message || result.reason
      );
    }
  });

  return res.status(200).json({
    updatedAt: new Date().toISOString(),
    exchanges,
    errors,
    note: "Public ticker data only. Deposit/withdrawal status, order-book depth, fees and network compatibility are not verified."
  });
}
