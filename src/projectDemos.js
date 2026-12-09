import { demoAddress } from '../demoPorts.js'

export const projectDemos = [
  {
    name: 'Hynaltiin-sambar', local: true, cover: '/work/dashboard.jpg',
    description: 'Дуудлагын системийг локал санд туршина. Нэвтрэх нэр: rito-demo · Нууц үг: RitoDemo-Local-5311',
    demoUrl: demoAddress('Hynaltiin-sambar')
  },
  {
    name: 'Chatbot-AI', local: true, cover: '/work/chatbot.jpg',
    description: 'Жишээ асуулт бичиж чатботын локал хариуг аваарай.',
    demoUrl: demoAddress('Chatbot-AI') + '/widget.html'
  },
  {
    name: 'LoanCorp-API', local: true, cover: '/work/loancorp.jpg',
    description: 'Хүсэлтээ сонгож локал серверийн HTTP төлөв, JSON хариуг харна.',
    options: [
      ['GET /', '/test-api/loancorp/status'],
      ['GET /api/docs', '/test-api/loancorp/docs']
    ]
  },
  {
    name: 'hi-crush-app', mobile: true, cover: '/demos/hi-crush-app/assets/assets/images/welcome.d4a81156b8b742163df2a4c6c5d7d19c.png',
    description: 'Браузер эсвэл Expo Go дээр аппын бүртгэл, нэвтрэлт, профайлыг туршина. Тест эрх: demo@rito.test / MobileDemo-123. Өгөгдөл тухайн туршилтын санах ойд хадгалагдана.'
  },
  {
    name: 'Hicrush-Social', cover: '/work/social.jpg',
    description: 'Тест эрхээр нэвтэрч мэдээний урсгал, профайл, дотоод цэсийг нээнэ.',
    demoUrl: '/demos/hicrush-social/index.html'
  }
]

