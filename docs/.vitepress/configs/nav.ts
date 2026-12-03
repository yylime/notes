import type { DefaultTheme } from 'vitepress'

export const nav: DefaultTheme.Config['nav'] = [
  { text: '网络', items: [
      { text: '网络自动化', link: '/network/netmiko' },
      { text: '交换机管理', link: '/network/switch-manager' },
      { text: '日常维护', link: '/problems/index' }
  ]},
  { text: 'VPS', link: '/vps/list' },
  { text: '小林子', link: '/xiaolinzi' },
]
