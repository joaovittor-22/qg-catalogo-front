import { mount } from '@vue/test-utils'
import { describe, expect, it } from 'vitest'
import Button from '../../app/components/ui/button/index.vue'

describe('Button', () => {
  it('usa button nativo e respeita disabled', () => {
    const wrapper = mount(Button, { props: { disabled: true }, slots: { default: 'Salvar' } })
    expect(wrapper.get('button').attributes('disabled')).toBeDefined()
    expect(wrapper.text()).toBe('Salvar')
  })
})
