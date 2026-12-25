/** The server understood the request and says no. `extra` is sent along with the message. */
export class Refused extends Error {
  constructor(message, status = 409, extra = {}) {
    super(message);
    this.status = status;
    this.extra = extra;
  }
}
