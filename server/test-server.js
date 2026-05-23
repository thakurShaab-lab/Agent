const http = require('http')
const port = 5001
http.createServer((req, res) => {
  console.log('Test server received', req.method, req.url)
  res.writeHead(200, { 'Content-Type': 'text/plain' })
  res.end('ok')
}).listen(port, () => console.log(`Test server listening on ${port}`))
