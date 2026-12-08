function requestLogger(req, res, next) {
  const startTime = process.hrtime.bigint();

  res.on('finish', () => {
    const elapsedMilliseconds =
      Number(process.hrtime.bigint() - startTime) / 1_000_000;

    console.log(
      `[${req.method}] [${req.originalUrl}] [${res.statusCode}] [${elapsedMilliseconds.toFixed(2)} ms]`
    );
  });

  next();
}

module.exports = requestLogger;
