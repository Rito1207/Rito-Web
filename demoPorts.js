export const demoHost = '127.0.0.1'
export const demoPorts = {
  'Hynaltiin-sambar': 5311,
  'Chatbot-AI': 5312,
  'LoanCorp-API': 5313,
  'hi-crush-app': 5314
}

export const demoAddress = name => `http://${demoHost}:${demoPorts[name]}`

