import type { Labels } from './labels'

/** A count as Chinese writes it, its thousands set apart (12,345). */
const count = new Intl.NumberFormat('zh-CN').format

/** The primitives' words in Chinese: `<UiProvider labels={CHINESE}>`. */
export const CHINESE: Labels = {
  close: '关闭',
  notifications: '通知',
  clear: '清除',
  cancel: '取消',
  save: '保存',
  copied: '已复制',
  copyFailed: '复制失败',
  copy: (what) => `复制${what}`,
  confirm: (action) => `确定${action}？`,
  named: (what, choice) => `${what}：${choice}`,
  searchFor: (what) => `搜索${what}`,
  searching: '正在搜索',
  found: (found, listed) =>
    listed < found ? `找到 ${count(found)} 个结果，显示前 ${count(listed)} 个` : `找到 ${count(found)} 个结果`,
  path: '所在层级',
  paletteKeys: '上下键选择，回车打开，按住 Cmd 或 Ctrl 回车在新标签页打开',
  expandSidebar: '展开侧栏',
  collapseSidebar: '收起侧栏',
  signOut: '退出登录',
  total: '合计',
  pagination: '分页',
  firstPage: '第一页',
  previousPage: '上一页',
  nextPage: '下一页',
  lastPage: '最后一页',
  pageNumber: '页码',
  page: (page) => `第 ${count(page)} 页`,
  perPage: '每页',
  pageSize: '每页条数',
  pageSizeOption: (size) => `${count(size)} 条/页`,
  rowsShown: (from, to, total) => `第 ${count(from)}-${count(to)} 条，共 ${count(total)} 条`,
  readFailed: '读取失败',
  retry: '刷新',
  inProgress: '进行中',
  numberField: '数字输入框',
  increase: '增加',
  decrease: '减少',
  showPassword: '显示密码',
}
