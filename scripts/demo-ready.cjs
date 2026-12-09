// Notify the launcher only when this process owns the expected listening socket.
const { Server } = require('node:net')
const listen = Server.prototype.listen
Server.prototype.listen = function (...args) {
  this.once('listening', () => {
    if (this.address()?.port === Number(process.env.PORT)) process.send?.('ready')
  })
  return listen.apply(this, args)
}
process.once('disconnect', () => process.exit(0))
