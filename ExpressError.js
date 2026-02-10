class ExpressError extends Error {
  constructor(status, message) {
    super();
    this.staus = status;
    this.message = message;
  }
}
module.exports = ExpressError;