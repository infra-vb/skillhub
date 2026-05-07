import { describe, expect, it } from 'vitest'
import en from './locales/en.json'
import zh from './locales/zh.json'

describe('landing quick start locales', () => {
  it('uses localized agent setup prompts for chinese and english', () => {
    expect(zh.landing.quickStart.agent.command).toContain('使用 https://www.example.com 作为 VitalSkillhub 站点')
    expect(zh.landing.quickStart.agent.command).toContain('不要读取 /registry/skill.md')
    expect(en.landing.quickStart.agent.command).toContain('Use https://www.example.com as the VitalSkillhub site')
    expect(en.landing.quickStart.agent.command).toContain('do not read /registry/skill.md')
  })

  it('provides command templates with site placeholder for dynamic rendering', () => {
    expect(zh.landing.quickStart.agent.commandTemplate).toContain('{{site}}')
    expect(en.landing.quickStart.agent.commandTemplate).toContain('{{site}}')
    expect(zh.landing.quickStart.human.commandTemplate).toBe('npx clawhub search <keyword> --registry {{site}}')
    expect(en.landing.quickStart.human.commandTemplate).toBe('npx clawhub search <keyword> --registry {{site}}')
  })
})
