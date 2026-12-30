// 目录和引用路径保留原名。只处理独立的斜杠命令，长名称优先。
export const prefix = 'zh-pstack-'

export function commandMapper(names) {
  const alternatives = [...names].sort((a, b) => b.length - a.length).join('|')
  const command = new RegExp(
    '(?<![A-Za-z0-9_./~}:=-])/(' + alternatives + ')(?![A-Za-z0-9_/-]|\\.[A-Za-z0-9])', 'g',
  )
  return text => text.replace(command, (_, skill) => '/' + prefix + skill)
}
